# ScrollVelocityTicker (Pixel-Kit Kinetic Typography)

Dual opposing typography marquee rows driven dynamically by scroll velocity with smooth spring decay and directional skew.

## Install
```bash
npx shadcn@latest add @pixel-kit/ScrollVelocityTicker-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Smooths `scrollY` velocity via `useSpring`, flips drift polarity dynamically, and wraps dual tracks seamlessly via modulo arithmetic.
