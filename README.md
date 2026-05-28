# Moneygement 💸

> **Track your money, plan your future.**
> A mobile-first personal-finance dashboard localized for Indonesia — built with
> Next.js, TypeScript, Tailwind, Zustand, Recharts, and Framer Motion, with a
> Supabase-ready data layer.

Moneygement unifies your bank, e-wallet, cash, and investment accounts into one
clean dashboard: log transactions in seconds, set monthly budgets, track net
worth, hit savings goals, and get automatic insights — in IDR, with local
behaviors (e-wallet, paylater, cicilan, kos, reksa dana, emas).

The product & engineering plan (PRD, personas, journey, schema, formulas, edge
cases, roadmap) lives in **[`docs/PRODUCT.md`](docs/PRODUCT.md)**.

---

## ✨ Features

- **Auth flow** — sign up, login, forgot password, Google (demo), onboarding wizard.
- **Dashboard** — total balance, income/expense, net cashflow, saving rate, net
  worth, top categories, income-vs-expense chart, spending donut, auto insights.
- **Transactions** — 6 types (income, expense, transfer, savings, investment,
  debt), search/filter/sort, CSV export. Transfers auto-move balance between
  accounts with a negative-balance guard.
- **Accounts** — cash, bank, e-wallet, credit, investment, savings; archive,
  per-account balances.
- **Budgets** — monthly per-category limits, progress, 80% warning, over-budget
  alerts, daily allowance, month switcher.
- **Net worth** — assets, liabilities, allocation donut, growth chart, investment
  gain/loss.
- **Goals** — target/deadline, suggested monthly saving, contributions.
- **Analytics** — period filters, top-5 categories, biggest transactions, trends.
- **Pricing** — Free vs Pro freemium with enforced limits and upgrade triggers.
- **Landing page** — full Indonesian marketing site.

## 🧱 Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn-style primitives |
| State | Zustand (persisted to localStorage) |
| Charts | Recharts |
| Animation | Framer Motion |
| Icons | lucide-react |
| Backend (optional) | Supabase (PostgreSQL + Auth + RLS) |

### Data modes

- **Local demo mode (default):** runs with no backend. State is a Zustand store
  persisted to `localStorage`, seeded with realistic demo data.
- **Supabase mode:** set `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  and run the SQL in `supabase/`. The client in `lib/supabase/client.ts` activates
  automatically when both are present.

---

## 🚀 Local setup

> Requires **Node.js 18.17+** (download from <https://nodejs.org>) and npm.

```bash
npm install
npm run dev
# open http://localhost:3000
```

On the landing page choose **Lihat Demo** to load seeded data, or **Mulai Gratis**
to go through signup → onboarding with an empty workspace.

### Connecting Supabase (optional)

1. Create a project at <https://supabase.com>.
2. In the SQL editor, run `supabase/schema.sql`, then `supabase/rls.sql`.
3. Copy `.env.example` → `.env.local` and fill in your project URL + anon key.
4. Restart `npm run dev`.

---

## 📁 Project structure

```
app/
  page.tsx              # Landing
  login/ signup/ forgot/ onboarding/ pricing/
  (app)/                # Authenticated area (guarded layout + AppShell)
    dashboard/ transactions/ accounts/ budgets/
    analytics/ networth/ goals/ settings/
components/
  ui/                   # Button, Card, Input, Dialog, Tabs, Toaster, …
  layout/               # AppShell, nav
  charts.tsx            # Recharts wrappers
  transactions/ accounts/ budgets/ goals/ networth/ categories/  # feature dialogs
lib/
  types.ts finance.ts format.ts insights.ts plan.ts
  store.ts ui-store.ts toast.ts seed.ts csv.ts utils.ts hooks.ts
  supabase/client.ts
supabase/
  schema.sql rls.sql
docs/
  PRODUCT.md QA.md
```

## 📜 Scripts

```bash
npm run dev      # start dev server
npm run build    # production build
npm run start    # serve the production build
```

---

## ☁️ Deploy to Vercel

1. Push this repo to GitHub.
2. Import it at <https://vercel.com/new>. Next.js is auto-detected
   (build `next build`, output `.next`).
3. (Optional) add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   under **Settings → Environment Variables**.
4. Deploy. The app works out of the box in demo mode even without env vars.

## 🗺️ Roadmap

See [`docs/PRODUCT.md` §20](docs/PRODUCT.md). Highlights: live Supabase
persistence, real receipt OCR, market-price integration for investments, Remotion
monthly recap video, PDF reports, and shared family ledgers.

## 📝 Notes

- Pro-only modules that need external services (receipt OCR, live investment
  prices, recap video) are shipped as clearly-labeled placeholders.
- Financial metrics use the calendar month in v1; the budget cycle day is stored
  for the upcoming cycle-aware periods.
