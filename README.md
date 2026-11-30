# Parking Finder — Next.js

A parking space finder application built with Next.js 16.4.6, React 19, Tailwind CSS 4, and Zustand.

## What's in this repo

- **`src/app/search/page.tsx`** — Search page (client component) with live filtering, map/list views, AI predictions, and auto-detected user location.
- **`src/lib/db.ts`** — SQLite database layer using `better-sqlite3`. Seeds mock data on first run.
- **`schema.sql`** — SQL schema (`users`, `parking_spaces`, `bookings` tables + indexes).
- **`src/app/search/actions.ts`** — Server action (`getSpacesFromSql`) that queries SQLite from the server.
- **`src/lib/mockData.ts`** — Original mock data used to seed the SQL database.

## Features

- SQL-backed parking space storage (SQLite via `better-sqlite3`)
- Server action to fetch spaces from the database
- Auto-detect user location via the browser Geolocation API
- Reverse-geocoding to show a human-readable place name
- Map center follows detected location
- Distance-based filtering and sorting
- AI availability predictions (cached per time slot)
- Filter sidebar (price, distance, availability, vehicle type, amenities)
- Error UI with retry button if the database is unavailable

## Quick start

```bash
# Clone
git clone https://github.com/Naveenkm07/niranjan.git
cd niranjan

# Install dependencies
npm install

# Run dev server
npm run dev

# Open
# http://localhost:3000/search
```

### Prerequisites

- Node.js 18+
- `better-sqlite3` is a native module; it installs via `node-gyp`. If `npm install` fails, install build tools first:
  - Windows: `npm install --global --production windows-build-tools`
  - macOS: `xcode-select --install`
  - Linux: `sudo apt-get install build-essential`

## Database

- File: `parking.db` (created automatically in the project root on first run)
- Schema: `schema.sql`
- Tables: `users`, `parking_spaces`, `bookings`
- Seeded automatically from `src/lib/mockData.ts` on first run (only if empty)
- All 15 mock parking spaces + their owners are seeded so foreign key constraints pass

## Key implementation details

### Infinite loop fix
`targetTime` was recreated as a new `Date` on every render while listed as a `useEffect` dependency, causing `setPredictions` → re-render → infinite loop ("Maximum update depth exceeded"). Fixed by memoizing `targetTime` with `useMemo` (`src/app/search/page.tsx:137`).

### Foreign key constraint fix
The seed previously inserted only 2 users but 15 spaces reference 5 different owner IDs. Fixed by extracting all unique owners from mock data and inserting them all (`src/lib/db.ts:seedIfEmpty`).

### Server action constraint
In `"use server"` files, only `async function` exports are allowed. Removed the invalid `export const runtime = 'nodejs'` from `src/app/search/actions.ts`.

### Error handling
Database failures are caught and displayed with a Retry button instead of a stuck loading spinner (`src/app/search/page.tsx:47-72`).

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Next.js dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
├── app/
│   ├── search/
│   │   ├── page.tsx          # Search page (client)
│   │   └── actions.ts        # Server action (SQL)
│   └── ...                   # Other routes
├── lib/
│   ├── db.ts                 # SQLite layer
│   ├── mockData.ts           # Mock data (seeds SQL)
│   ├── mlPrediction.ts       # AI predictions
│   ├── store.ts              # Zustand state
│   └── utils.ts              # Helpers
├── types/
│   └── index.ts              # TypeScript interfaces
├── components/               # UI components
schema.sql                    # SQL schema
```

## GitHub

Repository: https://github.com/Naveenkm07/niranjan

Push changes to `master`:

```bash
git add .
git commit -m "your message"
git push origin master
```

## Notes

- `parking.db` and `.next/` are not committed to git.
- `package-lock.json` lives outside the git repo root at `N:\project`, so Next.js may warn about it being outside the repository. Set `turbopack.root` in `next.config.ts` if needed.
