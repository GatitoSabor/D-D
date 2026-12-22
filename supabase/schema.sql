-- Capa 6: ejecutar en el SQL Editor de un proyecto Supabase nuevo.
-- Activa Anonymous Sign-ins antes de probar este esquema.

create table public.table_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  name text not null check (char_length(name) between 1 and 80),
  host_id uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.table_members (
  room_id uuid not null references public.table_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  role text not null check (role in ('host', 'player')),
  primary key (room_id, user_id)
);

create table public.table_scenes (
  room_id uuid primary key references public.table_rooms(id) on delete cascade,
  grid_size integer not null check (grid_size between 40 and 200),
  show_grid boolean not null,
  updated_at timestamptz not null default now()
);

create table public.table_tokens (
  id text primary key check (char_length(id) between 1 and 80),
  room_id uuid not null references public.table_rooms(id) on delete cascade,
  owner_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  x double precision not null,
  y double precision not null,
  size double precision not null check (size > 0 and size <= 400),
  color integer not null check (color between 0 and 16777215),
  marked boolean not null default false
);

alter table public.table_rooms enable row level security;
alter table public.table_members enable row level security;
alter table public.table_scenes enable row level security;
alter table public.table_tokens enable row level security;

grant select on public.table_rooms, public.table_members, public.table_scenes, public.table_tokens to authenticated;
grant insert, update, delete on public.table_tokens to authenticated;
grant update on public.table_scenes to authenticated;

create function public.is_room_member(target_room_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.table_members
    where room_id = target_room_id and user_id = auth.uid()
  );
$$;

create function public.is_room_host(target_room_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.table_rooms
    where id = target_room_id and host_id = auth.uid()
  );
$$;

create policy "Members read rooms" on public.table_rooms for select to authenticated
  using ((select public.is_room_member(id)));
create policy "Members read members" on public.table_members for select to authenticated
  using ((select public.is_room_member(room_id)));
create policy "Members read scenes" on public.table_scenes for select to authenticated
  using ((select public.is_room_member(room_id)));
create policy "Host changes scene" on public.table_scenes for update to authenticated
  using ((select public.is_room_host(room_id)))
  with check ((select public.is_room_host(room_id)));
create policy "Members read tokens" on public.table_tokens for select to authenticated
  using ((select public.is_room_member(room_id)));
create policy "Host creates tokens" on public.table_tokens for insert to authenticated
  with check ((select public.is_room_host(room_id)));
create policy "Host or owner changes token" on public.table_tokens for update to authenticated
  using ((select public.is_room_host(room_id)) or owner_id = auth.uid())
  with check ((select public.is_room_host(room_id)) or owner_id = auth.uid());
create policy "Host removes tokens" on public.table_tokens for delete to authenticated
  using ((select public.is_room_host(room_id)));

create function public.create_table_room(
  p_code text,
  p_name text,
  p_display_name text,
  p_grid_size integer,
  p_show_grid boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare new_room_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  insert into public.table_rooms (code, name, host_id)
  values (upper(p_code), p_name, auth.uid()) returning id into new_room_id;
  insert into public.table_members (room_id, user_id, display_name, role)
  values (new_room_id, auth.uid(), p_display_name, 'host');
  insert into public.table_scenes (room_id, grid_size, show_grid)
  values (new_room_id, p_grid_size, p_show_grid);
  return new_room_id;
end;
$$;

create function public.join_table_room(p_code text, p_display_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare joined_room_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select id into joined_room_id from public.table_rooms where code = upper(p_code);
  if joined_room_id is null then raise exception 'Room not found'; end if;
  insert into public.table_members (room_id, user_id, display_name, role)
  values (joined_room_id, auth.uid(), p_display_name, 'player')
  on conflict (room_id, user_id) do update set display_name = excluded.display_name;
  return joined_room_id;
end;
$$;

revoke all on function public.create_table_room(text, text, text, integer, boolean) from public;
revoke all on function public.join_table_room(text, text) from public;
grant execute on function public.create_table_room(text, text, text, integer, boolean) to authenticated;
grant execute on function public.join_table_room(text, text) to authenticated;

alter publication supabase_realtime add table public.table_scenes, public.table_tokens;
