create table if not exists users (
  id text primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  user_id text not null references users (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists sessions_user_id_idx on sessions (user_id);

create table if not exists favorites (
  user_id text not null references users (id) on delete cascade,
  asin text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, asin)
);

create table if not exists alert_signups (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists click_counts (
  asin text primary key,
  clicks integer not null default 0,
  updated_at timestamptz not null default now()
);
