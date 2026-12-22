# Constructly AI – Developer & User Tutorial

## Overview

**Constructly AI** is a full‑stack web application for construction cost estimation, quote management, and project collaboration. It combines a React front‑end (Vite + Tailwind) with a Python/Node back‑end (FastAPI/uvicorn) and Electron desktop packaging.

This tutorial walks you through:

1. **Project structure**
2. **Getting the app running** (local development + Electron)
3. **Key features & data flow**
4. **Known bugs & fixes** (from codebase analysis)
5. **How to contribute**

---

## 1. Project Structure

```
C:\dev\Constructly-AI-1-main\
├─ backend/                # FastAPI backend
│   ├─ main.py           # Entry point, Supabase + SupaBase SSR
│   ├─ qs_calculator.py  # Quote‑scoring calculator
│   └─ requirements.txt
├─ electron/             # Electron main process
├─ src/                  # React source (TypeScript)
│   ├─ app.tsx           # Root app component
│   ├─ main.tsx          # Vite entry
│   ├─ pages/            # Page components
│   ├─ components/       # UI building blocks
│   ├─ hooks/            # Custom React hooks
│   ├─ stores/           # Zustand state stores
│   ├─ services/         # API/service wrappers
│   ├─ contexts/         # React contexts (Auth, Theme)
│   ├─ lib/              # Utilities, constants
│   └─ utils/            # Helper functions (boqMappers, pricing, etc.)
├─ public/               # Static assets
├─ scripts/              # Helper scripts (copy-electron, etc.)
├─ vite.config.js        # Vite config (React plugin, SWC)
└─ package.json          # Dependences & scripts
```

### Core Folders Explained

| Folder | Purpose |
|---|---|
| `src/pages` | Route‑level components (e.g., `QuoteDetailsPage.tsx`, `Profile.tsx`). Each maps to a URL route via `react-router-dom`. |
| `src/components` | Reusable UI pieces (radix UI wrappers, embla‑carousel, sonner toasts, etc.). |
| `src/hooks` | Custom hooks that encapsulate data‑fetching, WebSocket, or side‑effects (e.g., `useSuppliers.ts`, `useDynamicPricing.ts`). |
| `src/stores` | Zustand stores for global state (theme, user session, quote builder state). |
| `src/services` | Thin wrappers around Supabase client (`@supabase/ssr`, `@supabase/supabase-js`). |
| `src/contexts` | React contexts (AuthContext provides login/state; ThemeContext toggles light/dark). |
| `src/utils` | Pure‑utility functions, often async (e.g., `boqMappers.ts` rate lookup, price calculations). |
| `backend/main.py` | FastAPI server that proxies Supabase queries, runs the quote‑score calculator, and serves CORS‑enabled endpoints. |
| `electron/` | Electron main process that boots the React app in a window, with auto‑update support. |

---

## 2. Running the App Locally

### 2.1 Install dependencies (once)

```powershell
# From the repo root
npm install
# Install Electron (already in devDependencies)
```

### 2.2 Start the backend (FastAPI)

```powershell
cd backend
# Ensure a virtual environment is active (optional but recommended)
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
# The app expects SUPABASE_URL and SUPABASE_ANON_KEY in the environment
set SUPABASE_URL=your_url
set SUPABASE_ANON_KEY=your_anon_key
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`. It exposes these useful endpoints:

| Endpoint | Description |
|---|---|
| `GET /health` | Simple health‑check |
| `GET /quotes` | List all quotes |
| `POST /quotes` | Create a new quote |
| `GET /quotes/{id}` | Retrieve a single quote (used by `QuoteDetailsPage`) |

### 2.3 Start the frontend + Electron

From the repo root (with the backend already running):

```powershell
npm run dev:frontend   # Vite dev server on http://localhost:8080
# In another terminal, or just run:
npm run dev            # Runs both frontend & backend concurrently
```

Or, to launch Electron directly:

```powershell
npm run dev:electron
```

This runs:

1. `tsc --project tsconfig.electron.json` (compile Electron main)
2. `vite build --mode electron` (build client bundle)
3. `node scripts/copy-electron.js` (copy assets)
4. `wait-on http://localhost:8080 && electron .` (open Electron window)

The Electron window points at `http://localhost:8080` (the Vite dev server). Hot‑module replacement (HMR) works while you edit React components.

### 2.4 Running Tests

```powershell
npm test          # vitest runs the test suite
```

See `src/__tests__/` for test files.

---

## 3. Key Features & Data Flow

### 3.1 Quote Builder

1. **User opens “Create Quote”** → navigates to `QuoteBuilder.tsx`.
2. The component uses the `useQuoteBuilder` hook, which:
   - Fetches material catalog from the backend (`GET /materials`).
   - Maintains a local `Zustand` store with selected items, quantities, and totals.
   - Calls `useDynamicPricing` to compute regional rates on‑the‑fly (see bug section).
3. **User adds/removes items** → the hook updates the store, recalculates the total, and persists a draft to Supabase (`POST /quotes`).
4. **User clicks “Generate PDF”** → `src/lib/pdf.ts` builds a `jsPDF` + `autotable` document from the store state and triggers `download`.

### 3.2 Quote Details Page

1. User clicks a quote in the dashboard → `QuoteDetailsPage.tsx` loads.
2. The hook `useParams()` extracts the quote ID from the URL.
3. `fetchQuote(id)` calls `GET /quotes/{id}` from the backend.
4. The page shows:
   - Header with meta info.
   - A pricing table generated by `qs_calculator.py` (backend).
   - An “Edit” button that re‑opens the quote builder.
5. **Bug note** (see Section 4): an unhandled promise at line 203 may silently swallow errors from `checkPayment()`.

### 3.3 Authentication & Context

- **AuthContext** (`src/contexts/AuthContext.tsx`) wraps the app with Supabase auth state.
- On login, the user’s profile is repaired for legacy databases (a `.then()` callback that may fail silently – see bug list).
- Theme (light/dark) is managed by `next-themes` and stored in `Zustand`.

### 3.4 Supabase Integration

- All API calls go through `@supabase/ssr` which automatically refreshes JWT tokens.
- Row‑level security (RLS) policies are defined in the Supabase dashboard; the frontend should never trust raw IDs without verification.

---

## 4. Known Bugs & Fixes (from Automated Analysis)

| # | File | Bug | Impact | Fix |
|---|------|-----|--------|-----|
| 1 | `src/utils/boqMappers.ts:685` | `getRegionalRate(...).then(...)` fire‑and‑forget. If the async rate lookup fails, the cache stays stale and callers receive `0`. | Incorrect cost calculations. | Add a `.catch()` that logs and sets a default rate, or `await` the call in an `async` wrapper. |
| 2 | `src/pages/QuoteDetailsPage.tsx:203` | `checkPayment().then((paid) => {...})` – error path not handled. | Timer may keep running without proper UI feedback. | Wrap in `try/catch` or use `.catch()` to show an error toast. |
| 3 | `src/pages/Profile.tsx:96` | `fetchDashboardStats(profile.id).then(setStats)` – failure leaves `stats` undefined. | Component renders with missing data. | Use `try/catch` and set a fallback state (e.g., `loading: false`, `stats: []`). |
| 4 | `src/hooks/useSuppliers.ts:55‑56` | `as never` type assertions on Supabase queries. | Loss of TypeScript safety for `suppliers` / `supplier_listings` tables. | Add proper TypeScript types (generate via `supabase gen types` or define manual interfaces). |
| 5 | Various hooks (`useDynamicPricing`, `useMaterialPrices`, `useQuoteBuilder`) | Catch blocks only `console.error()` without fallback or user feedback. | Silent failures, UI inconsistency. | Replace with `toast.error()` (sonner) or store a global error state. |
| 6 | `Profile.tsx:165`, `UploadPage.tsx:1575` | `navigate("/auth")` / `navigate("/dashboard")` without `{ replace: true }`. | Extra history entries, back‑button quirks. | Add `{ replace: true }` to each navigate call. |
| 7 | `AuthContext.tsx:93‑104` | Legacy profile repair `.then()` not awaited; failures logged only. | Users may not know repair failed. | Show a toast on success/failure, or `await` the promise. |

**How to apply the fixes** – open the listed file, locate the indicated line, and apply the suggested change. After fixing, run `npm run lint` to ensure no new ESLint errors are introduced.

---

## 5. Contributing

1. **Fork & clone** the repo.
2. Create a feature branch (`git checkout -b feat/...`).
3. Run `npm install && npm run dev` to verify local setup.
4. Write tests for new functionality (vitest) – aim for >80% coverage.
5. Commit with descriptive messages; lint (`npm run lint`) must pass.
6. Push and open a Pull Request against `main`.

**Preferred workflow:**

- Small, incremental PRs.
- Include updated documentation (this tutorial) if the change affects onboarding.
- Tag any bugfix with “bugfix” in the PR title.

---

## 6. Video Script (for a walkthrough video)

Below is a concise script you can feed to an AI video generator (e.g., Captions, Loom, or a text‑to‑video service). The video is ~5 minutes and covers the essentials for a new developer.

```
[Opening 0:00‑0:15] Title card: "Constructly AI – Quick Start"
- Show the repo root, package.json.

[0:15‑1:00] Prerequisites
- Node ≥ 20, Python ≥ 3.10.
- Supabase project with anon key.
- Show environment variables setup.

[1:00‑2:00] Backend bootstrap
- cd backend, activate venv, pip install -r requirements.txt.
- set SUPABASE_URL & SUPABASE_ANON_KEY.
- uvicorn main:app --reload.
- Quick curl test: curl http://localhost:8000/health.

[2:00‑3:30] Frontend + Electron
- npm install (root).
- npm run dev (concurrently frontend + backend).
- Vite dev server on :8080 opens automatically.
- electron . launches the desktop app.
- Demonstrate HMR: change a component (e.g., button text) and see live update.

[3:30‑4:30] Core feature walk‑through: Creating a Quote
- Navigate to "Quotes" → "Create New".
- Add a few materials using the radix‑based form.
- Observe the total update in real time (useDynamicPricing hook).
- Click "Generate PDF" → download prompt.
- Show the PDF content (jsPDF autotable).

[4:30‑5:00] Known bugs & how to fix them
- List the three critical bugs (boqMappers, QuoteDetailsPage checkPayment, Profile fetchDashboardStats).
- Show the one‑line fix (add .catch() or try/catch).
- Mention running npm run lint after fixing.

[Closing 5:00‑5:15] "Thank you / How to contribute"
- Link to CONTRIBUTING.md (or this tutorial).
- Invite to open PRs.
```

**Generating the video** – you can use any screen‑capture + voice‑over tool with the above script. If you need a concrete file (e.g., MP4), you’ll have to run that locally; the script is provided here for you to create the video.

---

*End of Tutorial*