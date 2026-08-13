-- Super Trivia schema — run in Supabase SQL editor
-- Enables profiles, async challenges (signed-in OR guest), runs, and solo scores.

create extension if not exists "pgcrypto";

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1),
      'Player'
    ),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Challenges (host may be signed-in user OR guest token)
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid references public.profiles (id) on delete set null,
  host_guest_token text,
  host_display_name text,
  universe text not null check (universe in ('marvel', 'dc')),
  config jsonb not null,
  question_ids text[] not null,
  status text not null default 'open' check (status in ('open', 'completed', 'expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  constraint challenges_host_identity_check check (
    host_id is not null or (host_guest_token is not null and host_display_name is not null)
  )
);

create index if not exists challenges_code_idx on public.challenges (code);
create index if not exists challenges_host_idx on public.challenges (host_id);

alter table public.challenges enable row level security;

create policy "Anyone can read challenges by code"
  on public.challenges for select
  to anon, authenticated
  using (true);

create policy "Anyone can create challenges"
  on public.challenges for insert
  to anon, authenticated
  with check (
    (auth.uid() is not null and auth.uid() = host_id)
    or (
      host_guest_token is not null
      and length(host_guest_token) >= 16
      and host_display_name is not null
      and length(trim(host_display_name)) > 0
    )
  );

create policy "Anyone can update challenges"
  on public.challenges for update
  to anon, authenticated
  using (true)
  with check (true);

-- Challenge runs (signed-in OR guest)
create table if not exists public.challenge_runs (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  guest_token text,
  display_name text not null default 'Player',
  score integer not null default 0,
  correct_count integer not null default 0,
  total_answered integer not null default 0,
  streak_best integer not null default 0,
  avg_response_ms integer not null default 0,
  answers jsonb not null default '[]'::jsonb,
  finished_at timestamptz not null default now(),
  constraint challenge_runs_identity_check check (
    user_id is not null or guest_token is not null
  )
);

create unique index if not exists challenge_runs_auth_unique
  on public.challenge_runs (challenge_id, user_id)
  where user_id is not null;

create unique index if not exists challenge_runs_guest_unique
  on public.challenge_runs (challenge_id, guest_token)
  where guest_token is not null;

create index if not exists challenge_runs_challenge_idx on public.challenge_runs (challenge_id);

alter table public.challenge_runs enable row level security;

create policy "Anyone can read challenge runs"
  on public.challenge_runs for select
  to anon, authenticated
  using (true);

create policy "Anyone can submit a challenge run"
  on public.challenge_runs for insert
  to anon, authenticated
  with check (
    (auth.uid() is not null and auth.uid() = user_id)
    or (
      guest_token is not null
      and length(guest_token) >= 16
      and display_name is not null
      and length(trim(display_name)) > 0
    )
  );

-- Solo scores (leaderboards — still account-only)
create table if not exists public.solo_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  universe text not null check (universe in ('marvel', 'dc')),
  score integer not null,
  accuracy numeric(5,2) not null default 0,
  correct_count integer not null default 0,
  total_answered integer not null default 0,
  streak_best integer not null default 0,
  config jsonb,
  created_at timestamptz not null default now()
);

create index if not exists solo_scores_universe_score_idx
  on public.solo_scores (universe, score desc);

alter table public.solo_scores enable row level security;

create policy "Authenticated users can read solo scores"
  on public.solo_scores for select
  to authenticated
  using (true);

create policy "Users insert own solo scores"
  on public.solo_scores for insert
  to authenticated
  with check (auth.uid() = user_id);
