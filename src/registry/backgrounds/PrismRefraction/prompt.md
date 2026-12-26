# PrismRefraction (Pixel-Kit OGL WebGL Shader)

Real-time OGL chromatic dispersion prism light field with mouse-steered refraction angle, spectral split, and soft filmic bloom.

## Install
```bash
npx shadcn@latest add @pixel-kit/PrismRefraction-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Analytical equilateral triangle SDF crystal with dual-edge chromatic fringe and internal refraction facets.
- Five-band dispersed light fan steered by smoothly lerped `uMouse` coordinates.
- Updates shader uniforms in place (zero context recreation when controls adjust), caps DPR at 2, uses `ResizeObserver`, honors `prefers-reduced-motion`, and disposes WebGL resources cleanly on unmount.
