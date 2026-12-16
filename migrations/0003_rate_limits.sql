create table if not exists rate_limits (
  bucket text primary key,
  hits integer not null,
  reset_at timestamptz not null
);
