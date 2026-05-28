-- Moneygement — Row Level Security policies + new-user bootstrap.
-- Run AFTER schema.sql.
-- Every table is locked to its owner: a user can only read/write rows where
-- user_id = auth.uid() (profiles uses id = auth.uid()).

-- Enable RLS -----------------------------------------------------------------
alter table profiles            enable row level security;
alter table accounts            enable row level security;
alter table categories          enable row level security;
alter table transactions        enable row level security;
alter table budgets             enable row level security;
alter table assets              enable row level security;
alter table liabilities         enable row level security;
alter table goals               enable row level security;
alter table net_worth_snapshots enable row level security;
alter table recurring_rules     enable row level security;

-- profiles (keyed by id) -----------------------------------------------------
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_insert_own" on profiles
  for insert with check (auth.uid() = id);

-- Generic owner policies for the rest (keyed by user_id) ---------------------
do $$
declare t text;
begin
  foreach t in array array[
    'accounts','categories','transactions','budgets','assets',
    'liabilities','goals','net_worth_snapshots','recurring_rules'
  ] loop
    execute format(
      'create policy %I on %I for select using (auth.uid() = user_id);',
      t || '_select_own', t);
    execute format(
      'create policy %I on %I for insert with check (auth.uid() = user_id);',
      t || '_insert_own', t);
    execute format(
      'create policy %I on %I for update using (auth.uid() = user_id) with check (auth.uid() = user_id);',
      t || '_update_own', t);
    execute format(
      'create policy %I on %I for delete using (auth.uid() = user_id);',
      t || '_delete_own', t);
  end loop;
end $$;

-- New-user bootstrap: create profile + seed default Indonesian categories ----
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;

  insert into public.categories (user_id, name, kind, icon, color, is_default) values
    (new.id, 'Gaji',              'income',  'Banknote',        '#10b981', true),
    (new.id, 'Freelance',         'income',  'Laptop',          '#06b6d4', true),
    (new.id, 'Bisnis',            'income',  'Briefcase',       '#8b5cf6', true),
    (new.id, 'Hadiah',            'income',  'Gift',            '#ec4899', true),
    (new.id, 'Hasil Investasi',   'income',  'TrendingUp',      '#22c55e', true),
    (new.id, 'Pemasukan Lain',    'income',  'Plus',            '#64748b', true),
    (new.id, 'Makan & Minum',     'expense', 'UtensilsCrossed', '#f97316', true),
    (new.id, 'Transportasi',      'expense', 'Car',             '#3b82f6', true),
    (new.id, 'Sewa / Kos',        'expense', 'Home',            '#a855f7', true),
    (new.id, 'Tagihan',           'expense', 'Zap',             '#eab308', true),
    (new.id, 'Belanja',           'expense', 'ShoppingBag',     '#ef4444', true),
    (new.id, 'Kesehatan',         'expense', 'HeartPulse',      '#14b8a6', true),
    (new.id, 'Hiburan',           'expense', 'Film',            '#d946ef', true),
    (new.id, 'Pendidikan',        'expense', 'GraduationCap',   '#0ea5e9', true),
    (new.id, 'Langganan',         'expense', 'Repeat',          '#f43f5e', true),
    (new.id, 'Liburan',           'expense', 'Plane',           '#06b6d4', true),
    (new.id, 'Keluarga',          'expense', 'Users',           '#84cc16', true),
    (new.id, 'Utang & Cicilan',   'expense', 'Receipt',         '#dc2626', true),
    (new.id, 'Pengeluaran Lain',  'expense', 'MoreHorizontal',  '#64748b', true);

  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
