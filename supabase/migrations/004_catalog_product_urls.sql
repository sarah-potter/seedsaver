-- Catalog product URLs and images for grower product import

alter table public.catalog_entries
  add column product_url text unique,
  add column image_url text;

create index idx_catalog_entries_product_url on public.catalog_entries (product_url)
  where product_url is not null;

-- Johnny's Ellagance Purple Lavender
insert into public.varieties (id, common_name, variety_name, botanical_name, crop_type, tags)
values (
  'b0000000-0000-4000-8000-000000000007',
  'Lavender',
  'Ellagance Purple',
  'Lavandula angustifolia',
  'herb',
  array['organic']
)
on conflict (id) do nothing;

insert into public.catalog_entries (
  grower_id,
  variety_id,
  product_name,
  sku,
  year_listed,
  germination_rate_pct,
  germination_test_date,
  germination_method,
  germination_notes,
  days_to_germination,
  planting_depth,
  product_url,
  image_url
) values (
  'a0000000-0000-4000-8000-000000000002',
  'b0000000-0000-4000-8000-000000000007',
  'Ellagance Purple Lavender',
  '2582G',
  2025,
  85.00,
  '2024-10-15',
  'lab test',
  'Compact, early-flowering lavender with deep purple blooms. Perennial in zones 5-8.',
  14,
  'surface sow, light required',
  'https://www.johnnyseeds.com/herbs/lavender/ellagance-purple-lavender-seed-72.html',
  'https://www.johnnyseeds.com/dw/image/v2/BJGJ_PRD/on/demandware.static/-/Sites-jss-master/default/dw8c4e8f2e/images/products/herbs/02582_01_ellagancepurple.jpg'
)
on conflict (product_url) do nothing;
