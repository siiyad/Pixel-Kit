# PlasmaWave (Pixel-Kit OGL WebGL Shader)

OGL volumetric layered plasma ribbons with trigonometric domain warping, customizable 3-color palette, and anti-banding film grain.

## Install
```bash
npx shadcn@latest add @pixel-kit/PlasmaWave-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Four-octave trigonometric domain warping drives seven depth-layered translucent plasma sheets.
- Smoothly deflects waves toward pointer position with exponential smoothing.
- Live uniform updates eliminate context recreation on slider changes; disposes cleanly on unmount.
