-- Blade Club — схема. Виконати в Supabase → SQL Editor.
create extension if not exists btree_gist;

create table masters (
  id text primary key, name text not null, dative text not null, role text not null,
  rating numeric(2,1) not null default 5.0, reviews int not null default 0, bio text not null default '',
  work int not null default 1, chat_id bigint, active boolean not null default true
);
create table services (
  id text primary key, title text not null, duration int not null check (duration > 0), price int not null check (price >= 0),
  tool text not null, descr text not null default '', sort int not null default 0, active boolean not null default true
);
-- графік: відсутній рядок для weekday = вихідний. weekday: 0 = неділя … 6 = субота. Час — київський.
create table schedules (
  master_id text references masters(id) on delete cascade, weekday smallint check (weekday between 0 and 6),
  open_time time not null, close_time time not null, primary key (master_id, weekday)
);
create table days_off (master_id text references masters(id) on delete cascade, day date, primary key (master_id, day));

create table bookings (
  id uuid primary key default gen_random_uuid(),
  master_id text not null references masters(id),
  service_ids text[] not null, starts_at timestamptz not null, ends_at timestamptz not null, total int not null,
  name text not null, phone text not null, email text not null, comment text,
  status text not null default 'new' check (status in ('new','confirmed','done','no_show','cancelled')),
  cancel_token uuid not null default gen_random_uuid(),
  reminded_24h boolean not null default false, reminded_2h boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- захист від подвійного бронювання: жодних перекриттів у одного майстра (скасовані не рахуються)
  constraint no_overlap exclude using gist (master_id with =, tstzrange(starts_at, ends_at) with &&) where (status <> 'cancelled')
);
create index on bookings (starts_at);
create unique index on bookings (cancel_token);

-- RLS: усе читається/пишеться лише service-role ключем із сервера. Публічно — тільки каталог.
alter table masters enable row level security;  alter table services enable row level security;
alter table schedules enable row level security; alter table days_off enable row level security; alter table bookings enable row level security;
create policy "public read masters" on masters for select using (active);
create policy "public read services" on services for select using (active);
