-- Fix: "new row violates row-level security policy for table 'user_profiles'"
--
-- Two parts:
-- 1) Tightened RLS policies (explicit WITH CHECK for INSERT/UPDATE).
-- 2) A trigger on auth.users that auto-creates the user_profiles row on signup,
--    running as SECURITY DEFINER so it bypasses RLS. This makes the frontend's
--    client-side upsert redundant but no longer required.

-- ---------- 1. Replace blanket policies with per-command rules ----------

drop policy if exists "own user_profile"          on user_profiles;
drop policy if exists "own profiles"              on profiles;
drop policy if exists "own conversations"         on conversations;
drop policy if exists "own conversation msgs"     on messages;

-- user_profiles
create policy "user_profiles_select" on user_profiles
  for select using (auth.uid() = user_id);
create policy "user_profiles_insert" on user_profiles
  for insert with check (auth.uid() = user_id);
create policy "user_profiles_update" on user_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_profiles_delete" on user_profiles
  for delete using (auth.uid() = user_id);

-- profiles
create policy "profiles_select" on profiles
  for select using (auth.uid() = user_id);
create policy "profiles_insert" on profiles
  for insert with check (auth.uid() = user_id);
create policy "profiles_update" on profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles_delete" on profiles
  for delete using (auth.uid() = user_id);

-- conversations
create policy "conversations_select" on conversations
  for select using (auth.uid() = user_id);
create policy "conversations_insert" on conversations
  for insert with check (auth.uid() = user_id);
create policy "conversations_update" on conversations
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "conversations_delete" on conversations
  for delete using (auth.uid() = user_id);

-- messages (gated through the parent conversation)
create policy "messages_select" on messages
  for select using (exists (
    select 1 from conversations c
    where c.id = messages.conversation_id and c.user_id = auth.uid()
  ));
create policy "messages_insert" on messages
  for insert with check (exists (
    select 1 from conversations c
    where c.id = messages.conversation_id and c.user_id = auth.uid()
  ));
create policy "messages_delete" on messages
  for delete using (exists (
    select 1 from conversations c
    where c.id = messages.conversation_id and c.user_id = auth.uid()
  ));

-- ---------- 2. Auto-create user_profiles row when a new auth user signs up ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (user_id, dob, gender)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'dob', '')::date,
    nullif(new.raw_user_meta_data->>'gender', '')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
