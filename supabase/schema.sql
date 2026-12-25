create table public.guests (
  id uuid primary key,
  name text not null check (char_length(name) between 1 and 30),
  photo_path text not null check (photo_path = id::text || '.jpg'),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.guests enable row level security;
grant select, insert on public.guests to anon;

create policy "guest insert" on public.guests
  for insert to anon with check (hidden = false);
create policy "screen read" on public.guests
  for select to anon using (hidden = false);

-- для великого екрана: оновлення в реальному часі
alter publication supabase_realtime add table public.guests;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('selfies', 'selfies', true, 1048576, array['image/jpeg']);

create policy "guest upload" on storage.objects
  for insert to anon with check (bucket_id = 'selfies');
