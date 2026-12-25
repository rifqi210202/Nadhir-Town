-- Garage game: first migration. Postgres 15+ (Supabase). 22 tables in schema "game".
--
-- Access: the browser never talks to these tables. Schema "game" is not exposed by the
-- Supabase API, RLS is on with no policies, and all reads and writes go through the
-- Next.js server, which checks ownership in the data layer.
--
-- Locking rule: every action that changes a player starts with
--   select * from game.players where id = $1 for update
-- so one player's actions run one at a time.

create extension if not exists btree_gist;
create schema game;

create function game.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

-- ---------------------------------------------------------------- catalog (staff-owned)

create table game.levels (
  level        smallint primary key check (level >= 1),   -- natural key, on purpose
  xp_required  bigint   not null unique check (xp_required >= 0),
  coins_reward integer  not null default 0 check (coins_reward >= 0),
  credit_reward integer not null default 0 check (credit_reward >= 0),
  worker_cap   smallint not null check (worker_cap >= 1),
  fuel_cap     smallint not null check (fuel_cap >= 0)
);

create table game.garage_expansions (
  id uuid primary key default gen_random_uuid(),
  step          smallint not null unique check (step >= 0),
  grid_size     smallint not null check (grid_size between 4 and 60),
  floors        smallint not null default 1 check (floors between 1 and 4),
  price_coins   integer  not null check (price_coins >= 0),
  min_level     smallint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table game.car_models (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,                                     -- real makes and models: licence needed before release
  class text not null check (class in ('street','classic','muscle','sport','exotic')),
  price_coins   integer check (price_coins > 0),
  price_credits integer check (price_credits > 0),
  min_level smallint not null default 1,
  base_performance integer not null check (base_performance > 0),
  width smallint not null default 2 check (width between 1 and 6),
  depth smallint not null default 4 check (depth between 1 and 6),
  on_sale boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sellable_has_price check (not on_sale or price_coins is not null or price_credits is not null)
);
create index on game.car_models (on_sale, class, min_level);

create table game.parts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  slot text not null check (slot in ('wheels','tires','body','engine','suspension','tint','lights')),
  price_coins   integer check (price_coins > 0),
  price_credits integer check (price_credits > 0),
  min_level smallint not null default 1,
  performance_delta integer not null default 0,
  on_sale boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sellable_has_price check (not on_sale or price_coins is not null or price_credits is not null),
  unique (id, slot)
);
create index on game.parts (slot, min_level);

create table game.garage_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('work_bay','storage','functional','floor','wall')),
  width smallint not null default 1 check (width between 1 and 10),
  depth smallint not null default 1 check (depth between 1 and 10),
  price_coins   integer check (price_coins > 0),
  price_credits integer check (price_credits > 0),
  min_level smallint not null default 1,
  on_sale boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sellable_has_price check (not on_sale or price_coins is not null or price_credits is not null)
);
create index on game.garage_items (category, min_level);

create table game.job_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  kind text not null check (kind in ('bay','delivery','road_trip')),
  cost_coins integer not null check (cost_coins >= 0),
  duration_s integer not null check (duration_s > 0),
  pay_coins  integer not null check (pay_coins >= 0),
  pay_xp     integer not null check (pay_xp >= 0),
  min_level smallint not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on game.job_types (kind, min_level) where active;

create table game.race_tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  rival_performance integer not null check (rival_performance > 0),
  fuel_cost smallint not null default 1 check (fuel_cost >= 0),
  win_coins integer not null check (win_coins >= 0),
  win_xp    integer not null check (win_xp >= 0),
  min_level smallint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table game.missions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  kind text not null check (kind in ('chain','daily')),
  position smallint not null,
  reward_coins   integer not null default 0 check (reward_coins >= 0),
  reward_credits integer not null default 0 check (reward_credits >= 0),
  reward_xp      integer not null default 0 check (reward_xp >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, position)
);

create table game.mission_steps (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references game.missions(id) on delete cascade,
  position smallint not null,
  event text not null check (event in ('job_started','job_collected','car_bought','car_painted',
    'item_placed','garage_expanded','race_run','race_won','neighbor_added')),
  target integer not null check (target > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mission_id, position)
);

-- ---------------------------------------------------------------- players

create table game.players (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  status text not null default 'active' check (status in ('active','suspended')),
  -- balances change only through game.post_ledger()
  coins   bigint not null default 0 constraint not_enough_coins   check (coins >= 0),
  credits bigint not null default 0 constraint not_enough_credits check (credits >= 0),
  xp      bigint not null default 0 check (xp >= 0),
  level   smallint not null default 1 references game.levels(level) on delete restrict,
  fuel smallint not null default 0 check (fuel >= 0),     -- value at fuel_updated_at; refill is computed
  fuel_updated_at timestamptz not null default now(),
  expansion_id uuid not null references game.garage_expansions(id) on delete restrict,
  tutorial_step smallint not null default 0,
  daily_streak integer not null default 0 check (daily_streak >= 0),
  last_daily_on date,                                     -- game day, UTC
  invite_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index players_username_key on game.players (lower(username));
create index players_username_search on game.players (lower(username) text_pattern_ops);
create index on game.players (level);
create index on game.players (expansion_id);

-- Every change to coins, credits or XP is one row here. The unique key makes a retry harmless.
create table game.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  currency text not null check (currency in ('coins','credits','xp')),
  delta bigint not null check (delta <> 0),
  reason text not null,        -- job_start, job_pay, car_buy, level_up, daily ...
  ref text not null,           -- job run id, request id, 'L7', '2026-12-25' ...
  created_at timestamptz not null default now(),
  constraint once_per_ref unique (player_id, currency, reason, ref)
);
create index on game.ledger_entries (player_id, created_at desc);

-- Returns true when applied, false when this exact entry was already posted.
-- Raises check_violation (not_enough_coins / not_enough_credits) on overspend.
create function game.post_ledger(p_player uuid, p_currency text, p_delta bigint, p_reason text, p_ref text)
returns boolean language plpgsql set search_path = '' as $$
begin
  perform 1 from game.players where id = p_player for update;
  if not found then raise exception 'player % not found', p_player; end if;
  insert into game.ledger_entries (player_id, currency, delta, reason, ref)
  values (p_player, p_currency, p_delta, p_reason, p_ref)
  on conflict on constraint once_per_ref do nothing;
  if not found then return false; end if;
  update game.players set
    coins   = coins   + case when p_currency = 'coins'   then p_delta else 0 end,
    credits = credits + case when p_currency = 'credits' then p_delta else 0 end,
    xp      = xp      + case when p_currency = 'xp'      then p_delta else 0 end
  where id = p_player;
  return true;
end $$;

-- ---------------------------------------------------------------- things a player owns
-- Selling sets sold_at. Rows stay, so job and race history keeps its references.
-- request_id comes from the browser, one per click, so a double click buys once.

create table game.player_cars (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  model_id uuid not null references game.car_models(id) on delete restrict,
  request_id uuid not null,
  paint text not null default '#c0c4c8' check (paint ~ '^#[0-9a-f]{6}$'),
  sold_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player_id, request_id),
  unique (id, player_id)
);
create index on game.player_cars (player_id) where sold_at is null;
create index on game.player_cars (model_id);

create table game.player_car_parts (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null,
  player_car_id uuid not null,
  part_id uuid not null,
  slot text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (player_car_id, player_id) references game.player_cars(id, player_id) on delete cascade,
  foreign key (part_id, slot) references game.parts(id, slot) on delete restrict,
  unique (player_car_id, slot)                            -- one part per slot; buying another replaces it
);
create index on game.player_car_parts (player_car_id, player_id);
create index on game.player_car_parts (part_id, slot);
create index on game.player_car_parts (player_id);

create table game.owned_items (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  item_id uuid not null references game.garage_items(id) on delete restrict,
  request_id uuid not null,
  sold_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player_id, request_id),
  unique (id, player_id)
);
create index on game.owned_items (player_id) where sold_at is null;
create index on game.owned_items (item_id);

-- Where a car or item stands. No row means it is in storage.
create table game.placements (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  player_car_id uuid unique,
  owned_item_id uuid unique,
  layer text not null default 'object' check (layer in ('floor','object','wall_left','wall_right')),
  floor smallint not null default 1 check (floor between 1 and 4),
  x smallint not null check (x >= 0),
  y smallint not null check (y >= 0),
  width smallint not null check (width > 0),              -- footprint after rotation
  depth smallint not null check (depth > 0),
  rotation smallint not null default 0 check (rotation in (0,90,180,270)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint one_thing check (num_nonnulls(player_car_id, owned_item_id) = 1),
  foreign key (player_car_id, player_id) references game.player_cars(id, player_id) on delete cascade,
  foreign key (owned_item_id, player_id) references game.owned_items(id, player_id) on delete cascade,
  constraint no_overlap exclude using gist (
    player_id with =, floor with =, layer with =,
    int4range(x, x + width) with &&, int4range(y, y + depth) with &&
  ) deferrable initially immediate                        -- deferred while saving a whole layout
);
create index on game.placements (player_id);
create index on game.placements (player_car_id, player_id);
create index on game.placements (owned_item_id, player_id);

-- ---------------------------------------------------------------- jobs

-- One row per filled worker slot. No neighbor means the player or a built-in helper,
-- so a player with no friends can still use every slot.
create table game.workers (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  slot smallint not null check (slot >= 1),
  neighbor_id uuid references game.players(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (neighbor_id <> player_id),
  unique (player_id, slot),
  unique (player_id, neighbor_id),
  unique (id, player_id)
);
create index on game.workers (neighbor_id);

create table game.job_runs (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  job_type_id uuid not null references game.job_types(id) on delete restrict,
  request_id uuid not null,
  bay_id uuid,
  player_car_id uuid,
  worker_id uuid,
  pay_coins integer not null check (pay_coins >= 0),      -- copied at start, so rebalancing is safe
  pay_xp    integer not null check (pay_xp >= 0),
  started_at timestamptz not null default now(),
  ends_at    timestamptz not null,
  expires_at timestamptz not null,
  status text not null default 'running' check (status in ('running','collected','spoiled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint one_place check (num_nonnulls(bay_id, player_car_id) = 1),
  constraint bay_needs_worker check (bay_id is null or worker_id is not null),
  constraint job_times check (ends_at >= started_at and expires_at > ends_at),
  foreign key (bay_id, player_id) references game.owned_items(id, player_id) on delete cascade,
  foreign key (player_car_id, player_id) references game.player_cars(id, player_id) on delete cascade,
  foreign key (worker_id, player_id) references game.workers(id, player_id) on delete cascade,
  unique (player_id, request_id)
);
create unique index one_job_per_bay    on game.job_runs (bay_id)        where status = 'running';
create unique index one_job_per_car    on game.job_runs (player_car_id) where status = 'running';
create unique index one_job_per_worker on game.job_runs (worker_id)     where status = 'running';
create index on game.job_runs (player_id, status, ends_at);
create index on game.job_runs (job_type_id);
create index on game.job_runs (bay_id, player_id);
create index on game.job_runs (player_car_id, player_id);
create index on game.job_runs (worker_id, player_id);

-- Each passenger collects their own share, so no action locks two players.
create table game.road_trip_passengers (
  id uuid primary key default gen_random_uuid(),
  job_run_id uuid not null references game.job_runs(id) on delete cascade,
  player_id uuid not null references game.players(id) on delete cascade,
  status text not null default 'invited' check (status in ('invited','joined','declined','collected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_run_id, player_id)
);
create index on game.road_trip_passengers (player_id, status);

-- ---------------------------------------------------------------- neighbors

create table game.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references game.players(id) on delete cascade,
  addressee_id uuid not null references game.players(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  blocked_by uuid references game.players(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (requester_id <> addressee_id),
  check ((status = 'blocked') = (blocked_by is not null)),
  check (blocked_by in (requester_id, addressee_id))
);
create unique index one_friendship_per_pair on game.friendships
  (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index on game.friendships (requester_id, status);
create index on game.friendships (addressee_id, status);
create index on game.friendships (blocked_by);

-- ---------------------------------------------------------------- races

create table game.races (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  type text not null check (type in ('practice','friendly','street')),
  player_car_id uuid not null,
  rival_id uuid references game.players(id) on delete set null,
  track_id uuid references game.race_tracks(id) on delete restrict,
  seed integer not null,                                  -- server-picked light delay and shift points
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '3 minutes',
  finished_at timestamptz,
  inputs jsonb,                                           -- launch and shift times from the browser
  score integer check (score >= 0),                       -- computed by the server
  perfect_shifts smallint not null default 0 check (perfect_shifts between 0 and 3),
  status text not null default 'issued' check (status in ('issued','won','lost','void')),
  game_day date not null default ((now() at time zone 'utc')::date),
  reward_slot smallint check (reward_slot between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((type = 'street') = (track_id is not null)),
  check (reward_slot is null or (type = 'friendly' and status = 'won')),
  check ((status in ('won','lost')) = (finished_at is not null)),
  foreign key (player_car_id, player_id) references game.player_cars(id, player_id) on delete cascade,
  constraint ten_rewards_a_day unique (player_id, rival_id, game_day, reward_slot)
);
create unique index one_open_race on game.races (player_id) where status = 'issued';
create index on game.races (player_car_id, player_id);
create index on game.races (rival_id);
create index on game.races (track_id);
create index weekly_board on game.races (game_day, player_id) include (score, perfect_shifts)
  where type = 'street' and status in ('won','lost');

-- ---------------------------------------------------------------- mission progress

create table game.player_missions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references game.players(id) on delete cascade,
  mission_id uuid not null references game.missions(id) on delete cascade,
  game_day date,                                          -- set for daily missions only
  status text not null default 'active' check (status in ('active','complete','claimed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique nulls not distinct (player_id, mission_id, game_day)
);
create index on game.player_missions (player_id, status);
create index on game.player_missions (mission_id);

create table game.player_mission_steps (
  id uuid primary key default gen_random_uuid(),
  player_mission_id uuid not null references game.player_missions(id) on delete cascade,
  step_id uuid not null references game.mission_steps(id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player_mission_id, step_id)
);
create index on game.player_mission_steps (step_id);

-- ---------------------------------------------------------------- triggers and access

do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'game' loop
    execute format('alter table game.%I enable row level security', t.tablename);
    if exists (select 1 from information_schema.columns where table_schema = 'game'
               and table_name = t.tablename and column_name = 'updated_at') then
      execute format('create trigger touch before update on game.%I
                      for each row execute function game.touch_updated_at()', t.tablename);
    end if;
  end loop;
end $$;

revoke all on schema game from public;
revoke all on all tables in schema game from public;
revoke all on all functions in schema game from public;
