# KineticVariableText (Pixel-Kit Kinetic Typography)

Proximity-reactive typography wave where individual glyph weight, scale, vertical lift, and tracking morph smoothly near the cursor.

## Install
```bash
npx shadcn@latest add @pixel-kit/KineticVariableText-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Updates glyph `transform`, `fontVariationSettings`, `padding`, and glow directly via refs in a `requestAnimationFrame` loop with zero per-frame React state updates.
