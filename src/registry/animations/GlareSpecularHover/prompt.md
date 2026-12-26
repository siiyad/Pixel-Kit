# GlareSpecularHover (Pixel-Kit Motion Wrapper)

Physically-inspired 3D perspective tilt card with directional specular glass glare synchronized to normalized cursor coordinates.

## Install
```bash
npx shadcn@latest add @pixel-kit/GlareSpecularHover-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Synchronizes spring-damped `rotateX`/`rotateY` with a screen-blended `useMotionTemplate` radial glare layer.
