# Chronicle Developer Docs

> Versioned developer documentation portal with interactive API sandbox

Part of the open-source [Pixel-Kit](https://pixel-kit.pages.dev/templates/chronicle-docs) Website Marketplace (MIT License).

## Download via Git

### Option 1: `degit` (Fastest — no git history)
```bash
npx degit siiyad/Pixel-Kit/websites/chronicle-docs chronicle-docs
cd chronicle-docs
```

### Option 2: Git Sparse Checkout (Bash)
```bash
git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git chronicle-docs
cd chronicle-docs
git sparse-checkout set --no-cone /websites/chronicle-docs
git checkout
```

### Option 3: Direct ZIP
```bash
curl -L https://pixel-kit.pages.dev/downloads/chronicle-docs.zip -o chronicle-docs.zip
unzip chronicle-docs.zip -d chronicle-docs
```

## Quick Start
```bash
npm install
npm run dev
```

## Included Pixel-Kit Components
- Self-contained React + Tailwind v4 sections

## License
MIT — free for personal and commercial use.
