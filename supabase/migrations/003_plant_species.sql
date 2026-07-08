-- Plant species reference catalog for autocomplete

create table public.plant_species (
  id uuid primary key default gen_random_uuid(),
  common_name text not null,
  botanical_name text not null unique,
  crop_type text not null check (crop_type in ('vegetable', 'herb', 'flower', 'fruit', 'grain', 'cover_crop')),
  aliases text[] default '{}' not null
);

create index idx_plant_species_common_name on public.plant_species (lower(common_name));
create index idx_plant_species_botanical_name on public.plant_species (lower(botanical_name));
create index idx_plant_species_aliases on public.plant_species using gin (aliases);

alter table public.plant_species enable row level security;

create policy "Plant species readable by authenticated users"
  on public.plant_species for select
  to authenticated
  using (true);

-- Seed data: common garden plants (~70 species)

insert into public.plant_species (common_name, botanical_name, crop_type, aliases) values
  -- Vegetables
  ('Tomato', 'Solanum lycopersicum', 'vegetable', array['love apple']),
  ('Pepper', 'Capsicum annuum', 'vegetable', array['bell pepper', 'sweet pepper', 'hot pepper', 'chili']),
  ('Eggplant', 'Solanum melongena', 'vegetable', array['aubergine']),
  ('Potato', 'Solanum tuberosum', 'vegetable', '{}'),
  ('Bean', 'Phaseolus vulgaris', 'vegetable', array['green bean', 'pole bean', 'bush bean', 'snap bean']),
  ('Pea', 'Pisum sativum', 'vegetable', array['garden pea', 'snap pea', 'snow pea']),
  ('Corn', 'Zea mays', 'vegetable', array['sweet corn', 'maize']),
  ('Cucumber', 'Cucumis sativus', 'vegetable', '{}'),
  ('Squash', 'Cucurbita pepo', 'vegetable', array['summer squash', 'zucchini']),
  ('Winter Squash', 'Cucurbita maxima', 'vegetable', array['pumpkin', 'hubbard squash']),
  ('Butternut Squash', 'Cucurbita moschata', 'vegetable', array['butternut']),
  ('Lettuce', 'Lactuca sativa', 'vegetable', array['leaf lettuce', 'head lettuce', 'romaine']),
  ('Spinach', 'Spinacia oleracea', 'vegetable', '{}'),
  ('Kale', 'Brassica oleracea var. sabellica', 'vegetable', '{}'),
  ('Cabbage', 'Brassica oleracea var. capitata', 'vegetable', '{}'),
  ('Broccoli', 'Brassica oleracea var. italica', 'vegetable', '{}'),
  ('Cauliflower', 'Brassica oleracea var. botrytis', 'vegetable', '{}'),
  ('Brussels Sprouts', 'Brassica oleracea var. gemmifera', 'vegetable', '{}'),
  ('Collard Greens', 'Brassica oleracea var. viridis', 'vegetable', array['collards']),
  ('Arugula', 'Eruca vesicaria', 'vegetable', array['rocket']),
  ('Swiss Chard', 'Beta vulgaris subsp. vulgaris', 'vegetable', array['chard']),
  ('Beet', 'Beta vulgaris', 'vegetable', array['beetroot']),
  ('Carrot', 'Daucus carota', 'vegetable', '{}'),
  ('Radish', 'Raphanus sativus', 'vegetable', '{}'),
  ('Turnip', 'Brassica rapa subsp. rapa', 'vegetable', '{}'),
  ('Rutabaga', 'Brassica napus subsp. napobrassica', 'vegetable', array['swede']),
  ('Onion', 'Allium cepa', 'vegetable', '{}'),
  ('Garlic', 'Allium sativum', 'vegetable', '{}'),
  ('Leek', 'Allium ampeloprasum', 'vegetable', '{}'),
  ('Shallot', 'Allium cepa var. aggregatum', 'vegetable', '{}'),
  ('Celery', 'Apium graveolens', 'vegetable', '{}'),
  ('Fennel', 'Foeniculum vulgare', 'vegetable', array['finocchio']),
  ('Asparagus', 'Asparagus officinalis', 'vegetable', '{}'),
  ('Artichoke', 'Cynara cardunculus', 'vegetable', '{}'),
  ('Okra', 'Abelmoschus esculentus', 'vegetable', '{}'),
  ('Sweet Potato', 'Ipomoea batatas', 'vegetable', array['yam']),
  ('Watermelon', 'Citrullus lanatus', 'fruit', '{}'),
  ('Cantaloupe', 'Cucumis melo', 'fruit', array['muskmelon']),
  ('Honeydew', 'Cucumis melo var. inodorus', 'fruit', '{}'),

  -- Herbs
  ('Basil', 'Ocimum basilicum', 'herb', array['sweet basil']),
  ('Cilantro', 'Coriandrum sativum', 'herb', array['coriander']),
  ('Parsley', 'Petroselinum crispum', 'herb', '{}'),
  ('Dill', 'Anethum graveolens', 'herb', '{}'),
  ('Mint', 'Mentha', 'herb', array['spearmint', 'peppermint']),
  ('Oregano', 'Origanum vulgare', 'herb', '{}'),
  ('Thyme', 'Thymus vulgaris', 'herb', '{}'),
  ('Rosemary', 'Salvia rosmarinus', 'herb', '{}'),
  ('Sage', 'Salvia officinalis', 'herb', '{}'),
  ('Chives', 'Allium schoenoprasum', 'herb', '{}'),
  ('Lavender', 'Lavandula angustifolia', 'herb', '{}'),
  ('Lemon Balm', 'Melissa officinalis', 'herb', '{}'),
  ('Tarragon', 'Artemisia dracunculus', 'herb', '{}'),
  ('Chamomile', 'Matricaria chamomilla', 'herb', array['German chamomile']),

  -- Flowers
  ('Sunflower', 'Helianthus annuus', 'flower', '{}'),
  ('Marigold', 'Tagetes', 'flower', array['French marigold', 'African marigold']),
  ('Zinnia', 'Zinnia elegans', 'flower', '{}'),
  ('Cosmos', 'Cosmos bipinnatus', 'flower', '{}'),
  ('Nasturtium', 'Tropaeolum majus', 'flower', '{}'),
  ('Calendula', 'Calendula officinalis', 'flower', array['pot marigold']),
  ('Poppy', 'Papaver somniferum', 'flower', array['breadseed poppy']),
  ('Sweet Pea', 'Lathyrus odoratus', 'flower', '{}'),
  ('Morning Glory', 'Ipomoea purpurea', 'flower', '{}'),
  ('Snapdragon', 'Antirrhinum majus', 'flower', '{}'),
  ('Bachelor Button', 'Centaurea cyanus', 'flower', array['cornflower']),
  ('Larkspur', 'Consolida ajacis', 'flower', '{}'),
  ('Aster', 'Symphyotrichum', 'flower', '{}'),
  ('Dahlia', 'Dahlia', 'flower', '{}'),

  -- Grains
  ('Wheat', 'Triticum aestivum', 'grain', array['common wheat']),
  ('Oats', 'Avena sativa', 'grain', '{}'),
  ('Barley', 'Hordeum vulgare', 'grain', '{}'),
  ('Rye', 'Secale cereale', 'grain', array['winter rye', 'cereal rye', 'rye cover crop']),
  ('Buckwheat', 'Fagopyrum esculentum', 'grain', array['buckwheat cover crop']),
  ('Amaranth', 'Amaranthus', 'grain', '{}'),
  ('Quinoa', 'Chenopodium quinoa', 'grain', '{}'),
  ('Millet', 'Panicum miliaceum', 'grain', '{}'),
  ('Rice', 'Oryza sativa', 'grain', '{}'),

  -- Cover crops
  ('Clover', 'Trifolium', 'cover_crop', array['red clover', 'white clover', 'crimson clover']),
  ('Vetch', 'Vicia sativa', 'cover_crop', array['hairy vetch', 'common vetch']),
  ('Alfalfa', 'Medicago sativa', 'cover_crop', array['lucerne']);
