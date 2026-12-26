# CircularOrbitText (Pixel-Kit Kinetic Typography)

Continuously orbiting circular SVG badge typography that smoothly accelerates, slows, or reverses direction on hover.

## Install
```bash
npx shadcn@latest add @pixel-kit/CircularOrbitText-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Exponentially smoothed angular velocity transitions cleanly between idle orbit and `slow`/`boost`/`reverse` hover states.
