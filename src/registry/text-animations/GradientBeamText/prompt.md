# GradientBeamText (Pixel-Kit Kinetic Typography)

Specular metallic and iridescent light sweep gliding smoothly across bold display typography with adjustable angle, width, and speed.

## Install
```bash
npx shadcn@latest add @pixel-kit/GradientBeamText-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Animates a multi-stop `background-image` linear gradient clipped directly to display glyphs via refs inside `requestAnimationFrame`.
