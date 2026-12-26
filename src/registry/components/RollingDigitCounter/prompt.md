# RollingDigitCounter (Pixel-Kit Component)

Smooth vertical odometer number roller supporting decimals, prefixes, suffixes, and live animated target transitions.

## Install
```bash
npx shadcn@latest add @pixel-kit/RollingDigitCounter-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Individual `0–9` vertical strips inside `overflow-hidden` tabular columns translate cleanly with eased Motion choreography.
