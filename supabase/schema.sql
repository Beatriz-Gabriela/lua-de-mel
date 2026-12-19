-- LUA shared data schema
-- Run this script in Supabase SQL Editor.
-- The browser must never access these tables directly. Only the Edge Function
-- using the service-role key can read/write them.

create table if not exists public.lua_shared_state (
  id text primary key check (id = 'shared'),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.lua_shared_state enable row level security;
revoke all on table public.lua_shared_state from anon, authenticated;
grant all on table public.lua_shared_state to service_role;

create or replace function public.save_lua_state(
  p_payload jsonb,
  p_expected_updated_at timestamptz
)
returns table(saved boolean, updated_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_timestamp_value timestamptz;
  next_timestamp_value timestamptz;
begin
  select s.updated_at
    into current_timestamp_value
    from public.lua_shared_state s
    where s.id = 'shared'
    for update;

  if not found then
    if p_expected_updated_at is not null then
      return query select false, null::timestamptz;
      return;
    end if;

    next_timestamp_value := clock_timestamp();
    insert into public.lua_shared_state (id, payload, updated_at)
    values ('shared', coalesce(p_payload, '{}'::jsonb), next_timestamp_value);

    return query select true, next_timestamp_value;
    return;
  end if;

  if current_timestamp_value is distinct from p_expected_updated_at then
    return query select false, current_timestamp_value;
    return;
  end if;

  next_timestamp_value := clock_timestamp();
  update public.lua_shared_state
     set payload = coalesce(p_payload, '{}'::jsonb),
         updated_at = next_timestamp_value
   where id = 'shared';

  return query select true, next_timestamp_value;
end;
$$;

revoke all on function public.save_lua_state(jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.save_lua_state(jsonb, timestamptz) to service_role;

-- Private bucket for reservation documents and receipts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lua-attachments',
  'lua-attachments',
  false,
  10485760,
  array[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = 10485760;
