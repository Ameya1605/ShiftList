# Shiftlist — Architecture & Implementation Plan

Shiftlist is a calm, editorial task management mobile application built for gig workers with React Native, Expo, TypeScript (strict), Zustand, and Firebase.

---

## 1. Architecture Overview

Shiftlist follows **Clean Architecture** organized **feature-first**:

```
app/                          # Thin Expo Router route files (delegates to feature screens)
  _layout.tsx                 # Root layout: fonts, auth gate, splash screen hold, GestureHandler
  (auth)/
    _layout.tsx
    sign-in.tsx
    sign-up.tsx
  (app)/
    _layout.tsx               # Stack with modal presentation for task-form
    index.tsx
    task-form.tsx             # Create & edit modal route (?id=...)

src/
  core/
    config/
      env.ts                  # Typed reading of EXPO_PUBLIC_FIREBASE_* variables
      firebase.ts             # Firebase App, Auth (AsyncStorage persistence), Firestore init
    di/
      container.ts            # Single composition root wiring datasources, repos, use cases
    errors/
      failure.ts              # Typed Failure union (auth, network, validation, storage, unknown)
      result.ts               # Result<T, E = Failure> ok/err helpers
      firebaseErrorMapper.ts  # Maps Firebase error codes to human-readable Failure messages
    theme/
      tokens.ts               # Colours, 4pt spacing, radii, DM Sans type scale, shadows
      index.ts
    ui/                       # Hand-built design system primitives (no UI kit)
      BottomSheet.tsx
      Button.tsx
      Checkbox.tsx
      Chip.tsx
      SegmentedControl.tsx
      Skeleton.tsx
      Snackbar.tsx
      TextField.tsx
      index.ts
    utils/
      date.ts                 # Tabular date formatting & calendar-day helpers

  features/
    auth/
      domain/
        entities/
          User.ts             # AuthUser entity (uid, email)
        repositories/
          AuthRepository.ts   # Interface: signIn, signUp, signOut, observeAuthState
        usecases/
          SignIn.ts
          SignUp.ts
          SignOut.ts
          ObserveAuthState.ts
      data/
        datasources/
          FirebaseAuthDataSource.ts
        mappers/
          UserMapper.ts
        repositories/
          AuthRepositoryImpl.ts
      presentation/
        schemas/
          authSchemas.ts      # Zod validation schemas for sign-in & sign-up
        store/
          useAuthStore.ts     # Zustand store calling auth use cases only
        screens/
          SignInScreen.tsx
          SignUpScreen.tsx

    tasks/
      domain/
        entities/
          Task.ts             # Task, TaskPriority, TaskDraft, TaskFilter, TaskSection
        repositories/
          TaskRepository.ts   # Interface: getCached, watchTasks, create, update, delete, toggle
        services/
          taskFilterSort.ts   # Pure filter, sort (dueDate asc), section grouping & summary logic
        usecases/
          WatchTasks.ts
          LoadCachedTasks.ts
          CreateTask.ts
          UpdateTask.ts
          DeleteTask.ts
          ToggleTaskCompletion.ts
      data/
        datasources/
          FirestoreTaskDataSource.ts
          AsyncStorageTaskDataSource.ts
        mappers/
          TaskMapper.ts       # Firestore Timestamp <-> domain Date, JSON cache serialization
        repositories/
          TaskRepositoryImpl.ts
      presentation/
        schemas/
          taskSchemas.ts      # Zod validation schema for task create/edit form
        store/
          useTaskStore.ts     # Zustand store: optimistic toggle/delete with rollback, offline state
        components/
          EmptyState.tsx
          FilterBar.tsx
          ProfileSheet.tsx
          TaskGroupCard.tsx
          TaskListSkeleton.tsx
          TaskRow.tsx
        screens/
          HomeScreen.tsx
          TaskFormScreen.tsx
```

### Key Architectural Rules

- **Zero Firebase in `domain/` and `presentation/`**: Domain entities, repository interfaces, use cases, and pure filter/sort/group services contain pure TypeScript only. Presentation stores and screens never import `firebase/*`.
- **Single Composition Root (`src/core/di/container.ts`)**: Instantiates Firebase services, data sources, repository implementations, and use cases in one place.
- **Typed `Result<T, Failure>`**: Expected errors return `err(failure)` across data -> domain -> presentation boundaries rather than throwing exceptions.
- **Optimistic UI with Rollback**: `ToggleTaskCompletion` and `DeleteTask` update the Zustand store and AsyncStorage cache immediately, and revert state + surface a clear error if Firestore persistence fails.

---

## 2. Data Model

### Domain Entities

- **`AuthUser`**:
  - `uid: string`
  - `email: string`
- **`TaskPriority`**: `'low' | 'medium' | 'high'`
- **`Task`**:
  - `id: string`
  - `title: string` (1–80 chars)
  - `description: string` (0–500 chars; empty string when omitted)
  - `dueDate: Date` (calendar date normalized to local start of day)
  - `priority: TaskPriority`
  - `completed: boolean`
  - `createdAt: Date`
  - `updatedAt: Date`
- **`TaskStatusFilter`**: `'all' | 'active' | 'done'`
- **`TaskPriorityFilter`**: `'any' | TaskPriority`
- **`TaskSectionKey`**: `'overdue' | 'today' | 'tomorrow' | 'later'`

### Firestore Schema (`users/{uid}/tasks/{taskId}`)

- `title`: `string` (1..80 chars)
- `description`: `string` (0..500 chars)
- `dueDate`: `Timestamp`
- `priority`: `'low' | 'medium' | 'high'`
- `completed`: `boolean`
- `createdAt`: `Timestamp`
- `updatedAt`: `Timestamp`

### Local Cache (`AsyncStorage`)

- Key: `shiftlist:tasks:${uid}`
- Value: JSON array of serialized tasks (`dueDate`, `createdAt`, `updatedAt` as ISO-8601 strings) updated on every successful Firestore snapshot and optimistic mutation.

---

## 3. Screens & Navigation

1. **Root Auth Gate (`app/_layout.tsx`)**
   - Loads DM Sans (400, 500, 700) and subscribes to `ObserveAuthState`.
   - Keeps native splash visible until both fonts and initial auth state resolve (no flash of wrong screen).
   - Redirects unauthenticated users to `/(auth)/sign-in` and authenticated users to `/(app)`.
2. **Sign In (`/(auth)/sign-in`)**
   - Wordmark ("Shiftlist"), one-line value statement, labelled Email and Password fields, inline validation errors, loading primary button, quiet text link to Create account.
3. **Create Account (`/(auth)/sign-up`)**
   - Matching layout with Email, Password, and Confirm Password fields, inline errors, loading primary button, quiet text link back to Sign in.
4. **Home (`/(app)/index`)**
   - Header: formatted device date above large "Tasks" title, profile icon button on the right, computed one-line summary beneath (e.g., `"2 overdue · 3 due today"`).
   - Controls: Status segmented control (`All` / `Active` / `Done`), horizontally scrolling priority chips (`Any` / `High` / `Medium` / `Low`), plus active filter result count & `"Clear filters"` action.
   - Offline banner when Firestore listener reports a connection/sync error.
   - Grouped `SectionList` (`Overdue`, `Today`, `Tomorrow`, `Later`) rendered in hairline-bordered surface containers with swipe-left-to-delete + Undo snackbar, custom circular checkboxes, and modal edit on row press.
   - Bottom-right FAB (`New task`) and Profile bottom sheet (signed-in email + Sign out).
5. **Task Form Modal (`/(app)/task-form`)**
   - Shared create/edit modal route. Header with Close (`X`) and `Save` (disabled until valid).
   - Title input (max 80), multiline Description (max 500), Due date row opening `@react-native-community/datetimepicker` (default today), Priority 3-option segmented control with colour dots.
   - In edit mode, quiet danger text action `"Delete task"` at bottom with destructive confirmation `Alert.alert`.

---

## 4. Implementation Phases

- **Phase 0**: Architecture & plan (`docs/PLAN.md`).
- **Phase 1**: Expo scaffold, TypeScript strict, ESLint/Prettier, Jest, `core/theme`, and primitive UI components.
- **Phase 2**: Auth feature (domain, Firebase data layer, error mapping, Zustand store, Zod schemas, tests).
- **Phase 3**: Tasks feature (domain entities, pure filter/sort/group, use cases, Firestore + AsyncStorage data layer, `firestore.rules`, tests).
- **Phase 4**: Screens, Expo Router navigation & auth gate, swipe-to-delete + Undo snackbar, profile sheet, task form modal.
- **Phase 5**: UI & "do not" audit, 360px/430px & font-scaling checks, full test & type-check verification, `README.md`.
