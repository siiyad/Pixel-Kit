# GooeyToggleSwitch (Pixel-Kit Micro-Interaction)

SVG metaball (`feGaussianBlur` + `feColorMatrix`) gooey toggle switch with organic liquid droplet stretch during state transitions.

## Install
```bash
npx shadcn@latest add @pixel-kit/GooeyToggleSwitch-TS-TW
```

## Dependencies
- `motion`

## Architecture Notes
- Animates a leading thumb circle and a softer trailing satellite droplet inside a sanitized `useId()` SVG alpha-threshold filter so toggling creates a fluid liquid meniscus while keeping the capsule shell and specular core crisp.
