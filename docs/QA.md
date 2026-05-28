# Moneygement — QA Checklist

Manual QA matrix for the MVP. Status legend: ☐ to verify · ✅ verified.

## 1. Authentication & routing
- ☐ `/signup` validates name, email, password ≥ 6 chars; routes to `/onboarding`.
- ☐ `/login` accepts credentials (demo) and routes to `/dashboard`.
- ☐ `/forgot` shows confirmation state after submit.
- ☐ Visiting any `/(app)` route while logged out redirects to `/login`.
- ☐ Logged in but not onboarded redirects to `/onboarding`.
- ☐ Logout returns to landing and blocks `/(app)` routes again.
- ☐ "Lihat Demo" loads seeded data and lands on dashboard (onboarded).

## 2. Transactions & balance logic
- ☐ Add income increases the account balance and total balance.
- ☐ Add expense/debt/savings/investment decreases the source account.
- ☐ **Transfer** decreases source AND increases destination by the same amount
  (total balance unchanged).
- ☐ Transfer requires a destination ≠ source (validation blocks same account).
- ☐ Negative-balance guard blocks an outflow that would go below 0 unless
  "izinkan saldo minus" is checked.
- ☐ Edit transaction recalculates balances; delete removes its effect.
- ☐ Amount must be > 0; zero/empty is rejected.
- ☐ Notes/tags are trimmed; tags split on commas, capped at 10.
- ☐ Free plan blocks the 101st transaction in a month with an upgrade toast.

## 3. Categories
- ☐ Default Indonesian categories present for income & expense.
- ☐ Add/edit/delete category; deleting reassigns its transactions to "no category"
  and removes its budgets.
- ☐ Category color/icon picker reflects in lists and charts.

## 4. Budgets
- ☐ Add budget per expense category for the selected month (no duplicate category
  per month).
- ☐ Progress bar + status: <80% safe, 80–100% warning, >100% over.
- ☐ Remaining and daily allowance compute correctly; daily allowance is 0 when
  over budget.
- ☐ Month switcher changes the displayed budgets and spending.
- ☐ Over-budget and near-limit produce dashboard insight cards.

## 5. Accounts
- ☐ Add/edit/delete account; delete also removes its transactions (after confirm).
- ☐ Archive/restore hides from active list and totals.
- ☐ Free plan blocks the 4th account with an upgrade toast.
- ☐ Per-account current balance matches initial + transaction effects.

## 6. Net worth, assets, liabilities, investments
- ☐ Net worth = (account balances + assets) − liabilities.
- ☐ Allocation donut sums account types + asset types (positive values only).
- ☐ Net-worth chart renders snapshots plus a live "Kini" point.
- ☐ Investment tab shows gain/loss from purchase vs current value.
- ☐ Asset/liability add/edit/delete update totals immediately.

## 7. Goals
- ☐ Progress %, remaining, months left, suggested monthly compute correctly.
- ☐ Contribute increases current amount; reaching target shows "Tercapai".
- ☐ Add/edit/delete goal.

## 8. Analytics
- ☐ Period filter (this month / last month / this year) changes summary, donut,
  top-5, biggest transactions.
- ☐ Empty period shows graceful "no data" messages.
- ☐ PDF export gated to Pro (toast for Free).

## 9. Dashboard
- ☐ KPIs (total balance, income, expense, net cashflow) match transactions.
- ☐ Month-over-month deltas point the right direction (expense up = bad/red).
- ☐ Empty state when no accounts; CTAs work.
- ☐ Insight cards prioritize danger > warning > positive > info.

## 10. States
- ☐ Empty states for accounts, transactions, budgets, goals, assets.
- ☐ Loading: app shell shows a pulse logo until store hydration (no flash of
  logged-in content on refresh).
- ☐ Error/validation messages render inside dialogs; toasts on success/failure.

## 11. Responsive & a11y
- ☐ Mobile (<768px): bottom nav + center FAB; dialogs become bottom sheets.
- ☐ Tablet/desktop: sidebar nav; cards reflow 1→2→4 columns.
- ☐ Dialogs close on overlay click and Escape; body scroll locks while open.
- ☐ Buttons/inputs have visible focus rings; icons have aria-labels.

## 12. Data isolation & security (Supabase mode)
- ☐ RLS: a user cannot read another user's rows (verify with two accounts).
- ☐ `handle_new_user` seeds a profile + default categories on signup.
- ☐ Anon key only on the client; no service-role key in the frontend.
- ☐ Notes/tags are plain text (no HTML injection rendered).

## 13. Formatting (Indonesia)
- ☐ Money renders as `Rp1.250.000`; compact as `Rp1,25 jt` / `Rp750 rb`.
- ☐ Dates render in `id-ID`; "Hari ini" / "Kemarin" relative labels work.
- ☐ Rounding: amounts display without fractional rupiah.
