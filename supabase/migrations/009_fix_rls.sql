CREATE POLICY "Authenticated users can update varieties"
  ON public.varieties FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert catalog_entries"
  ON public.catalog_entries FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update catalog_entries"
  ON public.catalog_entries FOR UPDATE USING (auth.role() = 'authenticated');
