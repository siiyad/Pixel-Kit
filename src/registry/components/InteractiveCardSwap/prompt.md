# InteractiveCardSwap (Pixel-Kit Component)

3D stacked card deck where cards cycle automatically or on click with spring depth reordering and fan rotation.

## Install
```bash
npx shadcn@latest add @pixel-kit/InteractiveCardSwap-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Cycles card slot indices seamlessly with spring depth transitions across `x`, `y`, `scale`, `rotate`, and `opacity`.
