# LiquidFillButton (Pixel-Kit Micro-Interaction)

Direction-aware tactile button where an organic circular liquid fill expands radially from the exact cursor entry edge.

## Install
```bash
npx shadcn@latest add @pixel-kit/LiquidFillButton-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Computes normalized pointer entry coordinates and transforms a circular fill origin cleanly via GPU scale.
