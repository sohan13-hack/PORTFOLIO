import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECIPIENT_NAME = 'Sohan Jana';
const MAX_NAME_LENGTH = 60;
const MAX_MESSAGE_LENGTH = 90;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 5;
const DUPLICATE_COOLDOWN_MS = 10_000;

interface RateEntry {
  timestamps: number[];
  lastHash?: string;
  lastSentAt?: number;
}

const rateStore = new Map<string, RateEntry>();

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(
  clientKey: string,
  payloadHash: string
): { allowed: boolean; retryAfterSec?: number; reason?: string } {
  const now = Date.now();
  const entry = rateStore.get(clientKey) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);

  if (
    entry.lastHash === payloadHash &&
    typeof entry.lastSentAt === 'number' &&
    now - entry.lastSentAt < DUPLICATE_COOLDOWN_MS
  ) {
    const retryAfterSec = Math.ceil((DUPLICATE_COOLDOWN_MS - (now - entry.lastSentAt)) / 1000);
    return {
      allowed: false,
      retryAfterSec,
      reason: 'Duplicate message detected. Please wait a few seconds before sending again.',
    };
  }

  if (entry.timestamps.length >= RATE_MAX_REQUESTS) {
    const oldest = entry.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return {
      allowed: false,
      retryAfterSec,
      reason: `Too many messages sent. Please wait ${retryAfterSec}s and try again.`,
    };
  }

  entry.timestamps.push(now);
  entry.lastHash = payloadHash;
  entry.lastSentAt = now;
  rateStore.set(clientKey, entry);

  if (rateStore.size > 500) {
    for (const [key, item] of rateStore.entries()) {
      if (item.timestamps.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        rateStore.delete(key);
      }
    }
  }

  return { allowed: true };
}

async function dispatchMessage(payload: {
  receiptId: string;
  from: string;
  to: string;
  message: string;
  sentAt: string;
  utm?: Record<string, string>;
}): Promise<'local-fallback'> {
  console.info(
    `[contact] receipt=${payload.receiptId} from="${payload.from}" chars=${payload.message.length}`
  );
  return 'local-fallback';
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const honeypot = typeof body.company === 'string' ? body.company.trim() : '';
    if (honeypot.length > 0) {
      res.status(400).json({ error: 'Submission blocked by spam protection.' });
      return;
    }

    const rawName = typeof body.name === 'string' ? body.name : '';
    const rawMessage = typeof body.message === 'string' ? body.message : '';

    const cleanName = rawName.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
    const cleanMessage = rawMessage.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim();

    if (cleanName.length < 2 || cleanName.length > MAX_NAME_LENGTH) {
      res.status(400).json({
        error: `Please enter your name (2 to ${MAX_NAME_LENGTH} characters).`,
      });
      return;
    }

    if (cleanMessage.length < 1 || cleanMessage.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({
        error: `Please write a message between 1 and ${MAX_MESSAGE_LENGTH} characters.`,
      });
      return;
    }

    const payloadHash = crypto
      .createHash('sha256')
      .update(`${cleanName.toLowerCase()}::${cleanMessage}`)
      .digest('hex');

    const rate = checkRateLimit(getClientKey(req), payloadHash);
    if (!rate.allowed) {
      if (rate.retryAfterSec) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
      }
      res.status(429).json({
        error: rate.reason || 'Too many requests. Please wait and retry.',
      });
      return;
    }

    const sentAt = new Date().toISOString();
    const receiptId = `SJ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const cleanUtm: Record<string, string> = {};
    if (body.utm && typeof body.utm === 'object' && !Array.isArray(body.utm)) {
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
        const val = (body.utm as Record<string, unknown>)[key];
        if (typeof val === 'string' && val.trim()) {
          cleanUtm[key] = val.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 120);
        }
      }
    }

    try {
      const mode = await dispatchMessage({
        receiptId,
        from: cleanName,
        to: RECIPIENT_NAME,
        message: cleanMessage,
        sentAt,
        utm: cleanUtm,
      });

      res.status(200).json({
        ok: true,
        mode,
        receiptId,
        from: cleanName,
        to: RECIPIENT_NAME,
        message: cleanMessage,
        sentAt,
      });
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Delivery failed.';
      console.error(`[contact:error] ${detail}`);
      res.status(502).json({
        error: 'Could not deliver your message right now. Your text is saved—please retry.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const isKnownSpaRoute =
        req.path === '/' ||
        req.path === '/index.html' ||
        req.path === '/privacy' ||
        req.path === '/license';

      if (isKnownSpaRoute) {
        const indexPath = path.join(distDir, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
        } else {
          res.status(404).send('Build output not found. Run npm run build first.');
        }
        return;
      }

      const notFoundPath = path.join(distDir, '404.html');
      if (fs.existsSync(notFoundPath)) {
        res.status(404).sendFile(notFoundPath);
      } else {
        res.status(404).send('404 Not Found');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
