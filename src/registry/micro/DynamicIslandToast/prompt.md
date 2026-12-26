# DynamicIslandToast (Pixel-Kit Micro-Interaction)

Fluid width-and-height morphing status pill cycling cleanly through `idle`, `loading`, `success`, and `error` states.

## Install
```bash
npx shadcn@latest add @pixel-kit/DynamicIslandToast-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Uses `motion` `layout` spring transitions and `AnimatePresence mode="wait"` to smoothly resize the capsule across states with interactive selector pills, hover pause, retry action, and `prefers-reduced-motion` support.
