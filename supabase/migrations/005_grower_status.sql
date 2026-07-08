-- Add status column to growers table

alter table public.growers 
  add column status text not null default 'approved' check (status in ('pending', 'approved', 'rejected'));

-- Set default for future inserts to 'pending'
alter table public.growers 
  alter column status set default 'pending';
