# Shiftlist

Mobile task list built with Expo, React Native, TypeScript, Zustand, and Firebase. Made for tracking shift errands, drop-offs, vehicle prep, and daily reminders across devices.

## Tech stack

- **Framework:** Expo (`~58.1`), Expo Router, React Native, TypeScript (strict)
- **State & validation:** Zustand, React Hook Form, Zod
- **Backend:** Firebase Authentication (email/password) and Cloud Firestore (`users/{uid}/tasks`)
- **Offline cache:** AsyncStorage (persists auth sessions and caches tasks for immediate launch)
- **Tests:** Jest (`jest-expo`)

## Features

- Email/password sign-in and sign-up, gated behind the splash screen so the wrong route doesn't flash on startup
- Create, edit, toggle completion, and swipe left to delete tasks (with an undo snackbar)
- Filter by status (`All`, `Active`, `Done`) and priority (`Any`, `High`, `Medium`, `Low`)
- Automatic sorting by due date and grouping into `Overdue`, `Today`, `Tomorrow`, and `Later`
- Immediate hydration from AsyncStorage followed by a real-time Firestore listener, with optimistic updates and rollback on write failure

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your Firebase Web app config:

```bash
cp .env.example .env
```

Required variables:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`

### 3. Firebase setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and register a **Web** app to get the config values above.
2. Enable **Email/Password** under **Build > Authentication > Sign-in method**.
3. Create a **Firestore Database** in production mode.
4. Publish [`firestore.rules`](./firestore.rules) via the Firebase Console or `firebase deploy --only firestore:rules`. The rules restrict task reads/writes to `request.auth.uid == uid` and validate field types, lengths, and priority values.

### 4. Start the app

```bash
npx expo start
```

Press `a` for Android, `i` for iOS, or scan the QR code with Expo Go.

## Scripts

```bash
npm start          # Start Expo dev server
npm run android    # Launch on Android
npm run ios        # Launch on iOS
npm run web        # Launch in browser
npm test           # Run Jest unit tests
npm run typecheck  # Run tsc --noEmit
npm run lint       # Run ESLint
npm run format     # Format files with Prettier
```

## Project layout

```text
src/
  app/              # Expo Router routes ((auth), (app), modal task form)
  core/
    config/         # Env parsing and Firebase initialization
    di/             # Composition root wiring datasources, repos, and use cases
    errors/         # Failure types, Result helper, Firebase error mapping
    theme/          # Color, spacing, radius, and typography tokens
    ui/             # Shared UI primitives (Button, TextField, Chip, BottomSheet, etc.)
    utils/          # Date formatting and calendar-day helpers
  features/
    auth/           # Domain use cases, Firebase Auth repository, Zustand store, screens
    tasks/          # Domain logic/filters, Firestore + AsyncStorage repos, store, screens
firestore.rules     # Firestore access control and schema validation
```

Domain and UI layers don't import Firebase directly — `src/core/di/container.ts` wires the Firebase and AsyncStorage implementations into the Zustand stores (`createTaskStore` and `useAuthStore`), keeping use cases and store logic testable in Jest without rendering screens.

## Android APK builds (EAS)

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Add a `preview` profile to `eas.json`:

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

Configure the `EXPO_PUBLIC_FIREBASE_*` environment variables in EAS for the `preview` environment, then build:

```bash
eas build -p android --profile preview
```

## Notes & limitations

- **No offline write queue:** Cached tasks render immediately offline, but mutations await Firestore confirmation and roll back if the write fails.
- **Midnight rollover:** Section buckets (`Overdue`, `Today`, `Tomorrow`, `Later`) recompute on render or state changes rather than via a background timer.
- **Web date picker:** `@react-native-community/datetimepicker` is native-only, so web builds show `-1 day`, `Today`, and `+1 day` controls instead.
