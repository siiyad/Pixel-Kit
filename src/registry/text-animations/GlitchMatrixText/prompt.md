# GlitchMatrixText (Pixel-Kit Kinetic Typography)

High-craft RGB-split and clip-path slice glitch display text supporting idle, hover, and click-burst trigger modes.

## Install
```bash
npx shadcn@latest add @pixel-kit/GlitchMatrixText-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Zero-layout-shift grid stacking with two screen-blended chromatic clone layers driven by throttled `clip-path: inset(...)` slicing inside `requestAnimationFrame`.
