# Shiftlist

Shiftlist is a calm, editorial task manager built for gig workers to track shift errands, drop-offs, vehicle prep, and reminders across devices.

---

## Features

- **Firebase Authentication**: Email/password sign-in and account creation with persistent AsyncStorage sessions, mapped error messages, and a splash-gated auth redirect so the wrong screen never flashes.
- **Task Management**: Create, edit, view, complete, and swipe-left-to-delete tasks (with an Undo snackbar).
- **Offline-Aware Sync**: Hydrates tasks immediately from AsyncStorage on launch, then subscribes to Firestore (`users/{uid}/tasks`) via a real-time listener. Toggle and delete use optimistic updates with automatic rollback on failure.
- **Filtering & Grouping**: Combinable status (`All` / `Active` / `Done`) and priority (`Any` / `High` / `Medium` / `Low`) filters, sorted by due date ascending and grouped into `Overdue`, `Today`, `Tomorrow`, and `Later`.
- **Editorial Design System**: Built from scratch with warm off-white surfaces (`#F6F5F1`), hairline borders (`#E3E0D8`), deep green accent (`#1F5F4A`), muted priority tones, DM Sans typography with tabular numerals, and Lucide icons.

---

## Architecture

Shiftlist uses **feature-first Clean Architecture** with a strict dependency rule: `domain/` contains pure TypeScript only (zero Firebase imports), `presentation/` calls domain use cases via Zustand stores and never imports Firebase, and `core/di/container.ts` is the single composition root.

```
src/
  app/                          # Expo Router thin route files
    _layout.tsx                 # Fonts, splash gate, auth redirect, GestureHandler
    index.tsx                   # Blank surface while initial route resolves
    (auth)/
      _layout.tsx
      sign-in.tsx
      sign-up.tsx
    (app)/
      _layout.tsx               # Stack + modal presentation for task-form
      index.tsx
      task-form.tsx
  core/
    config/                     # env.ts (EXPO_PUBLIC_FIREBASE_*), firebase.ts
    di/                         # container.ts (single composition root)
    errors/                     # Failure, Result<T, Failure>, firebaseErrorMapper.ts
    theme/                      # Design tokens (colours, 4pt spacing, radii, typography)
    ui/                         # Hand-built primitives (Button, TextField, Chip, etc.)
    utils/                      # Tabular date formatting & calendar normalization
  features/
    auth/
      domain/                   # AuthUser, AuthRepository, SignIn/SignUp/SignOut/ObserveAuthState
      data/                     # FirebaseAuthDataSource, UserMapper, AuthRepositoryImpl
      presentation/             # Zod schemas, useAuthStore, SignInScreen, SignUpScreen
    tasks/
      domain/                   # Task entities, TaskRepository, pure filter/sort/group, use cases
      data/                     # Firestore & AsyncStorage datasources, TaskMapper, TaskRepositoryImpl
      presentation/             # Zod schemas, useTaskStore, HomeScreen, TaskFormScreen, components
```

### Data Flow

```
Screen / Component
   │  dispatches actions & selects state
   ▼
Zustand Store (useAuthStore / useTaskStore)
   │  calls single-purpose use cases
   ▼
Domain Use Cases (CreateTask, ToggleTaskCompletion, WatchTasks, ...)
   │  depends only on repository interfaces, returns Result<T, Failure>
   ▼
Repository Implementation (TaskRepositoryImpl / AuthRepositoryImpl)
   ├──▶ Remote DataSource (Firestore / Firebase Auth)
   └──▶ Local DataSource (AsyncStorage cache)
```

---

## Why Zustand (and How It Maps to Bloc / Riverpod)

Zustand was chosen for Shiftlist because it provides explicit, predictable state containers with minimal boilerplate, zero React Context provider pyramids, and clean dependency injection outside the widget tree:

- **Selector-based subscriptions** (`useTaskStore((s) => s.tasks)`) prevent unnecessary re-renders without `useMemo` ceremony across providers.
- **Framework-agnostic store factory** (`createTaskStore(useCases)`) lets stores accept injected domain use cases and be unit-tested in pure Jest without mounting React components.
- **Direct comparison to Flutter state managers**:
  - **Riverpod**: `createTaskStore(taskUseCases)` behaves like a `NotifierProvider` / `StateNotifierProvider` wired to a `Ref`-injected repository/use-case layer. Selecting slices with `useTaskStore((s) => s.filter)` mirrors `ref.watch(provider.select((s) => s.filter))`.
  - **Bloc / Cubit**: Each store action (`toggleTask`, `deleteTask`, `signIn`) maps directly to a `Cubit` method that emits immutable state snapshots (`set({ ... })`) after delegating business rules to domain use cases and mapping `Result<T, Failure>` outcomes into UI state.

---

## Setup Steps

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your Firebase project values:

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

---

## Firebase Setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a **Web app** inside Project Settings to obtain the `EXPO_PUBLIC_FIREBASE_*` configuration values (the Firebase JS SDK uses the web config across iOS, Android, and Web in Expo).
3. In **Build -> Authentication -> Sign-in method**, enable **Email/Password**.
4. In **Build -> Firestore Database**, create a database in production mode.
5. Publish the security rules from `firestore.rules` (either via the Firebase Console Rules editor or `firebase deploy --only firestore:rules`). These rules restrict all task reads and writes to `request.auth.uid == uid` and validate field types, lengths, and priority enum values.

---

## Running & Verifying

Start the Expo dev server:

```bash
npx expo start
```

Press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with Expo Go (or a development build).

Run type-checking, linting, formatting checks, and unit tests:

```bash
npx tsc --noEmit
npm run lint
npm run format:check
npm test
```

---

## Building an Android APK with EAS

1. Install and authenticate the EAS CLI:

   ```bash
   npm install -g eas-cli
   eas login
   ```

2. Configure EAS in the project:

   ```bash
   eas build:configure
   ```

3. Add a preview APK profile to `eas.json` (if not already present):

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

4. Push your `.env` secrets to EAS Environment Variables (for the `preview` environment) or configure them in the Expo dashboard, then run:

   ```bash
   eas build -p android --profile preview
   ```

---

## Known Limitations

- **Midnight Rollover**: Section classification (`Overdue`, `Today`, `Tomorrow`, `Later`) and the header date evaluate on render/interaction; if the app stays open continuously across midnight without interaction, the day sections update on the next focus or state change.
- **Offline Writes Queueing**: While AsyncStorage hydrates cached tasks immediately on launch, mutations (`toggleTask`, `deleteTask`, `createTask`, `updateTask`) await Firestore write acknowledgment and roll back optimistic UI if Firestore rejects or fails offline rather than queuing offline mutations in a separate outbox.
- **Web Date Picker Fallback**: `@react-native-community/datetimepicker` targets native iOS and Android; on web, the form provides quick day-adjustment controls (`-1 day`, `Today`, `+1 day`).
