# phishingly

> **Platform:** Android (React Native + Expo + TypeScript)  
> **Package ID:** `com.phishingly.app`  
> **Version:** `1.0.0` (`versionCode: 1`)  
> **Release APK:** [`../apk/phishingly-1.0.0.apk`](../apk/phishingly-1.0.0.apk)

---

## Description & Purpose

**phishingly** is an offline-first Android mobile application built to help users **"Spot Phishing emails using interactive quizzes."**  
Instead of passive reading, users practice inside a safe, neutralized inbox simulator where they can tap sender headers, links, and attachments to inspect clues without ever opening external URLs or files—building real-world instincts against email spoofing, credential harvesting, fake offers, malicious attachments, and social engineering.

---

## Key Features

- **Cybersecurity Splash Screen & Interactive Onboarding:**
  - Animated `PhishinglyLogo` splash screen (`SplashScreen.tsx`) with smooth transition into a 3-slide interactive onboarding tour (`OnboardingScreen.tsx`) featuring a live spoofed-domain inspection demo.
- **Local Authentication & Account Recovery (100% Offline):**
  - Registration (`RegisterScreen.tsx`) with **Full Name**, **Email Address**, **Password**, **Confirm Password**, and **Local Recovery Question/Answer**.
  - Login (`LoginScreen.tsx`) with input validation, duplicate-email detection, registration success banners, incorrect-password feedback, and offline password recovery (`ForgotPasswordScreen.tsx`).
  - Automatic login-state restoration on app restart and secure logout with confirmation (`authService.ts`).
- **52-Question Interactive Phishing Detection Quiz (`QuizScreen.tsx`):**
  - **4 Answer Options (A, B, C, D)** for every question with **instant answer validation** (green/red option indicators, signal breakdowns, and pro tips).
  - **Safe Sandbox Inspection (`EmailInspectorCard.tsx`):** Neutralized link previews (displayed vs. actual URL), `From` / `Reply-To` header inspection, and quarantined attachment previews for bonus XP.
  - **3 Difficulty Levels + Mixed Mode:** Separate question collections for **Beginner**, **Intermediate**, and **Advanced** (`emails.ts` & `extraEmails.ts`).
  - **Automatic Scoring & Quiz Review:** Computes correct/incorrect counts, accuracy percentage, XP, performance tier, and a full per-question **Quiz Review** with selected vs. correct answers and explanations.
- **Learning Modules & CyberSecurity Tips (`LearnScreen.tsx`):**
  - **6 Learning Modules:** *Phishing Emails*, *Email Spoofing*, *Suspicious Links*, *Fake Attachments*, *Social Engineering*, and *Common Warning Signs*.
  - **6 CyberSecurity Tips:** Practical guidance on password managers, passkeys/hardware keys, out-of-band verification, direct navigation, attachment safety, and reporting phishing.
- **Email Examples Library (`EmailExamplesScreen.tsx`):**
  - Searchable and filterable (`All`, `Phishing`, `Legitimate`) catalog of all 52 realistic email samples with full clue breakdowns.
- **Progress Dashboard & Profile (`ProgressScreen.tsx` & `ProfileScreen.tsx`):**
  - Tracks total XP, Security Rank (`Rookie Analyst` → `SOC Lead`), completed quizzes, accuracy percentage, streaks, category accuracy bars, recent quiz history, and 6 unlockable badges.
  - Inline local profile editing (name and email), Dark/Light theme toggle, onboarding replay, and progress reset.
- **SQLite & Secure Local Storage (`localDatabase.ts`):**
  - Persists user accounts, quiz attempts, scores, achievements, and learning progress in `phishingly.db` (`expo-sqlite`) and active session tokens in `expo-secure-store`—with zero external APIs, Firebase, or Supabase.

---

## Technologies Used

| Category | Technology |
|---|---|
| **Framework** | React Native `0.88.2`, Expo SDK `58.1.5` |
| **Language** | TypeScript `~6.0.3` (strict mode, zero `.html`/`.css`/`.js` source files) |
| **Local Database** | `expo-sqlite` (`phishingly.db`) |
| **Secure Session Storage** | `expo-secure-store` (with `AsyncStorage` fallback) |
| **UI & Icons** | `@expo/vector-icons` (`Ionicons`), `react-native-safe-area-context`, `expo-status-bar` |
| **Android Build** | Expo Prebuild + Gradle (`assembleRelease`) |

---

## Project Structure

```text
phishingly/
├── App.tsx                             # Root app shell, splash, onboarding & auth orchestration
├── app.json                            # Expo & Android configuration (com.phishingly.app)
├── eas.json                            # EAS APK build profiles
├── index.ts                            # Expo entry point
├── package.json                        # Dependencies & scripts
├── tsconfig.json                       # Strict TypeScript configuration
├── android/                            # Generated Android native project & Gradle build
└── src/
    ├── components/                     # Reusable UI components
    │   ├── BottomTabBar.tsx
    │   ├── EmailInspectorCard.tsx
    │   ├── PhishinglyLogo.tsx
    │   ├── PrimaryButton.tsx
    │   ├── ProgressBar.tsx
    │   ├── SectionCard.tsx
    │   ├── StatCard.tsx
    │   └── index.ts
    ├── data/                           # Offline datasets
    │   ├── emails.ts                   # Base emails + Beginner/Intermediate/Advanced collections
    │   ├── extraEmails.ts              # Extended 52-question educational catalog
    │   └── tactics.ts                  # 6 learning modules, 6 tips, and 6 badge definitions
    ├── database/                       # Local SQLite & SecureStore management
    │   ├── localDatabase.ts
    │   ├── schema.ts
    │   └── index.ts
    ├── models/                         # TypeScript interfaces & domain types
    │   ├── auth.ts
    │   ├── email.ts
    │   ├── navigation.ts
    │   ├── progress.ts
    │   └── index.ts
    ├── navigation/                     # Tab & screen navigation
    │   ├── AppNavigator.tsx
    │   └── index.ts
    ├── screens/                        # Application screens
    │   ├── EmailExamplesScreen.tsx
    │   ├── ForgotPasswordScreen.tsx
    │   ├── HomeScreen.tsx
    │   ├── LearnScreen.tsx
    │   ├── LoginScreen.tsx
    │   ├── OnboardingScreen.tsx
    │   ├── ProfileScreen.tsx
    │   ├── ProgressScreen.tsx
    │   ├── QuizScreen.tsx
    │   ├── RegisterScreen.tsx
    │   ├── SplashScreen.tsx
    │   └── index.ts
    ├── services/                       # Business logic & local auth/quiz services
    │   ├── authService.ts
    │   ├── emailCatalogService.ts
    │   ├── quizService.ts
    │   ├── tacticsService.ts
    │   └── index.ts
    └── theme/
        └── colors.ts                   # Dark & Light theme palettes
```

---

## Installation Instructions

### Option 1: Install the Pre-Built Release APK
The compiled release APK is available at:
- `apk/phishingly-1.0.0.apk`
- `phishingly/android/app/build/outputs/apk/release/app-release.apk`

**Via ADB (USB Debugging or Emulator):**
```powershell
adb install -r "apk\phishingly-1.0.0.apk"
```

**Direct Install on Android:**
1. Transfer `phishingly-1.0.0.apk` to your Android device.
2. Open it from your **Files** app and allow **Install unknown apps** if prompted.

### Option 2: Run or Build from Source
```powershell
cd phishingly
npm install
npx tsc --noEmit
npm run android
```

---

## Usage Guide

1. **Launch & Onboard:** Watch the cybersecurity splash screen and swipe through the 3-slide onboarding tour (or tap **Skip**).
2. **Create a Local Account:** Register with your name, email, password, and a local recovery question (or tap **Continue without registering**).
3. **Home Dashboard:** View your Security Rank, XP, accuracy, and best streak, or jump to **Quizzes**, **Email Examples**, **Learn**, **Progress**, or **Profile**.
4. **Take a Quiz:** Select **Mixed**, **Beginner**, **Intermediate**, or **Advanced**, inspect sender headers, links, and attachments safely, and pick one of the **4 answer options (A–D)** for instant feedback and a full **Quiz Review** at the end.
5. **Learn & Track Progress:** Explore the 6 Learning Modules, 6 CyberSecurity Tips, and 52 Email Examples, and monitor your badges and category accuracy in **Progress**.
