# HyperspeedGrid (Pixel-Kit OGL WebGL Shader)

OGL 3D perspective infinite cyber-grid highway with smooth road curvature, horizon fog, lane light pulses, and pointer-hold velocity warp.

## Install
```bash
npx shadcn@latest add @pixel-kit/HyperspeedGrid-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Ray-plane projection onto an infinite scrolling grid highway with smooth parabolic curvature and distance-adapted line width (WebGL1/2 compatible without derivative extensions).
- Accumulates `uTravel` smoothly per frame so holding the pointer triggers a seamless velocity warp and FOV pull without resetting phase.
- Updates colors and tuning uniforms in place, caps DPR at 2, uses `ResizeObserver`, and disposes GPU resources cleanly on unmount.
