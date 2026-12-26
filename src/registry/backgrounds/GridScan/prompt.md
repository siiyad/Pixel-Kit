# GridScan (Pixel-Kit OGL WebGL Shader)

OGL architectural grid with sweeping volumetric laser scanline, radial depth pulse, and smoothed cursor reticle tracking.

## Install
```bash
npx shadcn@latest add @pixel-kit/GridScan-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Layers a parallax dual-scale architectural grid over a perspective floor plane, sweeping volumetric laser beam, and SDF corner-bracket reticle tracking smoothed `uMouse`.
