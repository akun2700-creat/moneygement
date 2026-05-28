# Moneygement — Product & Engineering Plan

> "Track your money, plan your future."
> A mobile-first personal finance dashboard localized for Indonesia.

This document is the senior-team planning artifact: PRD, personas, journeys, scope,
information architecture, data model, RLS, financial formulas, edge cases, QA, and
roadmap. The runnable application implementing the MVP lives in this repo.

---

## 1. Product Requirement Document (summary)

**Problem.** Indonesian individuals (Gen Z, fresh graduates, young professionals,
freelancers, small families, beginner investors) struggle to see their full financial
picture. Money is spread across cash, banks, e-wallets (GoPay/OVO/Dana), paylater,
and investments (reksa dana, saham, emas, crypto). Existing tools are either too
complex (accounting apps) or too shallow (notes apps).

**Solution.** A simple, fast, visual money tracker that unifies accounts,
transactions, budgets, net worth, and goals into one localized dashboard, with
actionable insights and a clear freemium upgrade path.

**Goals / success metrics.**
- Activation: user adds ≥1 account + ≥3 transactions within first session.
- Habit: ≥4 active days in first 2 weeks (transaction input is the core loop).
- Insight value: ≥1 insight card viewed per session.
- Monetization: ≥3% free→Pro conversion via natural upgrade triggers.

**Non-goals (v1).** Bank API aggregation/open-banking, tax filing, multi-user shared
ledgers, real-time market data feeds (placeholder only).

**Product principles.** Fast input first (<10s to log an expense) · Clarity over
complexity · Actionable insights · Mobile-first · Localized for Indonesia (IDR,
e-wallet, paylater, cicilan, kos, transportasi online) · Trust & privacy · Beginner-
friendly language · SaaS-ready from day one.

---

## 2. User personas

| Persona | Core need | Pain points | What we optimize |
|---|---|---|---|
| **Fresh Graduate** | Track salary & daily spend, start emergency fund | Gaji cepat habis, sulit disiplin mencatat, tak tahu kategori terbesar | Frictionless input, top-categories insight, emergency-fund goal |
| **Young Professional** | Budget, multi-account & investment view, recurring bills | Banyak akun terpisah, sulit lihat total balance, lupa budget | Unified total balance, budget warnings, recurring transactions |
| **Freelancer** | Track irregular income, split business/personal, cashflow | Income tidak tetap, pengeluaran campur, butuh laporan | Tags, cashflow chart, CSV export |
| **Couple / Young Family** | Shared household budget, goals, liabilities | Pengeluaran rumah sulit dikontrol, cicilan tersebar | Budget per category, liability tracking, goals |
| **Beginner Investor** | Track assets, net worth, allocation | Aset tersebar, tak tahu net worth, tak ada allocation view | Net-worth chart, asset allocation, investment module |

---

## 3. Main user journey map

```
Discover (landing)
  → Sign up (email / Google)
    → Onboarding (name, currency=IDR, goal, monthly income, budget cycle day)
      → Seed first account(s)
        → Dashboard (sees empty/seed state + first insight)
          → Core loop:  Add transaction  ⇄  Review dashboard/insights
            → Set budgets → get warnings
            → Add assets/liabilities → watch net worth
            → Create goals → track progress
              → Hit a free limit (3 accounts / 100 tx/mo / advanced analytics)
                → Upgrade trigger → Pricing → Pro
```

**Critical loop:** *Add transaction → see updated balance, budget, insight.* Every
design decision protects the speed and clarity of this loop.

---

## 4. MVP scope (built in this repo)

- Auth flow UI (login, signup, forgot password) + demo session.
- Onboarding (goal, income, budget cycle, currency).
- **Dashboard:** total balance, income/expense this month, net cashflow, saving rate,
  budget usage, net worth, recent transactions, top categories, income-vs-expense
  chart, asset-allocation chart, automated insight cards.
- **Accounts/Wallets:** CRUD, archive, balances, types (cash/bank/e-wallet/credit/
  investment/savings/other), per-account history.
- **Transactions:** CRUD, types (income/expense/transfer/savings/investment/debt),
  category, account, date, notes, tags; search, filter (month/category/account/type/
  amount range), sort; **transfer auto-adjusts both accounts**; CSV export.
- **Categories:** Indonesian default set, CRUD, icon/color, income/expense.
- **Budgeting:** monthly per-category limits, progress bar, 80% warning, over-budget
  alert, daily allowance, month-over-month compare.
- **Assets & Net Worth:** assets + liabilities, net-worth chart over time,
  allocation, growth %.
- **Goals & Savings:** target/current/deadline, suggested monthly saving, progress.
- **Analytics:** category pie, monthly trend, income-vs-expense, top-5, biggest
  transactions, month-compare, insight cards.
- **Pricing** page + freemium limits + upgrade triggers.
- **Landing page** (Indonesian copy).

## 5. Pro feature scope (gated / scaffolded)

| Free | Pro |
|---|---|
| 3 accounts | Unlimited accounts |
| 100 transactions / month | Unlimited transactions |
| Basic dashboard & budget | Advanced analytics & deep-dives |
| Manual input | Receipt scanner (OCR/AI) |
| — | Investment tracking (live prices) |
| — | Recurring transactions automation |
| — | Monthly recap video (Remotion) |
| — | PDF export & multi-currency |

Gating is enforced in `lib/plan.ts` + `usePlanGate`. Pro-only modules (receipt
scanner, live investment prices, recap video) are scaffolded with clearly-labeled
"coming soon / connect API" placeholders because they require external services.

---

## 6. Information architecture

```
/                     Landing (marketing)
/pricing              Pricing & plans
/login /signup        Auth
/onboarding           First-run setup
/(app)
  /dashboard          Overview + insights
  /transactions       Ledger: list, filter, CRUD, export
  /accounts           Wallets & balances
  /budgets            Monthly budgets
  /analytics          Charts & insights
  /networth           Assets, liabilities, net worth
  /goals              Savings goals
  /settings           Profile, plan, preferences, demo reset
```

Navigation: desktop left sidebar + top bar; mobile bottom tab bar (Dashboard,
Transactions, **+ Add**, Budgets, More).

---

## 7. Database schema (PostgreSQL / Supabase)

Authoritative SQL in [`supabase/schema.sql`](../supabase/schema.sql). Summary:

- `profiles` — 1:1 with `auth.users`; name, currency, monthly_income, budget_cycle_day, primary_goal, plan.
- `accounts` — name, type, initial_balance, currency, icon, color, is_archived.
- `categories` — name, kind (income|expense), icon, color, is_default.
- `transactions` — type, amount, account_id, to_account_id (transfer), category_id, occurred_on, notes, tags[], payment_method, is_recurring.
- `budgets` — category_id, period_month (date, 1st of month), limit_amount.
- `assets` — name, type, current_value, purchase_value, acquired_on.
- `liabilities` — name, type, balance, monthly_payment.
- `goals` — name, target_amount, current_amount, deadline, account_id.
- `net_worth_snapshots` — captured_on, total_assets, total_liabilities (history).
- `recurring_rules` — template for recurring transactions.

All tables carry `user_id uuid references auth.users` + `created_at`/`updated_at`.
Money stored as `numeric(18,2)`; account current balance is **derived** from
transactions, not stored, to keep a single source of truth.

## 8. Supabase RLS

Every table: `enable row level security`, with policies restricting `select/insert/
update/delete` to `auth.uid() = user_id`. Full policies in
[`supabase/rls.sql`](../supabase/rls.sql). A `handle_new_user()` trigger seeds a
`profiles` row + default categories on signup.

## 9. API / data-access layer

`lib/data/` exposes a **repository interface** (`DataProvider`) with two
implementations:
- `localProvider` — Zustand + localStorage, seeded; powers demo mode (default).
- `supabaseProvider` — same interface over `@supabase/supabase-js`; activated when
  `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set.

UI imports only the interface, so switching backends needs no component changes.

---

## 10–14. Frontend, components, utilities, charts, responsive

- Pages: section 6. Reusable UI in `components/ui/*` (shadcn-style: Button, Card,
  Input, Label, Badge, Progress, Dialog, Select, Tabs).
- Feature components in `components/{dashboard,transactions,charts,layout}/*`.
- Financial utilities in `lib/finance.ts` (see formulas below) + `lib/format.ts`
  (IDR formatting `Rp1.250.000`, compact `Rp1,2 jt`, dates `id-ID`).
- Charts via Recharts: area (cashflow / net worth), pie/donut (categories /
  allocation), bar (income vs expense).
- Responsive: Tailwind mobile-first; bottom nav < md, sidebar ≥ md; cards reflow
  1→2→4 columns.

### Financial formulas

```
total_balance        = Σ account.current_balance (active, non-archived)
account.current      = initial_balance + Σ inflows − Σ outflows (+transfers in/out)
income (month)       = Σ amount where type=income and occurred_on in month
expense (month)      = Σ amount where type in (expense,debt) and in month
net_cashflow         = income − expense
saving_rate %        = income>0 ? (net_cashflow / income) * 100 : 0
budget_used %        = spent_in_category / budget.limit * 100
daily_allowance      = max(0, remaining_budget) / days_left_in_month
net_worth            = total_assets − total_liabilities
nw_growth %          = (nw_now − nw_prev) / |nw_prev| * 100
goal_progress %      = current_amount / target_amount * 100
suggested_monthly    = (target − current) / months_until_deadline
investment_gain      = (current_price − avg_buy) * quantity
gain_pct %           = (current_price − avg_buy) / avg_buy * 100
```

Budget status: `<80%` safe · `80–100%` warning · `>100%` over.

---

## 15–17. States & QA

**Empty / loading / error states** for every data surface (no accounts, no
transactions, no budgets, chart with no data, failed action toast).

**QA checklist** — see [`docs/QA.md`](./QA.md). Highlights: transfer balance
conservation, negative-balance guard (+ allow-negative opt-in), month boundary &
budget-cycle-day, IDR rounding, plan-limit enforcement, input sanitization of
notes/tags, auth redirect guards, responsive breakpoints, RLS isolation.

---

## 18. Local setup

```bash
# Requires Node 18.17+ (install from https://nodejs.org). Then:
npm install
npm run dev          # http://localhost:3000  (runs in demo mode, no backend needed)
```

To use real Supabase: copy `.env.example` → `.env.local`, fill keys, run
`supabase/schema.sql` then `supabase/rls.sql` in the Supabase SQL editor.

## 19. Deploy to Vercel

```bash
# Push to GitHub, import in Vercel. Framework auto-detected (Next.js).
# Add env vars NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (optional).
# Build: next build · Output: .next
```

## 20. Future roadmap

1. **Q1** — Wire Supabase auth + RLS in prod, persistence migration from local.
2. **Q2** — Receipt scanner (OCR via cloud Vision / LLM), recurring automation cron.
3. **Q3** — Live market prices (IDX / mutual-fund / crypto APIs), multi-currency FX.
4. **Q4** — Remotion monthly recap video, PDF reports, shared family ledgers.
5. **Later** — Open-banking aggregation, budgeting AI coach, mobile (Expo) client.
