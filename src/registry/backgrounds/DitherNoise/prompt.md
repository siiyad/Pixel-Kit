# DitherNoise (Pixel-Kit OGL WebGL Shader)

OGL ordered Bayer-matrix retro dithering shader layered over animated domain-warped waves with crisp palette quantization.

## Install
```bash
npx shadcn@latest add @pixel-kit/DitherNoise-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Computes an analytical 4x4 Bayer threshold matrix inline in GLSL (zero texture fetches) over a domain-warped FBM wave field quantized cleanly into discrete color stops.
