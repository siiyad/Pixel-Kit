# LiquidChrome (Pixel-Kit OGL WebGL Shader)

OGL metallic liquid mercury shader using domain-warped FBM normals, studio Fresnel reflections, and interactive pointer ripple impulses.

## Install
```bash
npx shadcn@latest add @pixel-kit/LiquidChrome-TS-TW
```

## Dependencies
- `ogl`

## Architecture Notes
- Evaluates a 4-octave domain-warped FBM heightfield combined with a 4-slot expanding ripple ring buffer driven by pointer hover and clicks.
- Derives smooth surface normals via central differences, then reflects the view ray into an analytical studio softbox environment with Schlick Fresnel and subtle thin-film iridescence.
- Updates shader uniforms without recreating the WebGL context, caps DPR at 2, honors `prefers-reduced-motion`, and disposes cleanly on unmount.
