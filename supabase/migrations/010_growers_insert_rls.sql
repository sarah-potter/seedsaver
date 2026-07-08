-- Allow authenticated users to add growers/vendors on the fly (e.g. when
-- importing a seed from a site we don't have yet). User-created growers land
-- as 'pending' so they can be reviewed before becoming globally curated.
-- Migrations and seed data run as the service role and bypass RLS, so seeded
-- vendors can still be inserted as 'approved'.
create policy "Authenticated users can suggest growers"
  on public.growers for insert
  with check (auth.role() = 'authenticated' and status = 'pending');
