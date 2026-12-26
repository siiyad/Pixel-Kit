# CursorRibbonTrail (Pixel-Kit Motion Wrapper)

Smooth Verlet-integrated luminous ribbon trail following pointer movement inside a stage with velocity-based width taper.

## Install
```bash
npx shadcn@latest add @pixel-kit/CursorRibbonTrail-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- DPR-capped HTML5 Canvas with ResizeObserver and dual-pass gradient stroke rendering.
