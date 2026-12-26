# Obsidian AI SaaS

> Dark-glass product launch site for an AI infrastructure platform

Part of the open-source [Pixel-Kit](https://pixel-kit.pages.dev/templates/obsidian-ai) Website Marketplace (MIT License).

## Download via Git

### Option 1: `degit` (Fastest — no git history)
```bash
npx degit siiyad/Pixel-Kit/websites/obsidian-ai obsidian-ai
cd obsidian-ai
```

### Option 2: Git Sparse Checkout (Bash)
```bash
git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git obsidian-ai
cd obsidian-ai
git sparse-checkout set --no-cone /websites/obsidian-ai
git checkout
```

### Option 3: Direct ZIP
```bash
curl -L https://pixel-kit.pages.dev/downloads/obsidian-ai.zip -o obsidian-ai.zip
unzip obsidian-ai.zip -d obsidian-ai
```

## Quick Start
```bash
npm install
npm run dev
```

## Included Pixel-Kit Components
- `Aurora` (`npx shadcn@latest add @pixel-kit/Aurora-TS-TW`)
- `MagicBento` (`npx shadcn@latest add @pixel-kit/MagicBento-TS-TW`)

## License
MIT — free for personal and commercial use.
