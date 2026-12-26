# BalatroSwirl (Pixel-Kit OGL WebGL Shader)

OGL hypnotic ink-in-water vortex swirl shader with spin torque, contrast controls, and smooth tri-color blending.

## Install
```bash
npx shadcn@latest add @pixel-kit/BalatroSwirl-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Polar radial torque paired with a 5-pass trigonometric fluid ink warp.
- Smoothly follows pointer movement while updating uniforms in place without context resets.
