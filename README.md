# CalTrack UI

A modern, responsive React frontend for the CalTrack nutrition and calorie tracking Spring Boot backend.

## Features Built

- **Authentication**: JWT token management, Sign In & Sign Up screens with auto session management.
- **Interactive Dashboard**:
  - Date switcher (Today, Yesterday, Date picker).
  - Circular Calorie ring showing Consumed, Target, and Remaining calories.
  - Macronutrient breakdown cards (Protein, Carbs, Fat) with real-time percentages.
  - Meal timeline grouped by: **Breakfast**, **Brunch**, **Lunch**, **Snacks**, and **Dinner**.
  - Delete entries with live daily summary recalculation.
- **Add Food Entry**:
  - Live query against USDA catalog with debounce.
  - Direct selection from your custom meals library.
  - Portion size input (with quick gram presets: 50g, 100g, 150g, 200g, 250g).
  - Instant scaled macro preview.
  - Meal type selector.
- **Custom Meals Library**:
  - Create and manage custom recipes with calories, protein, carbs, and fat per 100g.
  - One-click "Log this recipe to today" button.
- **Profile & Health Goals**:
  - Set Height, Weight, Age, Gender, and Activity Level.
  - Auto-calculated BMI indicator with healthy status badges.
  - Auto-calculated Mifflin-St Jeor BMR & target daily maintenance calories.
  - Danger zone account deletion.

## Running the Application

### 1. Ensure Backend is Running
Ensure the Spring Boot backend (`caltrack`) is running on port 8080:
```bash
cd "c:\Users\Waees ansari\Desktop\caltrack"
./mvnw spring-boot:run
```

### 2. Start the Frontend
In this directory (`caltrack-ui`):
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.
Vite is pre-configured with a proxy that routes `/api/*` requests directly to `http://localhost:8080`, avoiding CORS restrictions during development.
