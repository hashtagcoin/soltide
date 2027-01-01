# SOLTIDE — Brand Lookbook, Market Research & Design System (v1.0)

> **"Sync with your solar tide. Sleep deeper, wake electric."**  
> Category: Health & Fitness (Apple App Store — iOS 26 Liquid Glass)  
> Bundle ID: `com.soltide.app` · Domain: `soltide.app`

---

## 1. Market Research & Niche Validation (2026–2027 App Store Data)

Based on RevenueCat's *State of Subscription Apps 2026* (115,000+ apps, \$16B+ revenue) and Sensor Tower category trends:

| Signal | Verified 2026–2027 Market Benchmark | Why **Soltide** Wins |
|---|---|---|
| **Category Revenue Power** | **Health & Fitness** leads annual plan adoption (>60% annual share) and reaches **12%–14%** upper-quartile download-to-paid conversion. | Annual plans deliver **2× higher RPI** than monthly and **5× higher RPI** than weekly. |
| **Rising Sub-Niche** | Circadian rhythm, sleep debt, cortisol/caffeine timing, and nervous-system recovery biohacking (Rise, Endel, Hatch, Oura ecosystems). | Solves an all-day biological problem (morning light → peak focus → caffeine cutoff → wind-down → sleep), creating **4+ daily touchpoints** instead of passive overnight logging. |
| **Apple Design Language** | **iOS 26 Liquid Glass** + tactile instrument craft (following Apple App Store Award winners *Tiimo* and *(Not Boring) Camera*). | Soltide's living horological 24-hour Solar Dial and glowing plasma breathing orb look unmistakable in App Store screenshots and TikTok "morning/night routine" content. |
| **Monetization Architecture** | 7-day transparent trial timeline + anchored Annual (\$59.99/yr) vs Monthly (\$12.99/mo) paywall presented right after chronotype calibration ("Day 0" commitment window). | Directly captures high-intent Day-0 conversion while delivering genuine zero-friction daily utility. |

---

## 2. Visual Identity & Design System Tokens

Master visual reference board: [`brand-lookbook-styleguide.png`](./brand-lookbook-styleguide.png)  
Master 1024×1024 App Store Icon: [`app-icon.png`](./app-icon.png)

### Color Palette

| Token | Hex | Role |
|---|---|---|
| **Midnight Obsidian** | `#07090F` | Primary canvas background, OLED battery-friendly nocturnal base |
| **Deep Slate** | `#111626` | Frosted card interior gradients, elevated modal backgrounds |
| **Solar Gold** | `#F5B841` | Primary brand accent, active navigation, peak focus arc, primary CTAs |
| **Dawn Amber** | `#FF7A45` | Morning sunlight window, caffeine half-life decay curve, CTA warm stop |
| **Twilight Indigo** | `#5E6BFF` | Melatonin wind-down & deep sleep phase, acoustic soundscape glow |
| **Recovery Mint** | `#38D9A9` | Low sleep debt, safe bedtime residual caffeine (<50mg), positive trends |
| **Porcelain White** | `#F7F8FC` | Primary headings and tabular metric numerals |
| **Mist Silver** | `#9BA3B8` | Secondary body copy, subtitles, inactive icons |
| **Glass Specular Rim** | `rgba(255,255,255,0.14)` | 1px optical edge highlight on iOS 26 Liquid Glass cards & pills |

### Typography Scale (SF Pro Display / Inter Tabular)
- **Dial Hero Numeral**: `52px`, Weight `300` (Light), `tabular-nums`, tracking `-2px`
- **Screen Header**: `28px`, Weight `700` (Bold), tracking `-0.6px`
- **Metric Numeral**: `24px`, Weight `700` (Bold), `tabular-nums`
- **Card Title / Row Label**: `15px–16px`, Weight `600` (Semibold)
- **Micro Section Label**: `11px`, Weight `600`, Uppercase, tracking `+1.4px`

### iOS 26 Liquid Glass Component Specifications
1. **Liquid Glass Card**: `borderRadius: 22`, translucent dark gradient fill (`rgba(22, 28, 45, 0.62)` → `rgba(12, 16, 28, 0.78)`), `1px` specular top/outer rim (`rgba(255,255,255,0.13)`), native `UIBlurEffect` / CSS `backdrop-filter: blur(24px) saturate(160%)`.
2. **Selected Solar Card**: `#F5B841` luminous border + soft radial warm gold inner tint (`rgba(245, 184, 65, 0.10)`) + outer golden glow shadow.
3. **Molten Gold Pill CTA**: Horizontal gradient `#F7C65E` → `#F5B841` → `#FF8A3D`, full capsule radius (`999px`), obsidian `#07090F` semibold label, warm ambient drop shadow.
4. **Floating Capsule Tab Bar**: Elevated 18px above safe bottom inset, `borderRadius: 34`, frosted obsidian glass with `1px` rim, 4 tabs (`Today`, `Energy`, `Rituals`, `Insights`) with active frosted pill capsule & glowing Solar Gold glyph.

---

## 3. Complete Screen Blueprint (Nano Banana Concept Screens)

| # | Screen | Nano Banana Reference | Core Functional Implementation |
|---|---|---|---|
| 1 | **Onboarding & Chronotype Calibration** | [`screen-01-onboarding.png`](./screen-01-onboarding.png) | 3-option chronotype selector (Early Lark / Solar Balanced / Night Owl), interactive target wake-time adjuster, sleep-need calibrator, saves user circadian schedule & launches main app. |
| 2 | **Today — Living Solar Dial** | [`screen-02-today-dial.png`](./screen-02-today-dial.png) | Real-time 24h horological SVG Solar Dial with orbital hairlines, 72 tick marks, gradient phase arcs, live sun orb + interactive time scrubber, dynamic Alignment Score %, Sleep Debt & Caffeine Cutoff cards, checkable Solar Anchors & quick-log caffeine trigger. |
| 3 | **Energy & Caffeine Decay Lab** | [`screen-03-energy-lab.png`](./screen-03-energy-lab.png) | Interactive 24h Ultradian Energy Wave + exponential Caffeine Half-Life ($t_{1/2} = 5.5\text{h}$) dual-curve SVG visualization, bedtime residual mg safety engine, 1-tap drink logger (Espresso, Pour Over, Matcha, Cold Brew) + custom drink modal & delete. |
| 4 | **Rituals Studio (Breathwork & Audio)** | [`screen-04-rituals-studio.png`](./screen-04-rituals-studio.png) | Animated molten-gold & indigo liquid plasma breathing orb with concentric glass rings, 4 timed protocols (Physiological Sigh, 4-7-8 Sleep, Box Focus, NSDR 10m), live procedural Web Audio synthesizer (Brown Noise, Warm Rain, 432Hz Solar Drone, Delta Waves), cycle tracker & haptic cues. |
| 5 | **Insights — Sleep Debt & Consistency** | [`screen-05-insights-sleep.png`](./screen-05-insights-sleep.png) | 7-day interactive indigo-to-gold capsule sleep chart with dotted Sleep Goal reference line, tap-to-inspect tooltips, Circadian Drift calculation, Chronotype summary & working "+ Log Sleep" modal sheet. |
| 6 | **Soltide Pro Paywall & Profile** | [`screen-06-paywall-pro.png`](./screen-06-paywall-pro.png) | RevenueCat-optimized 3-step 7-day trial timeline (Today → Day 5 → Day 7), Annual (\$59.99/yr · Save 61%) vs Monthly (\$12.99/mo) switcher, simulated StoreKit 2 trial activation & Pro unlock + Profile/Settings drawer. |
| 7 | **Website Hero Showcase** | [`website-hero-showcase.png`](./website-hero-showcase.png) | Three-device titanium iPhone 16 Pro Apple Keynote showcase render for `soltide.app` above-the-fold conversion hero. |
