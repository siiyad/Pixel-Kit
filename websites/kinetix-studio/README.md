# Kinetix Creative Studio

> Editorial motion showcase for a design and engineering studio

Part of the open-source [Pixel-Kit](https://pixel-kit.pages.dev/templates/kinetix-studio) Website Marketplace (MIT License).

## Download via Git

### Option 1: `degit` (Fastest — no git history)
```bash
npx degit siiyad/Pixel-Kit/websites/kinetix-studio kinetix-studio
cd kinetix-studio
```

### Option 2: Git Sparse Checkout (Bash)
```bash
git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git kinetix-studio
cd kinetix-studio
git sparse-checkout set --no-cone /websites/kinetix-studio
git checkout
```

### Option 3: Direct ZIP
```bash
curl -L https://pixel-kit.pages.dev/downloads/kinetix-studio.zip -o kinetix-studio.zip
unzip kinetix-studio.zip -d kinetix-studio
```

## Quick Start
```bash
npm install
npm run dev
```

## Included Pixel-Kit Components
- `Silk` (`npx shadcn@latest add @pixel-kit/Silk-TS-TW`)
- `CopyCommandPill` (`npx shadcn@latest add @pixel-kit/CopyCommandPill-TS-TW`)

## License
MIT — free for personal and commercial use.
