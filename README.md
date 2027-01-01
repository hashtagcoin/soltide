# SOLTIDE — Complete Apple App Store Product, Design System, Website & Launch Playbook

> **"Sync with your solar tide. Sleep deeper, wake electric."**  
> An AAA iOS 26 Liquid Glass circadian rhythm, sleep debt, 5.5h caffeine decay lab, and nervous-system recovery app (`com.soltide.app`).

---

## Project Structure

- **`design/`** — Brand Lookbook, Style Guide & Nano Banana AAA UI Assets
  - `LOOKBOOK.md` — Market research synthesis, color tokens, typography scale, and screen specifications
  - `brand-lookbook-styleguide.png` — Complete visual design system specification board
  - `app-icon.png` — 1024×1024 Apple App Store master iOS app icon
  - `screen-01-onboarding.png` through `screen-06-paywall-pro.png` — All 6 iPhone 16 Pro UI concept designs
  - `website-hero-showcase.png` — Apple Keynote three-device hero showcase render

- **`app/`** — Production Expo React Native iOS App (TypeScript)
  - Configured for Apple App Store submission via `app.json` (iOS bundle ID `com.soltide.app`, HealthKit permissions, StoreKit product IDs) and `eas.json` (EAS Build cloud `.ipa` builds from Windows — no Mac required!).
  - Live interactive preview:
    ```powershell
    cd app
    npm run web
    ```
  - Build for Apple App Store (from Windows):
    ```powershell
    cd app
    npx eas-cli build --platform ios --profile production
    npx eas-cli submit --platform ios --latest
    ```

- **`website/`** — High-SEO, High-Conversion Marketing Website (`soltide.app`)
  - `index.html` — Semantic HTML5, `SoftwareApplication` + `FAQPage` + `Organization` JSON-LD Schema, Open Graph, Twitter Card, Apple Smart App Banner, interactive Circadian & Caffeine Cutoff Calculator, 6-screen lookbook showcase, competitor comparison table, pricing, and FAQ accordion.
  - `privacy.html`, `terms.html`, `support.html` — Apple App Store Review required legal & support URLs.
  - `robots.txt`, `sitemap.xml` — Search engine crawl configuration.

- **`marketing/`**
  - `PROMOTION_STRATEGY.md` — Ready-to-execute ASO metadata (Title, Subtitle, US + MX Keywords), 5 viral TikTok/Reels scripts, micro-UGC creator seeding economics, 4-campaign Apple Search Ads architecture, programmatic SEO plan, Apple Editorial nomination playbook, RevenueCat paywall benchmarks, and 90-day launch calendar.
