-- FLOOR IS LAVA: esegui tutto nel SQL Editor di Supabase
create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 name text not null default 'Giocatore', coins int not null default 0,
 owned text[] not null default '{}', look jsonb not null default '{}',
 games int not null default 0, wins int not null default 0, best_time int not null default 0,
 updated_at timestamptz not null default now());
create table public.rooms(
 code text primary key, host uuid not null references auth.users on delete cascade,
 status text not null default 'lobby' check (status in ('lobby','playing','closed')),
 created_at timestamptz not null default now());
create table public.matches(
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users on delete cascade, name text not null,
 room_code text, players int not null, rank int not null, survival int not null,
 created_at timestamptz not null default now());
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.matches enable row level security;
create policy "profili leggibili" on public.profiles for select using (true);
create policy "profilo proprio insert" on public.profiles for insert with check (auth.uid()=id);
create policy "profilo proprio update" on public.profiles for update using (auth.uid()=id);
create policy "stanze leggibili" on public.rooms for select using (true);
create policy "crea stanza" on public.rooms for insert with check (auth.uid()=host);
create policy "host aggiorna stanza" on public.rooms for update using (auth.uid()=host);
create policy "partite leggibili" on public.matches for select using (true);
create policy "salva propria partita" on public.matches for insert with check (auth.uid()=user_id);
create view public.leaderboard with (security_invoker=true) as
 select user_id, max(name) as name, max(survival) as best, count(*) filter (where rank=1) as wins, count(*) as games
 from public.matches group by user_id;
create index on public.matches(user_id);
-- Facoltativo: pulizia stanze vecchie
-- delete from public.rooms where created_at < now() - interval '1 day';
