-- Seed the user's known vendors as approved growers so they appear in source
-- autocomplete and can be searched/imported immediately. Baker Creek, Johnny's,
-- and Seed Savers Exchange are already seeded in 002_seed_data.sql.
insert into public.growers (id, name, slug, type, website, bio, location, status) values
  ('a0000000-0000-4000-8000-000000000004', 'Botanical Interests', 'botanical-interests', 'company', 'https://www.botanicalinterests.com', 'Gardening seed company offering a wide range of vegetable, herb, and flower seeds with information-packed packets.', 'Broomfield, CO', 'approved'),
  ('a0000000-0000-4000-8000-000000000005', 'Eden Brothers', 'eden-brothers', 'company', 'https://www.edenbrothers.com', 'One of the largest selections of flower bulbs, flower seeds, and vegetable seeds in the US.', 'Arden, NC', 'approved'),
  ('a0000000-0000-4000-8000-000000000006', 'Floret', 'floret', 'grower', 'https://shop.floretflowers.com', 'Family-run flower farm breeding and offering their own line of open-pollinated Floret Original cut-flower seeds.', 'Skagit Valley, WA', 'approved'),
  ('a0000000-0000-4000-8000-000000000007', 'Jig-Bee Flower Farm', 'jig-bee-flower-farm', 'grower', 'https://www.jig-bee.com', 'Specialty cut flower and herb seed grown and harvested in Corinth, Vermont. Open-pollinated and sustainably grown.', 'Corinth, VT', 'approved'),
  ('a0000000-0000-4000-8000-000000000008', 'Three Brothers Blooms', 'three-brothers-blooms', 'grower', 'https://threebrothersblooms.com', 'Small family flower farm on Camano Island specializing in specialty Italian pansy seeds.', 'Camano Island, WA', 'approved'),
  ('a0000000-0000-4000-8000-000000000009', 'New Earth Seeds', 'new-earth-seeds', 'company', 'https://newearthseeds.com', 'Online retailer of premium non-GMO, open-pollinated heirloom vegetable, herb, and flower seeds.', null, 'approved')
on conflict (slug) do nothing;
