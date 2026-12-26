# ScrollStackCards (Pixel-Kit Motion Wrapper)

Sticky progressive vertical card stack where scrolling smoothly scales, offsets, and dims underlying cards into a layered deck.

## Install
```bash
npx shadcn@latest add @pixel-kit/ScrollStackCards-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Uses CSS `position: sticky` inside an accessible scroll viewport paired with ref-driven `scale`/`translate3d`/`opacity` progression and index jump pills.
