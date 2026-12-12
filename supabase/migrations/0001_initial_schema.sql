-- Optional persistence layer. Apply only after creating a Supabase project.
create table if not exists public.matches (
  id text primary key,
  competition text not null,
  home_team text not null,
  away_team text not null,
  kickoff timestamptz not null,
  source text not null,
  fetched_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.predictions (
  id bigint generated always as identity primary key,
  match_id text not null references public.matches(id) on delete cascade,
  model_version text not null,
  home_win_btts numeric(7,6) not null check (home_win_btts between 0 and 1),
  away_win_btts numeric(7,6) not null check (away_win_btts between 0 and 1),
  draw_btts numeric(7,6) not null check (draw_btts between 0 and 1),
  recommendation text not null check (recommendation in ('1 + GG', '2 + GG', 'AUCUNE')),
  data_quality numeric(5,4) not null check (data_quality between 0 and 1),
  generated_at timestamptz not null default now()
);

create table if not exists public.results (
  match_id text primary key references public.matches(id) on delete cascade,
  home_goals integer not null check (home_goals >= 0),
  away_goals integer not null check (away_goals >= 0),
  confirmed_at timestamptz not null default now(),
  source text not null
);

-- No public write access. Add explicit RLS policies only when authentication/admin flows exist.
alter table public.matches enable row level security;
alter table public.predictions enable row level security;
alter table public.results enable row level security;
