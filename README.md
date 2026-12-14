# CalTrack UI

A responsive React + TypeScript frontend for **CalTrack**, a calorie, macronutrient, and meal-tracking application.

## Features

- **Authentication & Email Verification**:
  - Sign in with username or email and password.
  - Account registration with 6-digit email OTP verification and resend cooldown.
  - Password reset flow from **Forgot password?** on sign in: request a 6-digit email code (with resend cooldown), then enter the code and a new password.
  - JWT session persistence with automatic sign-out on token expiration and confirmation dialog before signing out.
- **Dashboard**:
  - Circular daily calorie ring displaying consumed, daily goal, and remaining calories.
  - Macronutrient breakdown card (Protein, Carbs, Fat) with macro-derived calorie percentages.
  - Body metrics overview (BMI with category badge, maintenance calories, weight, height, activity level).
  - Today's meal counts across **Breakfast**, **Brunch**, **Lunch**, **Snacks**, and **Dinner**.
- **Food Log**:
  - Date switcher with previous/next day controls, native date picker, and **Jump to today** button.
  - Daily calorie and macro totals strip.
  - Meal-grouped sections with per-meal calorie/macro subtotals, quick **+ Add** per meal, and confirmation before deleting items.
- **Log Food Modal**:
  - Displays the target date being logged (`Adding to Today` or the selected date).
  - Debounced food catalog search and custom meals tab.
  - Portion input in grams with quick presets (`50g`, `100g`, `150g`, `200g`, `250g`), live scaled nutrition preview, and meal type selector.
- **Custom Meals Library**:
  - Searchable library of saved custom recipes with nutrition per 100g.
  - Create/edit modal with automatic 4/4/9 calorie suggestion from macros and mismatch warning.
  - One-click **Log today** shortcut and delete confirmation.
- **Profile & Health Goals**:
  - Update full name, height, weight, age, gender, and activity level.
  - Displays BMI category and daily maintenance calorie target.
  - Account deletion flow with confirmation dialog.
- **Responsive Layout & Cold-Start Banner**:
  - Desktop top navbar and fixed mobile bottom navigation with a central quick-log button.
  - Non-intrusive server wake-up banner when API requests take longer than 3 seconds.

## Tech Stack

- **Framework**: React 19, TypeScript, Vite
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Routing, HTTP & Notifications**: React Router v7, Axios, Sonner

## Screenshots

### Desktop

| Dashboard | Food Log |
| :---: | :---: |
| ![Desktop Dashboard](docs/screenshots/desktop/dashboard.png) | ![Desktop Food Log](docs/screenshots/desktop/food-log.png) |

| Custom Meals | Profile |
| :---: | :---: |
| ![Desktop Custom Meals](docs/screenshots/desktop/custom-meals.png) | ![Desktop Profile](docs/screenshots/desktop/profile.png) |

| Sign In | Register |
| :---: | :---: |
| ![Desktop Sign In](docs/screenshots/desktop/login.png) | ![Desktop Register](docs/screenshots/desktop/register.png) |

### Mobile

| Dashboard | Food Log | Custom Meals |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile/dashboard.png" alt="Mobile Dashboard" width="240" /> | <img src="docs/screenshots/mobile/food-log.png" alt="Mobile Food Log" width="240" /> | <img src="docs/screenshots/mobile/custom-meals.png" alt="Mobile Custom Meals" width="240" /> |

| Profile | Sign In | Register |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile/profile.png" alt="Mobile Profile" width="240" /> | <img src="docs/screenshots/mobile/login.png" alt="Mobile Sign In" width="240" /> | <img src="docs/screenshots/mobile/register.png" alt="Mobile Register" width="240" /> |

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Running CalTrack backend API (default local proxy expects `http://localhost:8080`) or a deployed backend URL

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment (Optional)

In local development, Vite proxies `/api/*` requests to `http://localhost:8080` (configured in `vite.config.ts`).

To point directly to a remote backend instead, copy `.env.example` to `.env` and set `VITE_API_URL`:

```bash
VITE_API_URL=https://caltrack-lyart.vercel.app
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Production Build

```bash
npm run build
npm run preview
```

SPA routing rewrites for Vercel are configured in `vercel.json`.
