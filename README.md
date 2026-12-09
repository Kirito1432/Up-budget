# Up Budget Analyzer

A personal finance dashboard built on the [Up Bank API](https://developer.up.com.au/). It copies your accounts, categories and transactions into a local SQLite database, then analyses your spending, income and budgets.

> **Status: work in progress.** Setup, the Up API client and sync are working. The REST API, analysis and dashboard are not built yet. See the [roadmap](#roadmap).

## Features

**Working now**

- Connects to Up with a personal access token, follows pagination, and retries on rate limits and server errors
- Syncs all history on the first run, then re-checks from 14 days before the last sync
- Updates existing records instead of duplicating them
- Removes pending transactions that Up no longer returns

**Planned**

- Searchable transaction list
- Dashboard with spending by category and a 12-month trend
- Monthly budgets with optional rollover
- Category overrides and merchant rules
- Subscription detection, alerts, a weekly digest and real-time webhooks
- Savings goals, payday forecast, AI category suggestions and "Ask my money"

## Tech stack

| Part | Technology |
| --- | --- |
| Language | JavaScript (ES modules) |
| Backend | Node.js, Express 5 |
| Database | SQLite, Prisma ORM 7, `better-sqlite3` adapter |
| Backend runner | `tsx` (no build step) |
| Frontend | React 19, Vite, React Router, Tailwind CSS 4 |
| Charts | Recharts |
| Automation (planned) | n8n |

## Getting started

### Prerequisites

- Node.js 22.12 or newer
- Git
- An Up account and a personal access token (in the Up app: swipe right → Data sharing → Personal Access Token → Generate)

### 1. Install dependencies

From the project root:

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure the backend

Create `backend/.env`:

```bash
DATABASE_URL="file:./budget.db"
UP_TOKEN="up:yeah:your-token-here"
APP_TIMEZONE="Australia/Adelaide"
PORT=4000
```

To check your token:

```bash
curl https://api.up.com.au/api/v1/util/ping -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Create the database

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### 4. Sync your data

From `backend/`:

```bash
npm run sync:full
```

After that, `npm run sync` fetches recent changes.

### 5. View your data

From `backend/`:

```bash
npm run db:studio
```

The frontend can be started with `npm run dev` inside `frontend/`, at `http://localhost:5173`. It doesn't show your banking data yet.

Once the API server is built (Step 4), `npm run dev` in the project root will start both apps. Vite forwards `/api` requests to the backend on port 4000.

## Backend scripts

Run these from `backend/`.

| Command | What it does |
| --- | --- |
| `npm run sync` | Syncs recent changes (full sync if never synced) |
| `npm run sync:full` | Fetches all transaction history again |
| `npm run db:migrate` | Creates and applies a database migration |
| `npm run db:studio` | Opens Prisma Studio |
| `npm run dev` | Starts the API in watch mode (needs Step 4) |
| `npm start` | Starts the API (needs Step 4) |
| `npm test` | Runs tests (tests not written yet) |

After editing `schema.prisma`:

```bash
npm run db:migrate -- --name describe_the_change
npx prisma generate
```

Don't edit a migration that has already been applied.

## Project structure

This is the target layout. Some files don't exist yet.

```text
up-budget/
├─ package.json          # root dev script (concurrently)
├─ backend/
│  ├─ .env               # secrets, never committed
│  ├─ prisma/            # schema and migrations
│  ├─ generated/prisma/  # generated client, never edit
│  ├─ scripts/           # command-line scripts
│  ├─ test/
│  └─ src/
│     ├─ server.js
│     ├─ lib/            # Prisma client, Up client, helpers
│     ├─ services/       # sync, classification, analysis
│     └─ routes/         # one file per API area
└─ frontend/
   ├─ vite.config.js
   └─ src/
      ├─ lib/
      ├─ components/
      └─ pages/
```

## Conventions

- Money is stored as integer cents (`amountCents`) and converted to dollars for display.
- Negative amounts are money out. Positive amounts are money in.
- Each transaction has a `localDate` (`YYYY-MM-DD`, using `APP_TIMEZONE`) for grouping.
- Months are `YYYY-MM` strings.
- Up IDs are the primary keys for accounts, categories and transactions.
- Relative backend imports include the `.js` extension. The generated Prisma client is a `.ts` file.
- Only `src/lib/prisma.js` imports from `generated/`.

## Security

- Never commit `backend/.env` or the database file. Both contain private information, and `.gitignore` should exclude them.
- The Up token stays on the backend. The browser only calls the backend's API.
- The planned API has no user login. An API key is planned only for the alerts and digest endpoints. **Don't expose the whole backend to the internet.** Before using webhooks, make sure only the webhook route is publicly reachable.
- If your token is exposed, revoke it and generate a new one.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `UP_TOKEN is missing` | Add it to `backend/.env` |
| Up returns 401 | Check the token, or generate a new one |
| Cannot find `generated/prisma/client.ts` | Run `npx prisma generate` |
| A table does not exist | Run `npm run db:migrate` |
| `ERR_MODULE_NOT_FOUND` for your own file | Add `.js` to the relative import |
| Error about a different Node.js version | Run `npm rebuild better-sqlite3` |

## Roadmap

- [x] Step 0: Project setup
- [x] Step 1: Database schema (mostly done; Prisma Studio check remaining)
- [x] Step 2: Up API client
- [x] Step 3: Sync
- [x] Step 4: API server, transaction list and data accuracy check
- [x] Step 5: Analysis logic
- [ ] Step 6: Dashboard, categories, budgets and rules
- [ ] Step 7: Automation, webhooks and Docker
- [ ] Step 8: Savings goals, forecasting and AI features
