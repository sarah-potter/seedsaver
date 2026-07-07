-- Seedz schema: profiles, growers, varieties, catalog_entries, seed_packets, provenance_events, photos

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text not null,
  bio text,
  location text,
  usda_zone text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  constraint username_format check (username ~ '^[a-z0-9_-]{3,30}$')
);

-- Growers (companies, independent growers, exchanges)
create table public.growers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  type text not null check (type in ('company', 'grower', 'exchange')),
  website text,
  bio text,
  logo_url text,
  location text,
  created_at timestamptz default now() not null
);

-- Varieties
create table public.varieties (
  id uuid primary key default gen_random_uuid(),
  common_name text not null,
  variety_name text not null,
  botanical_name text,
  crop_type text,
  tags text[] default '{}' not null,
  created_at timestamptz default now() not null
);

-- Grower catalog entries with germination metadata
create table public.catalog_entries (
  id uuid primary key default gen_random_uuid(),
  grower_id uuid references public.growers on delete cascade not null,
  variety_id uuid references public.varieties on delete cascade not null,
  product_name text not null,
  sku text,
  year_listed int,
  germination_rate_pct numeric(5,2),
  germination_test_date date,
  germination_method text,
  germination_notes text,
  days_to_germination int,
  planting_depth text,
  spacing_notes text,
  created_at timestamptz default now() not null
);

-- User seed packets
create table public.seed_packets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  variety_id uuid references public.varieties on delete restrict not null,
  catalog_entry_id uuid references public.catalog_entries on delete set null,
  quantity numeric,
  unit text default 'seeds' not null check (unit in ('seeds', 'packet', 'g')),
  year_acquired int,
  storage_location text,
  storage_conditions text,
  viability_date date,
  usda_zone text,
  notes text,
  visibility text default 'private' not null check (visibility in ('private', 'profile_visible')),
  available_for_swap boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Provenance chain per packet
create table public.provenance_events (
  id uuid primary key default gen_random_uuid(),
  seed_packet_id uuid references public.seed_packets on delete cascade not null,
  event_order int not null,
  event_type text not null check (event_type in ('purchased', 'saved', 'traded', 'gifted')),
  source_name text,
  grower_id uuid references public.growers on delete set null,
  parent_packet_id uuid references public.seed_packets on delete set null,
  event_date date,
  notes text,
  created_at timestamptz default now() not null,
  unique (seed_packet_id, event_order)
);

-- Packet photos
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  seed_packet_id uuid references public.seed_packets on delete cascade not null,
  storage_path text not null,
  caption text,
  display_order int default 0 not null,
  created_at timestamptz default now() not null
);

-- Indexes
create index idx_profiles_username on public.profiles (username);
create index idx_growers_slug on public.growers (slug);
create index idx_catalog_entries_grower on public.catalog_entries (grower_id);
create index idx_seed_packets_user on public.seed_packets (user_id);
create index idx_seed_packets_visibility on public.seed_packets (visibility) where visibility = 'profile_visible';
create index idx_provenance_events_packet on public.provenance_events (seed_packet_id);
create index idx_photos_packet on public.photos (seed_packet_id);

-- Updated_at trigger for profiles
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger seed_packets_updated_at
  before update on public.seed_packets
  for each row execute function public.handle_updated_at();

-- Auto-create profile on signup (minimal; onboarding completes username)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'user_' || substr(replace(new.id::text, '-', ''), 1, 12),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.growers enable row level security;
alter table public.varieties enable row level security;
alter table public.catalog_entries enable row level security;
alter table public.seed_packets enable row level security;
alter table public.provenance_events enable row level security;
alter table public.photos enable row level security;

-- Profiles: public read, own write
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Growers & catalog: public read
create policy "Growers are viewable by everyone"
  on public.growers for select using (true);

create policy "Varieties are viewable by everyone"
  on public.varieties for select using (true);

create policy "Catalog entries are viewable by everyone"
  on public.catalog_entries for select using (true);

-- Authenticated users can create varieties (for manual packet entry)
create policy "Authenticated users can create varieties"
  on public.varieties for insert with check (auth.role() = 'authenticated');

-- Seed packets
create policy "Users can view own packets"
  on public.seed_packets for select using (auth.uid() = user_id);

create policy "Anyone can view profile_visible packets"
  on public.seed_packets for select using (visibility = 'profile_visible');

create policy "Users can insert own packets"
  on public.seed_packets for insert with check (auth.uid() = user_id);

create policy "Users can update own packets"
  on public.seed_packets for update using (auth.uid() = user_id);

create policy "Users can delete own packets"
  on public.seed_packets for delete using (auth.uid() = user_id);

-- Provenance events (via packet ownership)
create policy "Users can view provenance for own packets"
  on public.provenance_events for select using (
    exists (
      select 1 from public.seed_packets sp
      where sp.id = seed_packet_id and sp.user_id = auth.uid()
    )
  );

create policy "Anyone can view provenance for profile_visible packets"
  on public.provenance_events for select using (
    exists (
      select 1 from public.seed_packets sp
      where sp.id = seed_packet_id and sp.visibility = 'profile_visible'
    )
  );

create policy "Users can manage provenance for own packets"
  on public.provenance_events for all using (
    exists (
      select 1 from public.seed_packets sp
      where sp.id = seed_packet_id and sp.user_id = auth.uid()
    )
  );

-- Photos
create policy "Users can view photos for own packets"
  on public.photos for select using (
    exists (
      select 1 from public.seed_packets sp
      where sp.id = seed_packet_id and sp.user_id = auth.uid()
    )
  );

create policy "Anyone can view photos for profile_visible packets"
  on public.photos for select using (
    exists (
      select 1 from public.seed_packets sp
      where sp.id = seed_packet_id and sp.visibility = 'profile_visible'
    )
  );

create policy "Users can manage photos for own packets"
  on public.photos for all using (
    exists (
      select 1 from public.seed_packets sp
      where sp.id = seed_packet_id and sp.user_id = auth.uid()
    )
  );

-- Storage bucket for packet photos
insert into storage.buckets (id, name, public)
values ('packet-photos', 'packet-photos', true)
on conflict (id) do nothing;

create policy "Anyone can view packet photos"
  on storage.objects for select
  using (bucket_id = 'packet-photos');

create policy "Users can upload packet photos"
  on storage.objects for insert
  with check (
    bucket_id = 'packet-photos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update own packet photos"
  on storage.objects for update
  using (
    bucket_id = 'packet-photos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own packet photos"
  on storage.objects for delete
  using (
    bucket_id = 'packet-photos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
