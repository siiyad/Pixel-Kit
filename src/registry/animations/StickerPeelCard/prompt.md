# StickerPeelCard (Pixel-Kit Motion Wrapper)

Interactive peel-back sticker card where hovering or clicking curls the corner back with dynamic clip-path, sheen, and shadow physics.

## Install
```bash
npx shadcn@latest add @pixel-kit/StickerPeelCard-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Spring-smoothed `useMotionTemplate` drives both the foreground polygon clip and the curled foil triangle flap.
