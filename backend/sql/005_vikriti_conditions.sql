-- Adds Vikriti (current imbalances) and Conditions (diagnosed conditions)
-- columns to both user_profiles (main user) and profiles (sub-profiles).
--
-- Stored as JSONB arrays of strings, e.g.
--   vikriti:    ["Digestive issues", "Stress, anxiety, overthinking"]
--   conditions: ["Diabetes", "High blood pressure"]
--
-- Defaults to [] so old rows stay valid.

alter table user_profiles
  add column if not exists vikriti    jsonb not null default '[]'::jsonb,
  add column if not exists conditions jsonb not null default '[]'::jsonb;

alter table profiles
  add column if not exists vikriti    jsonb not null default '[]'::jsonb,
  add column if not exists conditions jsonb not null default '[]'::jsonb;
