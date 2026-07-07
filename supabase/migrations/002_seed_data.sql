-- Demo seed data: growers, varieties, catalog entries

insert into public.growers (id, name, slug, type, website, bio, location) values
  ('a0000000-0000-4000-8000-000000000001', 'Baker Creek Heirloom Seeds', 'baker-creek', 'company', 'https://www.rareseeds.com', 'America''s top source for pure heirloom seeds. We offer over 1,200 varieties of rare and heirloom seeds.', 'Mansfield, MO'),
  ('a0000000-0000-4000-8000-000000000002', 'Johnny''s Selected Seeds', 'johnnys', 'company', 'https://www.johnnyseeds.com', 'Employee-owned seed company serving commercial growers and passionate home gardeners since 1973.', 'Winslow, ME'),
  ('a0000000-0000-4000-8000-000000000003', 'Seed Savers Exchange', 'seed-savers-exchange', 'exchange', 'https://www.seedsavers.org', 'A nonprofit dedicated to preserving and sharing heirloom seeds and their stories.', 'Decorah, IA');

insert into public.varieties (id, common_name, variety_name, botanical_name, crop_type, tags) values
  ('b0000000-0000-4000-8000-000000000001', 'Tomato', 'Cherokee Purple', 'Solanum lycopersicum', 'vegetable', array['heirloom', 'open-pollinated']),
  ('b0000000-0000-4000-8000-000000000002', 'Tomato', 'Brandywine', 'Solanum lycopersicum', 'vegetable', array['heirloom', 'open-pollinated']),
  ('b0000000-0000-4000-8000-000000000003', 'Sunflower', 'Mammoth Grey Stripe', 'Helianthus annuus', 'flower', array['heirloom', 'open-pollinated']),
  ('b0000000-0000-4000-8000-000000000004', 'Basil', 'Genovese', 'Ocimum basilicum', 'herb', array['heirloom', 'organic']),
  ('b0000000-0000-4000-8000-000000000005', 'Bean', 'Kentucky Wonder', 'Phaseolus vulgaris', 'vegetable', array['heirloom', 'open-pollinated']),
  ('b0000000-0000-4000-8000-000000000006', 'Pepper', 'Jimmy Nardello', 'Capsicum annuum', 'vegetable', array['heirloom', 'sweet']);

insert into public.catalog_entries (grower_id, variety_id, product_name, sku, year_listed, germination_rate_pct, germination_test_date, germination_method, germination_notes, days_to_germination, planting_depth) values
  ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'Cherokee Purple Tomato', 'TM854', 2025, 92.00, '2024-11-15', 'paper towel', 'Excellent vigor. Deep dusky rose color.', 7, '1/4 inch'),
  ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002', 'Brandywine Tomato', 'TM182', 2025, 88.00, '2024-10-20', 'sand', 'Classic Amish variety. Indeterminate.', 8, '1/4 inch'),
  ('a0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000003', 'Mammoth Grey Stripe Sunflower', 'FL231', 2025, 95.00, '2024-12-01', 'direct sow test', 'Giant heads up to 12 inches across.', 10, '1 inch'),
  ('a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000004', 'Genovese Basil', 'BAS670', 2025, 90.00, '2024-11-30', 'lab test', 'Aromatic Italian basil for pesto.', 5, '1/4 inch'),
  ('a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000005', 'Kentucky Wonder Pole Bean', 'BN140', 2025, 94.00, '2024-10-05', 'lab test', 'Old-time favorite pole bean.', 8, '1 inch'),
  ('a0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000006', 'Jimmy Nardello Sweet Pepper', 'PP558', 2025, 85.00, '2024-09-18', 'germination chamber', 'Thin-walled frying pepper from Italy.', 14, '1/4 inch');
