# GalaxyVortex (Pixel-Kit OGL WebGL Shader)

OGL GPU spiral starfield vortex with logarithmic nebula arms, multi-depth parallax drift, and subtle cursor gravitational lensing.

## Install
```bash
npx shadcn@latest add @pixel-kit/GalaxyVortex-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Differential spiral arms warped by 4-octave FBM turbulence and layered with three rotating parallax starfield grids.
- Cursor position applies smooth gravitational lensing deflection with a subtle Einstein-ring sheen.
- Live uniform updates avoid context recreation, cap DPR at 2, and clean up WebGL resources on unmount.
