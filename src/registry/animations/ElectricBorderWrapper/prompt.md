# ElectricBorderWrapper (Pixel-Kit Motion Wrapper)

Animated SVG turbulence plasma arc border tracing smoothly around any rounded card container.

## Install
```bash
npx shadcn@latest add @pixel-kit/ElectricBorderWrapper-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Animates `feTurbulence` seed and `baseFrequency` via refs while layering a crisp displaced ring and diffused bloom halo around arbitrary children.
