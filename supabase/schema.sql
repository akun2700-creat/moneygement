-- Moneygement — PostgreSQL schema for Supabase
-- Run this first, then rls.sql.
-- Money is stored as numeric(18,2). Account "current balance" is DERIVED from
-- transactions in the app, not stored, to keep a single source of truth.

-- Extensions -----------------------------------------------------------------
create extension if not exists "pgcrypto";

-- Enums ----------------------------------------------------------------------
do $$ begin
  create type plan_t as enum ('free', 'pro');
exception when duplicate_object then null; end $$;

do $$ begin
  create type primary_goal_t as enum
    ('control_spending', 'save', 'pay_debt', 'invest', 'track_assets');
exception when duplicate_object then null; end $$;

do $$ begin
  create type account_type_t as enum
    ('cash', 'bank', 'ewallet', 'credit', 'investment', 'savings', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type transaction_type_t as enum
    ('income', 'expense', 'transfer', 'savings', 'investment', 'debt');
exception when duplicate_object then null; end $$;

do $$ begin
  create type category_kind_t as enum ('income', 'expense');
exception when duplicate_object then null; end $$;

do $$ begin
  create type asset_type_t as enum
    ('cash', 'bank', 'ewallet', 'gold', 'stocks', 'mutualfund',
     'crypto', 'property', 'vehicle', 'custom');
exception when duplicate_object then null; end $$;

do $$ begin
  create type liability_type_t as enum
    ('credit_card', 'personal_loan', 'paylater', 'mortgage', 'other');
exception when duplicate_object then null; end $$;

-- Helper: updated_at trigger -------------------------------------------------
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- profiles -------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null default '',
  currency text not null default 'IDR',
  monthly_income numeric(18,2) not null default 0,
  budget_cycle_day int not null default 1 check (budget_cycle_day between 1 and 28),
  primary_goal primary_goal_t not null default 'control_spending',
  plan plan_t not null default 'free',
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on profiles
  for each row execute function set_updated_at();

-- accounts -------------------------------------------------------------------
create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type account_type_t not null default 'bank',
  initial_balance numeric(18,2) not null default 0,
  currency text not null default 'IDR',
  icon text not null default 'Wallet',
  color text not null default '#10b981',
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists accounts_user_idx on accounts (user_id);
create trigger accounts_updated before update on accounts
  for each row execute function set_updated_at();

-- categories -----------------------------------------------------------------
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  kind category_kind_t not null,
  icon text not null default 'MoreHorizontal',
  color text not null default '#64748b',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists categories_user_idx on categories (user_id);

-- transactions ---------------------------------------------------------------
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type transaction_type_t not null,
  amount numeric(18,2) not null check (amount > 0),
  account_id uuid not null references accounts (id) on delete cascade,
  to_account_id uuid references accounts (id) on delete set null,
  category_id uuid references categories (id) on delete set null,
  occurred_on date not null default current_date,
  notes text,
  tags text[] not null default '{}',
  payment_method text,
  is_recurring boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (type <> 'transfer' or to_account_id is not null),
  check (to_account_id is null or to_account_id <> account_id)
);
create index if not exists transactions_user_idx on transactions (user_id);
create index if not exists transactions_account_idx on transactions (account_id);
create index if not exists transactions_date_idx on transactions (user_id, occurred_on desc);
create trigger transactions_updated before update on transactions
  for each row execute function set_updated_at();

-- budgets --------------------------------------------------------------------
create table if not exists budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references categories (id) on delete cascade,
  period_month date not null, -- first day of month
  limit_amount numeric(18,2) not null check (limit_amount >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, category_id, period_month)
);
create index if not exists budgets_user_idx on budgets (user_id);

-- assets ---------------------------------------------------------------------
create table if not exists assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type asset_type_t not null default 'custom',
  current_value numeric(18,2) not null default 0,
  purchase_value numeric(18,2),
  acquired_on date,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists assets_user_idx on assets (user_id);

-- liabilities ----------------------------------------------------------------
create table if not exists liabilities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type liability_type_t not null default 'other',
  balance numeric(18,2) not null default 0,
  monthly_payment numeric(18,2),
  created_at timestamptz not null default now()
);
create index if not exists liabilities_user_idx on liabilities (user_id);

-- goals ----------------------------------------------------------------------
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  target_amount numeric(18,2) not null check (target_amount > 0),
  current_amount numeric(18,2) not null default 0,
  deadline date,
  account_id uuid references accounts (id) on delete set null,
  color text not null default '#10b981',
  created_at timestamptz not null default now()
);
create index if not exists goals_user_idx on goals (user_id);

-- net worth snapshots --------------------------------------------------------
create table if not exists net_worth_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  captured_on date not null,
  total_assets numeric(18,2) not null default 0,
  total_liabilities numeric(18,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, captured_on)
);
create index if not exists snapshots_user_idx on net_worth_snapshots (user_id);

-- recurring rules ------------------------------------------------------------
create table if not exists recurring_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type transaction_type_t not null,
  amount numeric(18,2) not null check (amount > 0),
  account_id uuid not null references accounts (id) on delete cascade,
  category_id uuid references categories (id) on delete set null,
  frequency text not null default 'monthly', -- daily|weekly|monthly|yearly
  start_date date not null default current_date,
  end_date date,
  auto_create boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists recurring_user_idx on recurring_rules (user_id);
