# CurvedLoopMarquee (Pixel-Kit Kinetic Typography)

Interactive SVG curved-path text marquee with smooth drag-to-scrub inertia and configurable wave curvature.

## Install
```bash
npx shadcn@latest add @pixel-kit/CurvedLoopMarquee-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Smooth `<textPath>` scrolling along a quadratic Bezier curve with damped pointer drag inertia and SSR-safe `useId()` path references.
