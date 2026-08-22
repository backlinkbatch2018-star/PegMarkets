# Orynth listing assets

| File | Content | Size |
|------|---------|------|
| `hero.png` | Branded hero: PEG mark, "Pinpoint the setup. Read the market.", AI MARKET INTELLIGENCE over ivory terrain | 1200×675 |
| `01-home.png` | Homepage hero: headline, ticker analyzer, terrain/product visual | 1200×675 |
| `02-analysis.png` | NVDA brief: PEG Score, market regime, Market Terrain, The Read, Signal Matrix | 1200×675 |
| `03-mobile.png` | Mobile analysis state (ticker, PEG Score, terrain, read) | 390×844 @2x |
| `04-market-pulse.png` | Market Pulse: regime + tracked leaders | 1200×675 |
| `05-compare.png` | Compare: NVDA vs AMD terrain profiles + matrix | 1200×675 |
| `logo-icon.png` | Logo icon (512×512, transparent) | 512×512 |

Regenerate screenshots against a running build with real data:

```bash
npm run build && npm start &
BASE_URL=http://localhost:3000 npx tsx scripts/capture-orynth.ts
```

Regenerate the hero: `npx tsx scripts/render-orynth-hero.ts` (uses the same renderer as the site's OpenGraph image).
