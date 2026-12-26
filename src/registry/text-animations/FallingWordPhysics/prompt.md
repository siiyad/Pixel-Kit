# FallingWordPhysics (Pixel-Kit Kinetic Typography)

Click-to-shatter headline where words detach and fall, spin, and bounce inside the container using 2D gravity and elastic wall physics.

## Install
```bash
npx shadcn@latest add @pixel-kit/FallingWordPhysics-TS-TW
```

## Dependencies
- `motion`
- `lucide-react`

## Architecture Notes
- Integrates 2D gravity, angular velocity, friction damping, and elastic wall/floor restitution directly onto element refs inside `requestAnimationFrame`.
