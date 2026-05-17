
-- Enums
create type public.app_plan as enum ('free', 'pro');
create type public.upload_status as enum ('pending', 'processing', 'completed', 'failed');
create type public.subscription_status as enum ('active', 'cancelled', 'past_due', 'paused');
create type public.transaction_status as enum ('created', 'paid', 'failed', 'refunded');

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  plan public.app_plan not null default 'free',
  credits_remaining integer not null default 0,
  daily_count integer not null default 0,
  daily_reset_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_plan_idx on public.profiles(plan);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

-- uploads
create table public.uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  original_url text not null,
  result_url text,
  status public.upload_status not null default 'pending',
  bytes bigint,
  width integer,
  height integer,
  error_message text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create index uploads_user_id_idx on public.uploads(user_id);
create index uploads_created_at_idx on public.uploads(created_at desc);
create index uploads_expires_at_idx on public.uploads(expires_at);

alter table public.uploads enable row level security;

create policy "Users can view own uploads"
  on public.uploads for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own uploads"
  on public.uploads for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete own uploads"
  on public.uploads for delete to authenticated
  using (auth.uid() = user_id);

-- subscriptions
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan public.app_plan not null,
  status public.subscription_status not null,
  razorpay_subscription_id text unique,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_user_id_idx on public.subscriptions(user_id);

alter table public.subscriptions enable row level security;

create policy "Users can view own subscriptions"
  on public.subscriptions for select to authenticated
  using (auth.uid() = user_id);

-- transactions
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount_paise integer not null,
  currency text not null default 'INR',
  razorpay_payment_id text unique,
  razorpay_order_id text,
  status public.transaction_status not null default 'created',
  credits_added integer not null default 0,
  description text,
  created_at timestamptz not null default now()
);

create index transactions_user_id_idx on public.transactions(user_id);
create index transactions_created_at_idx on public.transactions(created_at desc);

alter table public.transactions enable row level security;

create policy "Users can view own transactions"
  on public.transactions for select to authenticated
  using (auth.uid() = user_id);

-- credit packs (public catalog)
create table public.credit_packs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  credits integer not null,
  price_paise integer not null,
  currency text not null default 'INR',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.credit_packs enable row level security;

create policy "Anyone can view active credit packs"
  on public.credit_packs for select to anon, authenticated
  using (is_active = true);

insert into public.credit_packs (name, credits, price_paise, sort_order) values
  ('Starter Pack', 50, 19900, 1),
  ('Creator Pack', 200, 59900, 2),
  ('Studio Pack', 1000, 199900, 3);

-- webhook_events (server-only, RLS denies all)
create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  event_id text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now(),
  unique (source, event_id)
);

alter table public.webhook_events enable row level security;
-- no policies = no client access

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- handle_new_user trigger: create profile with free plan + 5 daily credits
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url, plan, credits_remaining)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url',
    'free',
    5
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
