# Calorie Tracker App — Spec

Mobile-first web app for tracking daily calorie/macro intake across meals (breakfast, lunch, dinner, snacks), with a personal reusable food library and body weight tracking.

## 1. Tech Stack

- **Frontend:** React (mobile-first responsive CSS; UI component library TBD — see Open Questions)
- **Auth:** Firebase Authentication (email/password at minimum)
- **Database:** Firestore
- **Hosting:** Firebase Hosting (suggested, not finalized)

## 2. User Flows

### 2.1 Sign Up / Login / Logout
- Sign up with email + password (Firebase Auth)
- Login with email + password
- Logout from Settings/Profile
- Google sign-in: optional future addition, not in v1

### 2.2 Onboarding (first login only)
- Prompt new users to set:
  - Daily calorie goal
  - Macro goals (protein/carbs/fat)
  - Weight unit preference (kg/lb)
- Editable later from Settings

### 2.3 Dashboard / Daily Log (home screen)
- Date selector: prev/next day arrows + "jump to today" button
- Daily summary: calories consumed vs. goal, macro breakdown (protein/carbs/fat consumed vs. goal)
- Four meal sections: Breakfast, Lunch, Dinner, Snacks — each lists logged items with name, quantity, calories
- Tapping a meal section's "+" opens Add Food flow for that meal

### 2.4 Add Food to a Meal
- Search personal food library by name
  - Select existing item → enter quantity (servings) → confirm → logged to meal
- OR create a brand-new food item:
  - Enter name, calories per serving, protein/carbs/fat per serving, serving unit (e.g. "slice", "g", "cup")
  - Saves to personal food library AND logs it to the selected meal with entered quantity in one action

### 2.5 Edit/Delete a Logged Entry
- From the daily log, tap an entry to edit quantity or delete it
- Editing/deleting only affects that day's log, not the food library item

### 2.6 Manage Food Library
- Dedicated screen listing all personal food items
- Edit a food item's nutrition values (name, calories, macros, serving unit)
- Delete a food item from the library
- **Important:** editing or deleting a library item does NOT retroactively change past logged entries — entries snapshot nutrition values at the time they were logged

### 2.7 Weight Tracking
- Log a weight entry (date + value, using preferred unit)
- View weight history as a list and/or simple trend chart
- Edit/delete past weight entries

### 2.8 Settings / Profile
- Edit daily calorie/macro goals
- Edit weight unit preference
- Logout

## 3. Data Model (Firestore)

```
users/{userId}
  - email
  - dailyCalorieGoal: number
  - macroGoals: { proteinG: number, carbsG: number, fatG: number }
  - weightUnit: "kg" | "lb"
  - createdAt

users/{userId}/foodItems/{foodItemId}
  - name: string
  - caloriesPerServing: number
  - proteinPerServing: number
  - carbsPerServing: number
  - fatPerServing: number
  - servingUnit: string   // e.g. "slice", "g", "cup"
  - createdAt

users/{userId}/logEntries/{entryId}
  - date: string (YYYY-MM-DD)
  - mealType: "breakfast" | "lunch" | "dinner" | "snacks"
  - foodItemId: string (reference, for re-logging convenience)
  - name: string            // snapshotted at log time
  - caloriesPerServing: number   // snapshotted
  - proteinPerServing: number    // snapshotted
  - carbsPerServing: number      // snapshotted
  - fatPerServing: number        // snapshotted
  - quantity: number         // number of servings
  - servingUnit: string      // snapshotted
  - loggedAt: timestamp

users/{userId}/weightEntries/{entryId}
  - date: string (YYYY-MM-DD)
  - value: number
  - unit: "kg" | "lb"
  - createdAt
```

**Why snapshot nutrition values in `logEntries`?** If a user edits a food item's calories later (e.g. corrects a mistake), past logged days should remain historically accurate and not silently change.

## 4. Screens / Pages

1. Login / Sign Up
2. Onboarding (goal setup) — first login only
3. Dashboard / Daily Log (home)
4. Add Food (search existing + create new)
5. Food Library (manage personal items)
6. Weight Tracker (log + history/trend)
7. Settings / Profile

## 5. Non-Functional Requirements

- Mobile-first responsive design (primary target: phone screen widths; should also work on tablet/desktop)
- Firestore security rules: users can only read/write documents under their own `users/{userId}` path
- Loading states for async Firestore reads/writes
- Empty states (e.g. "No food logged yet today", "Your food library is empty")
- Basic form validation (no negative calories/quantities, required fields)

## 6. Open Questions

1. **Macro goal input:** should users set macro goals in grams, or as percentages of total calories (auto-converted to grams)?
2. **Primary dashboard metric:** show "calories remaining" (goal − consumed) as the headline number, or "calories consumed"?
3. **Weight trend chart:** is a simple list enough for v1, or do you want a visual trend chart (would need a charting library)?
4. **Auth methods:** email/password only, or also Google sign-in for v1?
5. **Branding:** any app name, color scheme, or logo preferences?
6. **UI component library:** plain custom CSS, or a library like Tailwind/Material UI for faster styling?
