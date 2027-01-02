import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const _vec3 = new THREE.Vector3();

function createParticleGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function readCssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

export function ParticleSphereCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isDisposed = false;
    let frameId = 0;

    let renderer: THREE.WebGLRenderer;
    try {
      const isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );

      const initialWidth = Math.max(container.clientWidth, 260);
      const initialHeight = Math.max(container.clientHeight, 260);
      renderer.setSize(initialWidth, initialHeight);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'pan-y';

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        42,
        initialWidth / initialHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, 5.1);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      const isPhone = window.innerWidth < 768;
      const particleCount = isPhone ? 680 : 2100;
      const radius = 1.55;

      const positions = new Float32Array(particleCount * 3);
      const basePositions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < particleCount; i++) {
        const y = 1 - (i / (particleCount - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;

        const px = Math.cos(theta) * r * radius;
        const py = y * radius;
        const pz = Math.sin(theta) * r * radius;

        const idx = i * 3;
        positions[idx] = px;
        positions[idx + 1] = py;
        positions[idx + 2] = pz;

        basePositions[idx] = px;
        basePositions[idx + 1] = py;
        basePositions[idx + 2] = pz;
      }

      const sphereGeo = new THREE.BufferGeometry();
      sphereGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const colorAttr = new THREE.BufferAttribute(colors, 3);
      sphereGeo.setAttribute('color', colorAttr);

      const glowTexture = createParticleGlowTexture();
      const sphereMat = new THREE.PointsMaterial({
        size: isPhone ? 0.085 : 0.068,
        map: glowTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      });

      const spherePoints = new THREE.Points(sphereGeo, sphereMat);
      rootGroup.add(spherePoints);

      const coreGeo = new THREE.IcosahedronGeometry(0.95, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(readCssVar('--border-color', '#8f001a')),
        wireframe: true,
        transparent: true,
        opacity: 0.25,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      rootGroup.add(coreMesh);

      const ringCount = isPhone ? 90 : 220;
      const ringPositions = new Float32Array(ringCount * 3);
      for (let i = 0; i < ringCount; i++) {
        const angle = (i / ringCount) * Math.PI * 2;
        const ringRadius = 1.98 + Math.sin(angle * 3) * 0.04;
        ringPositions[i * 3] = Math.cos(angle) * ringRadius;
        ringPositions[i * 3 + 1] = Math.sin(angle * 2) * 0.08;
        ringPositions[i * 3 + 2] = Math.sin(angle) * ringRadius;
      }
      const ringGeo = new THREE.BufferGeometry();
      ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
      const ringMat = new THREE.PointsMaterial({
        size: isPhone ? 0.055 : 0.045,
        map: glowTexture,
        color: new THREE.Color(readCssVar('--accent-link', '#ff6b7a')),
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const ringPoints = new THREE.Points(ringGeo, ringMat);
      ringPoints.rotation.x = 0.42;
      ringPoints.rotation.z = -0.24;
      rootGroup.add(ringPoints);

      const applyThemeColors = () => {
        const isLight =
          document.documentElement.getAttribute('data-theme') === 'light';

        const primaryCol = new THREE.Color(readCssVar('--btn-primary', '#d4193c'));
        const accentCol = new THREE.Color(readCssVar('--accent-link', '#ff6b7a'));
        const highlightCol = new THREE.Color(readCssVar('--text-main', '#ffe7ea'));
        const tempColor = new THREE.Color();

        sphereMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
        ringMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
        coreMat.color.set(readCssVar('--border-color', '#8f001a'));
        ringMat.color.set(readCssVar('--accent-link', '#ff6b7a'));

        for (let i = 0; i < particleCount; i++) {
          const py = basePositions[i * 3 + 1];
          const blend = (py / radius + 1) * 0.5;
          tempColor.copy(primaryCol).lerp(accentCol, blend);
          if (i % 13 === 0) {
            tempColor.lerp(highlightCol, 0.45);
          }
          const idx = i * 3;
          colors[idx] = tempColor.r;
          colors[idx + 1] = tempColor.g;
          colors[idx + 2] = tempColor.b;
        }
        colorAttr.needsUpdate = true;
      };

      applyThemeColors();

      const themeObserver = new MutationObserver(() => {
        applyThemeColors();
        if (prefersReducedMotion) {
          renderer.render(scene, camera);
        }
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });

      let targetPointerX = 0;
      let targetPointerY = 0;
      let currentPointerX = 0;
      let currentPointerY = 0;
      let pointerActive = 0;
      let targetPointerActive = 0;

      const updatePointerFromClient = (clientX: number, clientY: number) => {
        const rect = renderer.domElement.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
        targetPointerX = THREE.MathUtils.clamp(nx, -1, 1);
        targetPointerY = THREE.MathUtils.clamp(ny, -1, 1);
        targetPointerActive = 1;
      };

      const onPointerMove = (e: PointerEvent) => {
        updatePointerFromClient(e.clientX, e.clientY);
      };
      const onPointerDown = (e: PointerEvent) => {
        updatePointerFromClient(e.clientX, e.clientY);
      };
      const onTouchMove = (e: TouchEvent) => {
        if (e.touches.length > 0) {
          updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
        }
      };
      const onPointerLeave = () => {
        targetPointerActive = 0;
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: true });
      renderer.domElement.addEventListener('pointerleave', onPointerLeave);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        if (!isDisposed) setWebglFailed(true);
      };
      const handleContextRestored = () => {
        if (!isDisposed) setWebglFailed(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const handleResize = () => {
        if (isDisposed || !container) return;
        const w = Math.max(container.clientWidth, 240);
        const h = Math.max(container.clientHeight, 240);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      const clock = new THREE.Clock();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        gl.flush();
        const poll = () => {
          if (isDisposed) {
            gl.deleteSync(sync);
            return;
          }
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      } else {
        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        const tick = () => {
          if (isDisposed) return;

          const delta = Math.min(clock.getDelta(), 0.08);
          const elapsed = clock.getElapsedTime();

          currentPointerX = THREE.MathUtils.damp(currentPointerX, targetPointerX, 5.5, delta);
          currentPointerY = THREE.MathUtils.damp(currentPointerY, targetPointerY, 5.5, delta);
          pointerActive = THREE.MathUtils.damp(pointerActive, targetPointerActive, 4.0, delta);

          rootGroup.rotation.y += delta * 0.24;
          rootGroup.rotation.x = THREE.MathUtils.damp(
            rootGroup.rotation.x,
            currentPointerY * 0.45,
            4.5,
            delta
          );
          rootGroup.rotation.z = THREE.MathUtils.damp(
            rootGroup.rotation.z,
            -currentPointerX * 0.3,
            4.5,
            delta
          );

          coreMesh.rotation.y -= delta * 0.35;
          coreMesh.rotation.x += delta * 0.18;
          ringPoints.rotation.z += delta * 0.22;

          const posAttr = sphereGeo.getAttribute('position') as THREE.BufferAttribute;
          const posArr = posAttr.array as Float32Array;
          _vec3.set(currentPointerX * 1.4, currentPointerY * 1.4, 1.4);

          for (let i = 0; i < particleCount; i++) {
            const idx = i * 3;
            const bx = basePositions[idx];
            const by = basePositions[idx + 1];
            const bz = basePositions[idx + 2];

            const wave = Math.sin(elapsed * 1.6 + bx * 2.1 + by * 1.9) * 0.032;

            let push = 0;
            if (pointerActive > 0.02) {
              const dx = bx - _vec3.x * 0.75;
              const dy = by - _vec3.y * 0.75;
              const distSq = dx * dx + dy * dy;
              if (distSq < 1.35) {
                push = (1 - distSq / 1.35) * 0.22 * pointerActive;
              }
            }

            const scale = 1 + (wave + push) / radius;
            posArr[idx] = bx * scale;
            posArr[idx + 1] = by * scale;
            posArr[idx + 2] = bz * scale;
          }
          posAttr.needsUpdate = true;

          renderer.render(scene, camera);

          if (isSoftwareGl) {
            afterDraw(tick);
          } else {
            frameId = requestAnimationFrame(tick);
          }
        };

        tick();
      }

      return () => {
        isDisposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        themeObserver.disconnect();
        resizeObserver.disconnect();
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('touchmove', onTouchMove);
        renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

        sphereGeo.dispose();
        sphereMat.dispose();
        coreGeo.dispose();
        coreMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        glowTexture.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      if (!isDisposed) setWebglFailed(true);
      return;
    }
  }, []);

  return (
    <div className="relative h-[280px] w-full sm:h-[380px] lg:h-[480px]">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
          webglFailed ? 'opacity-100' : 'opacity-50'
        }`}
      >
        <div
          className="h-56 w-56 rounded-full blur-2xl sm:h-72 sm:w-72"
          style={{
            background:
              'radial-gradient(circle at 38% 35%, var(--glow-ambient), var(--glow-soft) 55%, transparent 74%)',
          }}
        />
        {webglFailed && (
          <svg
            viewBox="0 0 240 240"
            className="absolute h-60 w-60 text-[var(--accent-link)] sm:h-72 sm:w-72"
            fill="none"
          >
            <circle cx="120" cy="120" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
            <ellipse cx="120" cy="120" rx="88" ry="34" stroke="var(--btn-primary)" strokeOpacity="0.65" strokeWidth="1" />
            <ellipse cx="120" cy="120" rx="34" ry="88" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
          </svg>
        )}
      </div>

      <div
        ref={mountRef}
        aria-label="Interactive 3D particle sphere"
        aria-hidden={webglFailed}
        className={`relative z-10 h-full w-full cursor-grab active:cursor-grabbing ${
          webglFailed ? 'hidden' : ''
        }`}
      />
    </div>
  );
}
