-- Run this once in the Supabase SQL editor (Project → SQL Editor → New query).
-- Safe to re-run; uses IF NOT EXISTS.

create table if not exists user_profiles (
  user_id            uuid primary key references auth.users(id) on delete cascade,
  dob                date,
  gender             text check (gender in ('male','female','other')),
  prakriti           text check (prakriti in ('Vata','Pitta','Kapha')),
  preferred_language text default 'en',
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

create table if not exists profiles (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  name              text not null,
  dob               date,
  gender            text check (gender in ('male','female','other')),
  prakriti          text,
  is_generic        boolean default false,
  "is_UserProfile"  boolean default false,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);
create index if not exists profiles_user_idx on profiles(user_id);

create table if not exists conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  profile_id  uuid references profiles(id) on delete set null,
  title       text,
  language    text default 'en',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);
create index if not exists conversations_user_profile_idx on conversations(user_id, profile_id);

create table if not exists messages (
  id                 uuid primary key default gen_random_uuid(),
  conversation_id    uuid not null references conversations(id) on delete cascade,
  role               text not null check (role in ('user','assistant')),
  answer             text not null,
  sources            jsonb default '[]'::jsonb,
  dynamic_questions  jsonb default '[]'::jsonb,
  agent_state        jsonb,
  detected_language  text,
  needs_followup     boolean default false,
  title              text,
  created_at         timestamptz default now()
);
create index if not exists messages_conv_created_idx on messages(conversation_id, created_at);

create table if not exists query_states (
  session_id  uuid primary key references conversations(id) on delete cascade,
  query_state jsonb not null default '{}'::jsonb,
  updated_at  timestamptz default now()
);

-- Row-Level Security
alter table user_profiles enable row level security;
alter table profiles      enable row level security;
alter table conversations enable row level security;
alter table messages      enable row level security;

drop policy if exists "own user_profile"      on user_profiles;
drop policy if exists "own profiles"          on profiles;
drop policy if exists "own conversations"     on conversations;
drop policy if exists "own conversation msgs" on messages;

create policy "own user_profile"      on user_profiles for all using (auth.uid() = user_id);
create policy "own profiles"          on profiles      for all using (auth.uid() = user_id);
create policy "own conversations"     on conversations for all using (auth.uid() = user_id);
create policy "own conversation msgs" on messages      for all using (
  exists (select 1 from conversations c where c.id = messages.conversation_id and c.user_id = auth.uid())
);
