# VelvetAurora (Pixel-Kit OGL WebGL2 Shader)

OGL WebGL2 domain-warped silk aurora ribbons with specular iridescence, micro film-grain, and mouse-reactive currents

## Install
```bash
npx shadcn@latest add @pixel-kit/VelvetAurora-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Full-screen OGL `Triangle` + `Program` + `Mesh` with domain-warped FBM GLSL shader.
- Mouse-reactive `uMouse` uniform with exponential smoothing.
- Caps DPR at 2, responds to `ResizeObserver`, honors `prefers-reduced-motion`, and frees GPU program/geometry + loses WebGL context cleanly on unmount.
