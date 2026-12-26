# PixelBlast (Pixel-Kit OGL WebGL Shader)

Interactive OGL pixel-matrix background that detonates crisp expanding ripple shockwaves on click and pointer drag.

## Install
```bash
npx shadcn@latest add @pixel-kit/PixelBlast-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Renders crisp rounded-square pixel cells with a 6-slot GPU ring buffer for overlapping radial shockwaves triggered by clicks, drags, and gentle ambient pulses.
