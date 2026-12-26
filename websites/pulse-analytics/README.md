# Pulse Analytics

> Real-time observability dashboard with interactive charts and event filters

Part of the open-source [Pixel-Kit](https://pixel-kit.pages.dev/templates/pulse-analytics) Website Marketplace (MIT License).

## Download via Git

### Option 1: `degit` (Fastest — no git history)
```bash
npx degit siiyad/Pixel-Kit/websites/pulse-analytics pulse-analytics
cd pulse-analytics
```

### Option 2: Git Sparse Checkout (Bash)
```bash
git clone --filter=blob:none --no-checkout https://github.com/siiyad/Pixel-Kit.git pulse-analytics
cd pulse-analytics
git sparse-checkout set --no-cone /websites/pulse-analytics
git checkout
```

### Option 3: Direct ZIP
```bash
curl -L https://pixel-kit.pages.dev/downloads/pulse-analytics.zip -o pulse-analytics.zip
unzip pulse-analytics.zip -d pulse-analytics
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
