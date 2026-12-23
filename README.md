# Pixel-Kit

An animated React component library, interactive browser studio suite, full website template gallery, and AI-ready 4-variant shadcn-compatible registry designed for 100% static deployment on Cloudflare Pages.

## Local Development

```bash
npm install
npm run dev
```

## Build & Registry Generation

```bash
npm run build
```

Running `npm run build` automatically triggers `scripts/build-registry.mjs` via `prebuild`, emitting:
- `public/r/<Component>-{JS-CSS,JS-TW,TS-CSS,TS-TW}.json`
- `public/r/registry.json`
- `public/llms.txt`
- `public/search-index.json`
- `public/downloads/*.zip`

## Adding a New Component

1. Create a folder at `src/registry/<category>/<ComponentName>/` containing:
   - `meta.json` (metadata, default props, Customize controls, props table, usageTemplate, promptNotes)
   - `TS-TW.tsx`
   - `TS-CSS.tsx`
   - `JS-TW.jsx`
   - `JS-CSS.jsx`
   - `<ComponentName>.css`
2. Add the entry to `REGISTRY_ORDER` in `src/lib/catalog.ts`.
3. Register its `TS-TW.tsx` export in `REGISTRY_COMPONENTS` inside `src/components/RegistryPreview.tsx`.
4. Run `npm run build` to emit all 4 registry JSON variants, update `llms.txt`, update `search-index.json`, and statically export `/docs/<category>/<slug>`.
