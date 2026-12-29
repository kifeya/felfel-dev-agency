# Felfel Dev Agency

**Sharp Code. Zero Fluff.**

Portfolio website for **Felfel Dev Agency** (Tunis, Tunisia) featuring an interactive 3D beveled logo, live scrolling stats bar with digit scramble motion, filterable horizontal project archive, and minimal monochrome light/dark themes.

## Features
- **Interactive 3D Felfel Logo** (`pepper3d.js`): Custom WebGL extrusion (with Canvas 2D fallback) that gently auto-rotates, responds to manual drag with inertia, and smoothly resumes turning when idle.
- **Minimal Monochrome UI** (`styles.css`): Crisp light (`#FFFFFF`) and dark (`#0E0F11`) modes with `1px` hairlines, restrained chili red (`#D91921` / `#F11B24`) and calyx green (`#1B9E54` / `#22B260`) accents, and watermark-free repeating SVG chili wallpaper.
- **Project Showcase** (`main.js`): Single-line compact filter buttons (`All`, `Mobile`, `Web`, `UI`, `Brand`), horizontal drag/scroll/step navigation, and case study & project brief modals.
- **Scrolling Stats Marquee**: Continuous stats bar with jitter-free `tabular-nums` digit scramble motion.
- **Capabilities**: Mobile Apps (lead activity), Full-Stack & Creative Dev, Product UI & Design Systems, and Brand Systems & Packaging.

## Live Demo
Deployed via GitHub Pages (no build step required):
`https://kifeya.github.io/felfel-dev-agency/`

## Local Preview
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000` in your browser.
