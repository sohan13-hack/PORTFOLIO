# Unslop Design Standards (Reference: https://github.com/heydamir/unslop)

Follow these 9 ordered passes on UI work in this project:

1. **Spacing**: Consistent section rhythm, generous breathing room, and whitespace/hairlines instead of nested cards-within-cards.
2. **Color**: Respect the Cherry Cola dark/light palette tokens with restrained 60-30-10 balance. No random glow orbs or rainbow gradient text.
3. **Icons**: Functional affordances only. No decorative pulsing status dots or fake browser dots.
4. **Copy**: Natural, direct human copy. No shouty all-caps micro-labels or mechanical `//` prefixes.
5. **Type**: Deliberate 2+1 pairing (`Fraunces` optical serif display + italic accents, `Plus Jakarta Sans` body/UI, `JetBrains Mono` strictly for URLs/indices/code with `tabular-nums`).
6. **Layout**: Clean 3-zone top bar with underline nav links, editorial hairline-divided project rows, timeline, accordion, and contact index.
7. **Details**: Cohesive `rounded-lg`/`rounded-xl` radii (no excessive pill bubbles everywhere), sharp flat primary buttons, WCAG AA contrast, and >=44px tap targets.
8. **Visuals**: High-resolution local WebP media, balanced framing, and signature interactive canvas without generic tilt-glare clichés.
9. **Motion**: Compositor-only (`transform`, `opacity`), fast settling curves (`cubic-bezier(0.22, 1, 0.36, 1)`), subtle scroll reveals, smooth CSS-grid accordion, hover-paused marquee, and full `prefers-reduced-motion` support.
