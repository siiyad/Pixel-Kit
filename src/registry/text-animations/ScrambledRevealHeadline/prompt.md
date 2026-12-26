# ScrambledRevealHeadline (Pixel-Kit Kinetic Typography)

Multi-pass glyph decoder reveal with directional sweep (`left`, `center`, `random`), custom charset, and accessible label.

## Install
```bash
npx shadcn@latest add @pixel-kit/ScrambledRevealHeadline-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- SSR-safe initial render paired with ref-driven `requestAnimationFrame` glyph decoding so React never re-renders per cipher frame.
