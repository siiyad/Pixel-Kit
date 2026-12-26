# Lumen Hardware Store

> Editorial light-theme storefront with finish swatches and slide-over bag

Part of the open-source [Pixel-Kit](https://pixel-kit.pages.dev/templates/lumen-commerce) Website Marketplace (MIT License).

## Download via Git

### Option 1: `degit` (Fastest — no git history)
```bash
npx degit siiyad/Pixel-Kit/websites/lumen-commerce lumen-commerce
cd lumen-commerce
```

### Option 2: Git Sparse Checkout (Bash)
```bash
git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git lumen-commerce
cd lumen-commerce
git sparse-checkout set --no-cone /websites/lumen-commerce
git checkout
```

### Option 3: Direct ZIP
```bash
curl -L https://pixel-kit.pages.dev/downloads/lumen-commerce.zip -o lumen-commerce.zip
unzip lumen-commerce.zip -d lumen-commerce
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
