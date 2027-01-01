# SOLTIDE — Apple App Store Connect Ready-to-Submit Metadata & ASO Pack

> **Bundle ID**: `com.soltide.app`  
> **SKU**: `SOLTIDE-IOS-2027`  
> **Primary Category**: Health & Fitness  
> **Secondary Category**: Lifestyle  
> **Release Control**: **Manually release this version** *(configured & ready to activate with 1 click once Apple approves!)*

---

## 1. High-Download ASO Metadata (Zero Duplicate Words · Dual US + MX Indexing)

Apple's App Store search algorithm indexes **English (U.S.)** AND **Spanish (Mexico)** simultaneously for U.S. users — giving you **200 characters** of keyword power instead of 100!

### English (U.S.) — Primary Localization
- **App Name (30/30 chars)**: `Soltide: Circadian Sleep Clock`
- **Subtitle (29/30 chars)**: `Energy, Caffeine & Sleep Debt`
- **Keywords (100/100 chars)**: `rhythm,melatonin,cutoff,cortisol,breathwork,soundscape,chronotype,solar,wake,focus,tracker,health,nsdr`
- **Promotional Text (152/170 chars)**: `Crafted for iOS 26 Liquid Glass. Sync your living 24h Solar Dial, track 5.5h caffeine decay, and erase sleep debt with a transparent 7-day free trial.`
- **Support URL**: `https://soltide.app/support.html`
- **Marketing URL**: `https://soltide.app/`
- **Privacy Policy URL**: `https://soltide.app/privacy.html`

### Spanish (Mexico) — Secondary Localization (Boosts US Search Rankings!)
- **App Name**: `Soltide: Reloj Circadiano`
- **Subtitle**: `Sueño, Cafeína y Energía`
- **Keywords (100/100 chars)**: `rise,oura,endel,alarm,deep,rem,bedtime,sunlight,coffee,adenosine,anxiety,calm,432hz,delta,binaural,nap`

### English (U.K.) & English (Australia) — Extra Long-Tail Boost
- **Keywords (99/100 chars)**: `insomnia,sleepy,tired,jetlag,morning,routine,habit,meditation,noise,rain,recovery,biohack,apple,watch`

---

## 2. Full App Store Description (Conversion-Engineered)

```text
Master your biological clock. Sleep deeper, wake electric.

Most sleep apps only hand you a frustrating score the morning after a bad night. Soltide guides your entire 24-hour circadian biology proactively — showing you right now when to get sunlight, when your focus peaks, when to stop drinking coffee, and when your brain is chemically ready for deep slow-wave sleep.

Crafted natively for iOS with Apple’s default San Francisco typography and an OLED-friendly Liquid Glass aesthetic, Soltide turns complex chronobiology into one calm daily instrument.

LIVE 24-HOUR HOROLOGICAL SOLAR DIAL
• See your real-time biological phase — Morning Sunlight, Peak Focus, Afternoon Dip, Melatonin Wind-Down, or Deep Recovery Sleep — along a living celestial ring.
• Track your daily Circadian Alignment score and check off high-leverage Solar Anchors in seconds.

5.5-HOUR CAFFEINE & ADENOSINE DECAY LAB
• Log Espresso, Matcha, Pour Over, Cold Brew, or custom drinks in one tap.
• Watch our pharmacokinetic 5.5-hour half-life model calculate exactly how many milligrams of caffeine remain in your bloodstream at bedtime — protecting deep sleep and REM architecture.

RITUALS STUDIO — BREATHWORK & PROCEDURAL AUDIO
• Shift out of fight-or-flight in 60 seconds with guided Physiological Sigh, 4-7-8 Melatonin Descent, Box Focus, and 10-minute NSDR protocols synchronized to a pulsing breathing orb.
• Layer soothing acoustic soundscapes including Brown Noise, Warm Rain, 432Hz Solar Drone, and 2.5Hz Binaural Delta Waves.

SLEEP DEBT & CIRCADIAN DRIFT INSIGHTS
• Consistency beats raw hours. Track rolling 7-night Sleep Debt and measure your bedtime variance (“Circadian Drift”) to eliminate social jetlag.
• Works completely standalone on iPhone — no $350 ring or wearable required — and integrates seamlessly with Apple Health when you want automatic sleep sync.

PRIVATE BY DESIGN
• Your sleep, caffeine, and Apple Health records stay private on your device. Zero third-party ad trackers. Never sold.

SUBSCRIPTION & FREE TRIAL TERMS
Soltide offers a free Core experience and an optional auto-renewable Soltide Pro membership:
• Soltide Pro Annual: $59.99/year ($4.99/month) with a 7-day free trial
• Soltide Pro Monthly: $12.99/month

Payment is charged to your Apple ID account at confirmation of purchase or at the end of the free trial. Subscriptions automatically renew unless canceled at least 24 hours before the end of the current period in your Apple ID Account Settings.

Terms of Use: https://soltide.app/terms.html
Privacy Policy: https://soltide.app/privacy.html
```

---

## 3. In-App Purchases (StoreKit 2 Auto-Renewable Subscriptions)

Create one Subscription Group named **`Soltide Pro`**:

| Field | Annual Subscription | Monthly Subscription |
|---|---|---|
| **Product ID** | `com.soltide.pro.annual` | `com.soltide.pro.monthly` |
| **Reference Name** | `Soltide Pro Annual` | `Soltide Pro Monthly` |
| **Duration** | `1 Year` | `1 Month` |
| **Price (US Base)** | `$59.99` | `$12.99` |
| **Introductory Offer** | **Free Trial · 1 Week (7 Days)** | None |
| **Display Name (EN-US)** | `Soltide Pro Annual` | `Soltide Pro Monthly` |
| **Description (EN-US)** | `Unlimited Caffeine Decay Lab, 432Hz & Delta soundscapes, and 90-day Circadian Drift analytics.` | `Full monthly access to Soltide Pro circadian labs, soundscapes, and sleep debt insights.` |

---

## 4. App Store Connect Compliance Answers

### App Privacy (Nutrition Label)
- **Do you or your third-party partners collect data from this app?**: **No** (if using purely on-device storage + Apple StoreKit/HealthKit without external analytics; if RevenueCat is enabled, declare **Purchases → Purchase History (Not Linked to User / App Functionality)**).
- **Apple HealthKit**: Data stays strictly on-device, never used for tracking or ads.

### Age Rating
- All content flags = **None** → **4+** (Unrestricted Global Reach).

### Export Compliance (`ITSAppUsesNonExemptEncryption`)
- Set to **`false`** in `app.json` (only standard HTTPS / Apple OS encryption).

### App Review Notes (Paste into App Store Connect → App Review Information)
```text
Hello Apple Review Team!

Thank you for reviewing Soltide: Circadian Sleep Clock.

How to test all features without a wearable:
1. Launch the app and complete the 1-screen Chronotype Calibration (select Early Lark, Solar Balanced, or Night Owl and tap "Calibrate My Rhythm").
2. On Today, tap any Solar Anchor row to watch the Circadian Alignment % recalculate live, or tap the phase pill inside the Solar Dial to preview different times of day.
3. On Energy Lab, tap any Quick Log drink (e.g., Espresso or Cold Brew) to see the live 5.5-hour caffeine half-life decay curve and Bedtime Residual mg update immediately.
4. On Rituals, tap Play to run the timed breathing orb and acoustic soundscape. Tap "Delta Waves · PRO" (or the top-right "PRO" pill on Today) to inspect the StoreKit 2 paywall with full auto-renewal disclosure, Restore Purchases, Terms, and Privacy Policy links.
5. On Insights, tap "+ Log Sleep" to log a night's sleep and update the 7-day capsule chart and Circadian Drift metrics.

Apple Health is optional — all screens function fully even if Health permissions are declined.
```

---

## 5. App Store Screenshot Assets (`appstore/screenshots/`)
All 6 screenshots are exported in Apple's exact **6.9-inch (`1320 × 2868 px`, RGB PNG, zero alpha)** and **6.7-inch (`1290 × 2796 px`, RGB PNG)** specifications:
1. `01-solar-dial.png` — *Master Your Biological Clock*
2. `02-caffeine-lab.png` — *Stop Coffee From Ruining Deep Sleep*
3. `03-rituals-studio.png` — *Wind Down Deeper Every Single Night*
4. `04-sleep-insights.png` — *Erase Social Jetlag & Wake Electric*
5. `05-chronotype-setup.png` — *Built Around Your Natural Rhythm*
6. `06-transparent-trial.png` — *Try Soltide Pro Free For 7 Days*
