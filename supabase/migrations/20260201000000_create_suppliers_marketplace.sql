-- Marketplace: suppliers + supplier_listings tables with seed catalogue.
-- Public read (Jiji-style discovery), authenticated insert/update for owners/admins.

CREATE TABLE IF NOT EXISTS public.suppliers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  county VARCHAR(100) NOT NULL,
  town VARCHAR(100) NOT NULL DEFAULT '',
  phone VARCHAR(50) NOT NULL DEFAULT '',
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.0 CHECK (rating >= 0 AND rating <= 5),
  reviews_count INTEGER NOT NULL DEFAULT 0,
  verified BOOLEAN NOT NULL DEFAULT false,
  delivery_countrywide BOOLEAN NOT NULL DEFAULT false,
  delivery_counties TEXT[] NOT NULL DEFAULT '{}',
  years_active INTEGER NOT NULL DEFAULT 1,
  response_time_hrs INTEGER NOT NULL DEFAULT 24,
  description TEXT NOT NULL DEFAULT '',
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.supplier_listings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  supplier_id UUID NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  material_name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  unit VARCHAR(50) NOT NULL DEFAULT 'pc',
  price DECIMAL(12,2) NOT NULL DEFAULT 0,
  min_order INTEGER NOT NULL DEFAULT 1,
  stock INTEGER NOT NULL DEFAULT 0,
  negotiable BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_suppliers_county ON public.suppliers(county);
CREATE INDEX IF NOT EXISTS idx_suppliers_category ON public.suppliers(category);
CREATE INDEX IF NOT EXISTS idx_suppliers_verified ON public.suppliers(verified);
CREATE INDEX IF NOT EXISTS idx_suppliers_rating ON public.suppliers(rating DESC);
CREATE INDEX IF NOT EXISTS idx_listings_supplier ON public.supplier_listings(supplier_id);
CREATE INDEX IF NOT EXISTS idx_listings_category ON public.supplier_listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_material ON public.supplier_listings(material_name);
CREATE INDEX IF NOT EXISTS idx_listings_price ON public.supplier_listings(price);

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view suppliers" ON public.suppliers;
CREATE POLICY "Anyone can view suppliers"
  ON public.suppliers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can add suppliers" ON public.suppliers;
CREATE POLICY "Authenticated users can add suppliers"
  ON public.suppliers FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Owners can update own supplier" ON public.suppliers;
CREATE POLICY "Owners can update own supplier"
  ON public.suppliers FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Anyone can view listings" ON public.supplier_listings;
CREATE POLICY "Anyone can view listings"
  ON public.supplier_listings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can add listings" ON public.supplier_listings;
CREATE POLICY "Authenticated users can add listings"
  ON public.supplier_listings FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Owners can manage own listings" ON public.supplier_listings;
CREATE POLICY "Owners can manage own listings"
  ON public.supplier_listings FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.suppliers s WHERE s.id = supplier_id AND s.owner_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.suppliers s WHERE s.id = supplier_id AND s.owner_id = auth.uid())
  );

-- ---- Seed suppliers ----
INSERT INTO public.suppliers (slug, name, category, county, town, phone, rating, reviews_count, verified, delivery_countrywide, delivery_counties, years_active, response_time_hrs, description)
VALUES
  ('nairobi-cement-depot', 'Nairobi Cement Depot', 'Cement & Concrete', 'Nairobi', 'Industrial Area', '+254722100100', 4.8, 412, true, true, ARRAY['Nairobi','Kiambu','Kajiado','Machakos','Nakuru'], 12, 2, 'Authorised dealer for Bamburi, Mombasa Cement & Savannah. Bulk discounts from 100 bags.'),
  ('coastal-cement-mombasa', 'Coastal Cement & Hardware', 'Cement & Concrete', 'Mombasa', 'Miritini', '+254733200200', 4.5, 187, true, false, ARRAY['Mombasa','Kwale','Kilifi','Taita-Taveta'], 8, 4, 'Coast region cement specialist with same-day delivery in Mombasa.'),
  ('rift-steel-eldoret', 'Rift Valley Steel Ltd', 'Steel & Rebar', 'Uasin Gishu', 'Eldoret', '+254720300300', 4.7, 256, true, true, ARRAY['Uasin Gishu','Trans Nzoia','Nandi','Nakuru','Kakamega','Bungoma'], 10, 3, 'TMT rebars Y8-Y32, BRC mesh & binding wire. Free cutting for orders above 2 tonnes.'),
  ('athiriver-steel', 'Athi River Steel Mart', 'Steel & Rebar', 'Machakos', 'Athi River', '+254715400400', 4.4, 143, true, true, ARRAY['Machakos','Nairobi','Kajiado','Makueni','Kitui'], 7, 5, 'Factory-price steel direct from Athi River mills. Contractor accounts available.'),
  ('kisumu-blocks', 'Lake Basin Blocks', 'Blocks & Bricks', 'Kisumu', 'Kajulu', '+254724500500', 4.6, 198, true, false, ARRAY['Kisumu','Siaya','Homa Bay','Migori','Vihiga'], 9, 3, 'Machine-cut blocks 6" & 9", walling stones and facing blocks. 10k+ units in stock.'),
  ('kiambu-stone-yard', 'Kiambu Stone Yard', 'Blocks & Bricks', 'Kiambu', 'Ruiru', '+254722600600', 4.3, 121, false, false, ARRAY['Kiambu','Nairobi','Murang''a','Nyeri'], 5, 6, 'Quarry-direct Ndarugo building stones and hardcore. Lorry-load pricing.'),
  ('nakuru-timber', 'Nakuru Timber & Plywood', 'Timber & Plywood', 'Nakuru', 'Bondeni', '+254733700700', 4.7, 234, true, true, ARRAY['Nakuru','Kericho','Bomet','Laikipia','Nairobi','Baringo'], 14, 2, 'Cypress, pine & hardwood. Treated poles, marine boards and MDF in all thicknesses.'),
  ('kakamega-timber', 'Kakamega Forest Timber', 'Timber & Plywood', 'Kakamega', 'Mumias Rd', '+254720800800', 4.2, 89, false, false, ARRAY['Kakamega','Vihiga','Bungoma','Busia','Nandi'], 6, 8, 'Affordable hardwood and roofing timber. Custom cutting to size.'),
  ('mabati-distributors-nbi', 'Mabati Distributors KE', 'Roofing', 'Nairobi', 'Syokimau', '+254711900900', 4.9, 521, true, true, ARRAY[]::TEXT[], 15, 1, 'Mabati, MRM & Safal roofing sheets, gutters and accessories. Free delivery countrywide on 50+ sheets.'),
  ('kisii-roofing-centre', 'Kisii Roofing Centre', 'Roofing', 'Kisii', 'Daraja Mbili', '+254726101101', 4.4, 112, true, false, ARRAY['Kisii','Nyamira','Migori','Homa Bay','Narok'], 7, 4, 'Versatile, tile-profile & corrugated sheets with fundi referral network.'),
  ('electricals-thika', 'Thika Electricals Hub', 'Electrical', 'Kiambu', 'Thika', '+254733111202', 4.6, 176, true, true, ARRAY['Kiambu','Nairobi','Murang''a','Kirinyaga','Embu','Machakos'], 9, 3, 'Cables (East African Cables), consumer units, LED lighting & solar kits.'),
  ('mombasa-electricals', 'Mombasa Electricals', 'Electrical', 'Mombasa', 'Digo Rd', '+254720121213', 4.3, 98, false, false, ARRAY['Mombasa','Kwale','Kilifi'], 5, 6, 'Wiring accessories, fittings and marine-grade outdoor lighting.'),
  ('plumbworld-nakuru', 'PlumbWorld Nakuru', 'Plumbing', 'Nakuru', 'Kenyatta Ave', '+254715131314', 4.5, 134, true, true, ARRAY['Nakuru','Laikipia','Nyandarua','Kericho','Baringo'], 8, 4, 'PPR, HDPE & PVC pipes, tanks (Kentank, Rototank), pumps and sanitary ware.'),
  ('nairobi-plumbing-masters', 'Plumbing Masters KE', 'Plumbing', 'Nairobi', 'Kamukunji', '+254722141415', 4.7, 289, true, true, ARRAY[]::TEXT[], 11, 2, 'Kamukunji''s largest plumbing wholesaler. Trade prices for fundis & contractors.'),
  ('crown-paints-dealer-kisumu', 'Lakeside Paints Dealer', 'Paint & Finishes', 'Kisumu', 'Oginga Odinga St', '+254733151516', 4.4, 87, false, false, ARRAY['Kisumu','Siaya','Busia','Vihiga'], 6, 5, 'Crown, Basco & Duracoat paints with free colour mixing and spray hire.'),
  ('nbi-paints-palace', 'Paints Palace Nairobi', 'Paint & Finishes', 'Nairobi', 'River Rd', '+254720161617', 4.6, 203, true, true, ARRAY['Nairobi','Kiambu','Kajiado'], 10, 3, 'All major paint brands, gypsum boards, fillers and waterproofing.'),
  ('ceramica-mombasa', 'Ceramica Tiles Mombasa', 'Floor & Wall Tiles', 'Mombasa', 'Nyali', '+254715171718', 4.8, 167, true, true, ARRAY['Mombasa','Kwale','Kilifi','Nairobi'], 9, 2, 'Imported & local tiles, granite, sanitary ware and adhesives. Showroom in Nyali.'),
  ('eldoret-tiles-ceramics', 'Eldoret Tiles & Ceramics', 'Floor & Wall Tiles', 'Uasin Gishu', 'Uganda Rd', '+254724181819', 4.2, 76, false, false, ARRAY['Uasin Gishu','Trans Nzoia','Nandi','Elgeyo-Marakwet'], 4, 7, 'Budget tiles from 1,100/m2. Free tile quantity estimation.'),
  ('doorcraft-kiambu', 'DoorCraft Kiambu', 'Doors & Windows', 'Kiambu', 'Limuru Rd', '+254733191920', 4.5, 145, true, true, ARRAY['Kiambu','Nairobi','Nyeri','Murang''a'], 8, 4, 'Mahogany, mvule & flush doors, aluminium windows and steel gates. Made to measure.'),
  ('hardware-city-meru', 'Hardware City Meru', 'Hardware & Tools', 'Meru', 'Moi Ave', '+254720202121', 4.3, 92, false, false, ARRAY['Meru','Tharaka-Nithi','Isiolo','Laikipia'], 6, 6, 'General hardware, power tools (Bosch, Total) and fasteners. Tool hire available.'),
  ('jua-kali-tools-nairobi', 'Jua Kali Tools Nairobi', 'Hardware & Tools', 'Nairobi', 'Ngara', '+254715212222', 4.6, 218, true, true, ARRAY[]::TEXT[], 12, 2, 'Power & hand tools wholesale. Same-day dispatch for orders before 2pm.'),
  ('quarry-sand-machakos', 'Machakos Quarry & Sand', 'Sand & Aggregates', 'Machakos', 'Katani', '+254724222323', 4.4, 156, true, false, ARRAY['Machakos','Nairobi','Kajiado','Makueni'], 9, 3, 'River sand, ballast 20mm/40mm, quarry dust & hardcore. 7 & 14-tonne lorries.'),
  ('victoria-sand-kisumu', 'Victoria Sand Suppliers', 'Sand & Aggregates', 'Kisumu', 'Kibos', '+254733232424', 4.1, 64, false, false, ARRAY['Kisumu','Siaya','Homa Bay'], 4, 8, 'Lake sand, building stones and murram for lake-region sites.'),
  ('gypsum-ceilings-nbi', 'Gypsum & Ceilings Express', 'Paint & Finishes', 'Nairobi', 'Donholm', '+254720242525', 4.7, 189, true, true, ARRAY['Nairobi','Kiambu','Machakos','Kajiado','Nakuru'], 7, 2, 'Gypsum boards, ceiling profiles, cornices and installation fundis on standby.')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name, category = EXCLUDED.category, county = EXCLUDED.county,
  town = EXCLUDED.town, phone = EXCLUDED.phone, rating = EXCLUDED.rating,
  reviews_count = EXCLUDED.reviews_count, verified = EXCLUDED.verified,
  delivery_countrywide = EXCLUDED.delivery_countrywide,
  delivery_counties = EXCLUDED.delivery_counties,
  years_active = EXCLUDED.years_active, response_time_hrs = EXCLUDED.response_time_hrs,
  description = EXCLUDED.description, updated_at = CURRENT_TIMESTAMP;

-- ---- Seed listings ----
INSERT INTO public.supplier_listings (supplier_id, material_name, category, unit, price, min_order, stock, negotiable)
SELECT s.id, l.material_name, l.category, l.unit, l.price, l.min_order, l.stock, l.negotiable
FROM public.suppliers s
JOIN (VALUES
  ('nairobi-cement-depot', 'Bamburi Cement 50kg', 'Cement & Concrete', 'bag', 720, 10, 5000, true),
  ('nairobi-cement-depot', 'Mombasa Cement 50kg', 'Cement & Concrete', 'bag', 690, 10, 8000, true),
  ('nairobi-cement-depot', 'Ready-mix Concrete C25', 'Cement & Concrete', 'm³', 14500, 4, 200, true),
  ('coastal-cement-mombasa', 'Bamburi Cement 50kg', 'Cement & Concrete', 'bag', 700, 20, 6000, true),
  ('coastal-cement-mombasa', 'Mombasa Cement 50kg', 'Cement & Concrete', 'bag', 660, 20, 10000, false),
  ('rift-steel-eldoret', 'Rebar Y12 (12m)', 'Steel & Rebar', 'bar', 1150, 10, 3000, true),
  ('rift-steel-eldoret', 'Rebar Y16 (12m)', 'Steel & Rebar', 'bar', 1980, 10, 2000, true),
  ('rift-steel-eldoret', 'BRC Mesh A142', 'Steel & Rebar', 'sheet', 1450, 5, 800, false),
  ('athiriver-steel', 'Rebar Y12 (12m)', 'Steel & Rebar', 'bar', 1090, 20, 5000, true),
  ('athiriver-steel', 'Binding Wire 25kg', 'Steel & Rebar', 'roll', 3800, 2, 400, false),
  ('kisumu-blocks', 'Machine-cut Block 9 inch', 'Blocks & Bricks', 'pc', 85, 500, 40000, true),
  ('kisumu-blocks', 'Machine-cut Block 6 inch', 'Blocks & Bricks', 'pc', 65, 500, 50000, true),
  ('kiambu-stone-yard', 'Ndarugo Dressed Stone 9x9', 'Blocks & Bricks', 'ft', 55, 1000, 100000, true),
  ('kiambu-stone-yard', 'Hardcore (lorry 7T)', 'Blocks & Bricks', 'trip', 14000, 1, 50, true),
  ('nakuru-timber', 'Cypress 2x2 (12ft)', 'Timber & Plywood', 'pc', 450, 20, 4000, true),
  ('nakuru-timber', 'Marine Board 3/4 inch', 'Timber & Plywood', 'sheet', 4200, 5, 600, false),
  ('nakuru-timber', 'MDF Board 16mm', 'Timber & Plywood', 'sheet', 3800, 5, 500, false),
  ('kakamega-timber', 'Hardwood 2x3 (12ft)', 'Timber & Plywood', 'pc', 520, 10, 1500, true),
  ('mabati-distributors-nbi', 'Versatile Mabati 30G (per m)', 'Roofing', 'm', 1050, 20, 20000, true),
  ('mabati-distributors-nbi', 'Corrugated Sheet 30G 3m', 'Roofing', 'pc', 2400, 10, 5000, true),
  ('mabati-distributors-nbi', 'Roofing Nails 2.5kg', 'Roofing', 'pkt', 850, 2, 1000, false),
  ('kisii-roofing-centre', 'Versatile Mabati 30G (per m)', 'Roofing', 'm', 1100, 10, 6000, true),
  ('electricals-thika', 'Twin+E 2.5mm² (100m roll)', 'Electrical', 'roll', 12500, 1, 200, false),
  ('electricals-thika', 'Consumer Unit 8-way', 'Electrical', 'pc', 6800, 1, 120, true),
  ('electricals-thika', 'LED Panel 12W', 'Electrical', 'pc', 950, 1, 800, false),
  ('mombasa-electricals', 'Twin+E 2.5mm² (100m roll)', 'Electrical', 'roll', 13200, 1, 90, true),
  ('plumbworld-nakuru', 'PPR Pipe 25mm (4m)', 'Plumbing', 'pc', 780, 5, 1000, false),
  ('plumbworld-nakuru', 'Rototank 1000L', 'Plumbing', 'pc', 14500, 1, 60, true),
  ('nairobi-plumbing-masters', 'PPR Pipe 25mm (4m)', 'Plumbing', 'pc', 720, 5, 2000, true),
  ('nairobi-plumbing-masters', 'Close-coupled Toilet Set', 'Plumbing', 'set', 18500, 1, 80, true),
  ('crown-paints-dealer-kisumu', 'Vinyl Emulsion 20L', 'Paint & Finishes', 'drum', 6800, 1, 150, false),
  ('nbi-paints-palace', 'Vinyl Emulsion 20L', 'Paint & Finishes', 'drum', 6500, 1, 300, true),
  ('nbi-paints-palace', 'Gypsum Board 12mm', 'Paint & Finishes', 'sheet', 1350, 10, 1200, true),
  ('ceramica-mombasa', 'Floor Tile 60x60 (per m²)', 'Floor & Wall Tiles', 'm²', 2400, 10, 3000, true),
  ('ceramica-mombasa', 'Wall Tile 30x60 (per m²)', 'Floor & Wall Tiles', 'm²', 2100, 10, 2500, true),
  ('eldoret-tiles-ceramics', 'Floor Tile 60x60 (per m²)', 'Floor & Wall Tiles', 'm²', 1950, 20, 1800, true),
  ('doorcraft-kiambu', 'Mahogany Door 3x7', 'Doors & Windows', 'pc', 18500, 1, 60, true),
  ('doorcraft-kiambu', 'Aluminium Window 4x4', 'Doors & Windows', 'pc', 24000, 1, 40, true),
  ('hardware-city-meru', 'Angle Grinder 9 inch', 'Hardware & Tools', 'pc', 9500, 1, 45, false),
  ('jua-kali-tools-nairobi', 'Angle Grinder 9 inch', 'Hardware & Tools', 'pc', 8900, 1, 120, true),
  ('jua-kali-tools-nairobi', 'Drill Machine 13mm', 'Hardware & Tools', 'pc', 7200, 1, 150, true),
  ('quarry-sand-machakos', 'River Sand (7T lorry)', 'Sand & Aggregates', 'trip', 16000, 1, 40, true),
  ('quarry-sand-machakos', 'Ballast 20mm (7T lorry)', 'Sand & Aggregates', 'trip', 15000, 1, 45, true),
  ('victoria-sand-kisumu', 'River Sand (7T lorry)', 'Sand & Aggregates', 'trip', 13500, 1, 25, true),
  ('gypsum-ceilings-nbi', 'Gypsum Board 12mm', 'Paint & Finishes', 'sheet', 1280, 10, 2000, true),
  ('gypsum-ceilings-nbi', 'Ceiling Channel (3m)', 'Paint & Finishes', 'pc', 320, 20, 3000, false)
) AS l(slug, material_name, category, unit, price, min_order, stock, negotiable)
ON s.slug = l.slug
ON CONFLICT DO NOTHING;
