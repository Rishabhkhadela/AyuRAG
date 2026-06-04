-- Extends the signup trigger so every new auth user also gets:
--   1. a `user_profiles` row (already handled by handle_new_user)
--   2. a `profiles` row with is_generic=true so "Continue with Generic" works
--
-- Also backfills these rows for any existing auth users that are missing them.

-- ---------- 1. Replace handle_new_user to seed BOTH rows ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dob    date;
  v_gender text;
  v_name   text;
begin
  v_dob    := nullif(new.raw_user_meta_data->>'dob', '')::date;
  v_gender := nullif(new.raw_user_meta_data->>'gender', '');
  v_name   := coalesce(
    nullif(new.raw_user_meta_data->>'name', ''),
    nullif(new.raw_user_meta_data->>'full_name', ''),
    split_part(new.email, '@', 1)
  );

  insert into public.user_profiles (user_id, dob, gender)
  values (new.id, v_dob, v_gender)
  on conflict (user_id) do nothing;

  -- A "generic" profile so users can chat without picking a sub-profile.
  insert into public.profiles (user_id, name, dob, gender, is_generic, "is_UserProfile")
  values (new.id, 'Generic', v_dob, v_gender, true, false)
  on conflict do nothing;

  return new;
end;
$$;

-- ---------- 2. Backfill rows for users created before the trigger existed ----------

insert into public.user_profiles (user_id)
select u.id
from auth.users u
left join public.user_profiles up on up.user_id = u.id
where up.user_id is null;

insert into public.profiles (user_id, name, is_generic, "is_UserProfile")
select u.id, 'Generic', true, false
from auth.users u
left join public.profiles p
  on p.user_id = u.id and p.is_generic = true
where p.id is null;
