-- Run this in Supabase SQL editor if you already applied the older schema.
-- Enables guest (no-account) friend challenges.

-- Challenges: allow guest hosts
alter table public.challenges
  alter column host_id drop not null;

alter table public.challenges
  add column if not exists host_guest_token text;

alter table public.challenges
  add column if not exists host_display_name text;

alter table public.challenges
  drop constraint if exists challenges_host_identity_check;

alter table public.challenges
  add constraint challenges_host_identity_check check (
    host_id is not null
    or (host_guest_token is not null and host_display_name is not null)
  );

-- Soften host FK so guest-created rows are fine
alter table public.challenges
  drop constraint if exists challenges_host_id_fkey;

alter table public.challenges
  add constraint challenges_host_id_fkey
  foreign key (host_id) references public.profiles (id) on delete set null;

-- Challenge runs: allow guests
alter table public.challenge_runs
  alter column user_id drop not null;

alter table public.challenge_runs
  add column if not exists guest_token text;

alter table public.challenge_runs
  add column if not exists display_name text;

update public.challenge_runs
set display_name = 'Player'
where display_name is null;

alter table public.challenge_runs
  alter column display_name set default 'Player';

alter table public.challenge_runs
  alter column display_name set not null;

alter table public.challenge_runs
  drop constraint if exists challenge_runs_challenge_id_user_id_key;

alter table public.challenge_runs
  drop constraint if exists challenge_runs_user_id_fkey;

alter table public.challenge_runs
  add constraint challenge_runs_user_id_fkey
  foreign key (user_id) references public.profiles (id) on delete set null;

alter table public.challenge_runs
  drop constraint if exists challenge_runs_identity_check;

alter table public.challenge_runs
  add constraint challenge_runs_identity_check check (
    user_id is not null or guest_token is not null
  );

create unique index if not exists challenge_runs_auth_unique
  on public.challenge_runs (challenge_id, user_id)
  where user_id is not null;

create unique index if not exists challenge_runs_guest_unique
  on public.challenge_runs (challenge_id, guest_token)
  where guest_token is not null;

-- RLS: replace auth-only create/submit with guest-friendly policies
drop policy if exists "Authenticated users can create challenges" on public.challenges;
drop policy if exists "Anyone can create challenges" on public.challenges;
drop policy if exists "Host can update own challenges" on public.challenges;
drop policy if exists "Participants can update challenge status" on public.challenges;
drop policy if exists "Anyone can update challenges" on public.challenges;
drop policy if exists "Authenticated users submit own run once" on public.challenge_runs;
drop policy if exists "Anyone can submit a challenge run" on public.challenge_runs;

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
