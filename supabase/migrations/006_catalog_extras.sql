-- Migration to add extra scraped fields to catalog_entries
ALTER TABLE public.catalog_entries ADD COLUMN days_to_maturity int;
ALTER TABLE public.catalog_entries ADD COLUMN life_cycle text;
