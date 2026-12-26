# ClickSparkBurst (Pixel-Kit Motion Wrapper)

Ultra-crisp radial HTML5 Canvas spark burst triggered at exact click coordinates with configurable spark count, radius, and easing.

## Install
```bash
npx shadcn@latest add @pixel-kit/ClickSparkBurst-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Overlay canvas listens to container `pointerdown` coordinates and renders tapered radial bursts with `ResizeObserver` and DPR capping.
