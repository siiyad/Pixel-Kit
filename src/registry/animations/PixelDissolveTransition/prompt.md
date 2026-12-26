# PixelDissolveTransition (Pixel-Kit Motion Wrapper)

Stateful card swapper that dissolves cleanly between two rich inline-SVG states using randomized staggered pixel blocks.

## Install
```bash
npx shadcn@latest add @pixel-kit/PixelDissolveTransition-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Deterministic Fisher-Yates style shuffle schedules staggered CSS scale/opacity transitions across an N×N overlay matrix.
