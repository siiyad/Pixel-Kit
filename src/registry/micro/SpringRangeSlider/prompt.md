# SpringRangeSlider (Pixel-Kit Micro-Interaction)

Tactile elastic range slider that rubber-bands past its track edges when over-dragged and snaps back with damped spring physics.

## Install
```bash
npx shadcn@latest add @pixel-kit/SpringRangeSlider-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Tracks unconstrained pointer ratios during `setPointerCapture`, applies `Math.tanh`-damped `scaleX` + `x` spring physics from the opposite track origin, and supports full keyboard `role="slider"` semantics.
