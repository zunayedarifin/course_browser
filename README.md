# Course Browser (Offline-First)

A production-quality React Native app built with Expo that browses courses offline-first. WatermelonDB is the local source of truth; Supabase provides remote data; TanStack Query handles background sync.

## 1. Setup Instructions

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (via `npx expo`)
- iOS Simulator (macOS) or Android Emulator
- [Expo Dev Client](https://docs.expo.dev/develop/development-builds/introduction/) for native modules (WatermelonDB)

### Clone and install

```bash
git clone <your-repo-url>
cd browser-react
npm install --legacy-peer-deps
```

### Environment setup

```bash
cp .env.example .env
```

Edit `.env` and set your Supabase credentials:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### Run the app

Because WatermelonDB uses native SQLite, use a **development build** (not Expo Go):

```bash
# Create native projects (first time only)
npx expo prebuild

# Start Metro
npm start

# Run on iOS or Android (in separate terminals)
npm run ios
npm run android
```

For a one-shot dev build:

```bash
npx expo run:ios
npx expo run:android
```

## 2. Supabase Setup

### Create a project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Copy the **Project URL** and **anon public** key from **Settings → API**.
3. Paste them into your `.env` file.

### SQL schema

Run this in the Supabase SQL Editor:

```sql
CREATE TABLE courses (
  course_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description_short TEXT NOT NULL,
  instructor_id TEXT NOT NULL,
  instructor_name TEXT NOT NULL,
  instructor_expertise_level TEXT NOT NULL,
  duration_weeks INTEGER NOT NULL,
  price_usd NUMERIC NOT NULL DEFAULT 0,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  rating NUMERIC NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_courses_title ON courses (title);
CREATE INDEX idx_courses_instructor_name ON courses (instructor_name);
```

### Sample data

```sql
INSERT INTO courses (course_id, title, description_short, instructor_id, instructor_name, instructor_expertise_level, duration_weeks, price_usd, is_premium, tags, rating)
VALUES
  ('c1', 'React Native Mastery', 'Build production mobile apps with React Native.', 'i1', 'Anika Sharma', 'Expert', 8, 99, true, '["react","mobile"]', 4.8),
  ('c2', 'Intro to TypeScript', 'Write type-safe JavaScript.', 'i2', 'John Doe', 'Intermediate', 4, 0, false, '["typescript"]', 4.2),
  ('c3', 'Advanced SwiftUI', 'Design beautiful iOS interfaces.', 'i3', 'Anika Patel', 'Expert', 6, 79, true, '["ios","swift"]', 4.6),
  ('c4', 'Free Web Basics', 'HTML, CSS, and the open web.', 'i4', 'Jane Smith', 'Beginner', 3, 0, false, '["web","html"]', 3.9);
```

### Row Level Security (RLS)

Enable read-only public access for the courses catalog:

```sql
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON courses
  FOR SELECT
  USING (true);
```

> **Note:** `is_enrolled` is **local-only** and is never stored in Supabase.

## 3. Table Schema

### Supabase `courses` table

| Column | Type | Description |
|--------|------|-------------|
| `course_id` | TEXT (PK) | Unique course identifier |
| `title` | TEXT | Course title |
| `description_short` | TEXT | Short description |
| `instructor_id` | TEXT | Instructor identifier |
| `instructor_name` | TEXT | Instructor display name |
| `instructor_expertise_level` | TEXT | e.g. Beginner, Expert |
| `duration_weeks` | INTEGER | Course length in weeks |
| `price_usd` | NUMERIC | Price in USD (0 = free) |
| `is_premium` | BOOLEAN | Premium course flag |
| `tags` | JSONB | Array of tag strings |
| `rating` | NUMERIC | Average rating |
| `last_updated` | TIMESTAMPTZ | Last remote update |

### WatermelonDB `courses` table (local)

Same remote columns plus:

| Column | Type | Description |
|--------|------|-------------|
| `is_enrolled` | BOOLEAN | **Local only** — enrollment state |
| `synced_at` | NUMBER | Timestamp of last successful sync |

## 4. Tech Stack

| Technology | Why |
|------------|-----|
| **Expo SDK 51+ / Dev Client** | Managed workflow with native module support |
| **TypeScript (strict)** | Type safety across layers |
| **WatermelonDB** | Reactive local SQLite, offline-first source of truth |
| **Supabase** | Hosted Postgres + REST API for course catalog |
| **TanStack Query v5** | Background sync orchestration, retry, stale-while-revalidate |
| **Zustand** | Lightweight UI filter/search/sort state |
| **React Navigation v6** | Native stack navigation + deep linking |
| **FlashList** | High-performance virtualized lists |
| **NetInfo** | Connectivity detection for offline banner |
| **Jest + Testing Library** | Unit and component tests |
| **react-native-dotenv** | Environment variable loading in Babel |

## 5. Architecture

The app follows **feature-based clean architecture**:

```
src/
  core/           → Shared infrastructure (DB, network, sync)
  features/
    courses/
      domain/     → Pure entities + repository interfaces
      data/       → Local/remote sources, mappers, repository impl
      presentation/ → Screens, components, hooks
  store/          → Global UI state (Zustand)
  navigation/     → Routes and navigator
```

**Dependency rule:** Presentation → Domain ← Data. Domain has no framework dependencies.

## 6. Offline-First Strategy

```
┌─────────────┐     pull      ┌──────────┐
│  Supabase   │ ────────────► │ SyncService │
└─────────────┘               └──────┬───────┘
                                     │ merge (preserve is_enrolled)
                                     ▼
                              ┌──────────────┐
                              │ WatermelonDB │ ◄── source of truth
                              └──────┬───────┘
                                     │ observe()
                                     ▼
                              ┌──────────────┐
                              │     UI       │
                              └──────────────┘
```

1. UI reads exclusively from WatermelonDB via observables.
2. On launch and pull-to-refresh, `SyncService` fetches from Supabase.
3. Each remote course is upserted locally; `is_enrolled` is preserved on updates.
4. If sync fails, local data is untouched and cached courses remain visible.
5. Enrollment toggles write directly to WatermelonDB (optimistic, instant UI update).

## 7. State Management

| Concern | Tool | Reason |
|---------|------|--------|
| Course data | WatermelonDB observables | Reactive, persistent, queryable |
| Background sync | TanStack Query | Retry, refetch, loading/error states |
| Search/filters/sort | Zustand | Ephemeral UI state, no persistence needed |

TanStack Query triggers sync; Zustand drives query parameters; WatermelonDB delivers filtered results reactively.

## 8. Testing Instructions

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

### Test coverage

| File | What it tests |
|------|---------------|
| `src/__tests__/sync.test.ts` | Sync merge preserves `is_enrolled` |
| `src/__tests__/filter.test.ts` | Repository premium/enrolled/search filters |
| `src/__tests__/CourseCard.test.tsx` | Card rendering, badges, free price |

## 9. Known Limitations

- **Requires dev client build** — WatermelonDB needs native SQLite; Expo Go is not supported.
- **Search on tags** uses SQL `LIKE` on the JSON string; complex tag queries are approximate.
- **No push sync** — Sync is pull-only (on mount, pull-to-refresh); no realtime Supabase subscriptions.
- **Enrollment is device-local** — Not synced across devices or to Supabase.
- **No pagination** — All courses are fetched and stored locally on each sync.
- **Supabase credentials required for sync** — Without valid env vars, the app shows cached/empty data with sync errors.

## Deep Linking

```
coursebrowser://courses/c1
```

Opens `CourseDetailScreen` for course `c1`.

## License

Private — all rights reserved.
