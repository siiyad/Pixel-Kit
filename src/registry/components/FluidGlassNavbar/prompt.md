# FluidGlassNavbar (Pixel-Kit Component)

Refractive frosted-glass floating pill navbar with spring-animated `layoutId` active indicator and top specular edge rim.

## Install
```bash
npx shadcn@latest add @pixel-kit/FluidGlassNavbar-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Scopes `layoutId` with React's `useId()` and pairs `backdrop-filter` glass with an inset top specular hairline.
