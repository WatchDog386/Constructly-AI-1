-- Standard Kenya market rates (2026) for finishes, roofing and site plant.
-- Non-destructive: inserts only missing catalog rows. Catalog (Variables)
-- values always win at runtime; these rows (plus in-code fallbacks) exist
-- so quantities never price at zero on a fresh price book.
-- Shapes match exactly what the calculators read (see materialCatalog.ts).

-- ---------- material_base_prices: flooring ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'flooring', 0, 'm²', 'finishes',
  'Floor finishes per m² (Kenya 2026 supply rates)',
  '{
    "flooringMaterials": [
      {"name": "Ceramic Tiles", "type": [{"price_kes": 1500}]},
      {"name": "Granite Tiles", "type": [{"price_kes": 3000}]},
      {"name": "Granite", "type": [{"price_kes": 4500}]},
      {"name": "Hardwood Wooden Panels", "type": [{"price_kes": 3500}]},
      {"name": "Cement paste (Niro finish)", "type": [{"price_kes": 600}]},
      {"name": "PVC vinyl flooring", "type": [{"price_kes": 2000}]},
      {"name": "Epoxy flooring", "type": [{"price_kes": 3000}]},
      {"name": "Terrazzo", "type": [{"price_kes": 3000}]},
      {"name": "SPC flooring", "type": [{"price_kes": 2000}]}
    ],
    "skirtingAccessories": [
      {"name": "corner strips", "type": [{"type": "aluminum-corner", "name": "Aluminum Corner Strips", "price_kes": 200}]},
      {"name": "edge trims", "type": [{"type": "aluminum-edge", "name": "Aluminum Edge Trim", "price_kes": 150}]}
    ]
  }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'flooring');

-- ---------- material_base_prices: wall-finishes ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'wall-finishes', 0, 'm²', 'finishes',
  'Wall finishes per m², tiling consumables per kg/m (Kenya 2026 supply rates)',
  '{
    "internalWallingMaterials": [
      {"name": "Stone Cladding", "type": [{"price_kes": 3000}]},
      {"name": "Tile Cladding", "type": [{"price_kes": 1200}]},
      {"name": "Wood Paneling", "type": [{"price_kes": 3500}]},
      {"name": "Smooth Stucco", "type": [{"price_kes": 500}]},
      {"name": "Gypsum Board", "type": [{"price_kes": 550}]},
      {"name": "Fluted panels", "type": [{"price_kes": 3000}]}
    ],
    "tilingMaterials": [
      {"name": "Tile Adhesive", "type": [{"price_kes": 60}]},
      {"name": "Tile Grout", "type": [{"price_kes": 150}]},
      {"name": "Corner Strips", "type": [{"price_kes": 200}]}
    ],
    "externalWallingMaterials": [
      {"name": "Cladding", "type": [{"price_kes": 2500}]},
      {"name": "Marble", "type": [{"price_kes": 6500}]},
      {"name": "Limestone", "type": [{"price_kes": 3000}]},
      {"name": "Marzella", "type": [{"price_kes": 3000}]},
      {"name": "Wall Master", "type": [{"price_kes": 700}]}
    ]
  }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'wall-finishes');

-- ---------- material_base_prices: ceiling ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'ceiling', 0, 'm²', 'finishes',
  'Ceiling materials and accessories (Kenya 2026 supply rates)',
  '{
    "materials": {
      "Gypsum Board 1.2x2.4m": {"price": 550},
      "PVC": {"price": 1500},
      "Acoustic Tiles": {"price": 1200},
      "Wood Panels": {"price": 2500},
      "Exposed Concrete": {"price": 0},
      "Blundering 40x40mm": {"price": 100},
      "Metal Ceiling Channel": {"price": 300},
      "Metal Ceiling Stud": {"price": 300},
      "Gypsum Screws": {"price": 2},
      "Corner Tape": {"price": 50},
      "Fiber Mesh": {"price": 150},
      "Filler": {"price": 2000},
      "Cornice": {"price": 200}
    }
  }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'ceiling');

-- ---------- material_base_prices: paint ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'paint', 0, 'L', 'finishes',
  'Paint per litre + skimming per bag (Kenya 2026 Crown/Duracoat rates)',
  '{
    "materials": {
      "Vinyl Matt Emulsion": 700,
      "Vinyl Silk Emulsion": 700,
      "Antibacterial Emulsion": 950,
      "Eggshell Enamel": 900,
      "High Gloss Enamel": 800,
      "Wood Satin Varnish": 800,
      "Metal Semi-Gloss": 800,
      "Wall Skimming Filler": 1800,
      "Undercoat Primer": 625,
      "Exterior Emulsion": 700
    }
  }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'paint');

-- ---------- material_base_prices: roof-covering ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'roof-covering', 0, 'm', 'roofing',
  'Cypress timber per meter, G30 sheets per meter, roofline per meter (Kenya 2026)',
  '{
    "structuralTimber": [
      {"size": "50x50", "price_kes": 100},
      {"size": "75x50", "price_kes": 130},
      {"size": "100x50", "price_kes": 165}
    ],
    "roofingSheets": [
      {"type": "metal-sheet", "price_kes_per_meter": 550},
      {"type": "box-profile", "price_kes_per_meter": 550},
      {"type": "corrugated", "price_kes_per_meter": 340},
      {"type": "versatile", "price_kes_per_meter": 620}
    ],
    "roofingFinishing": [
      {"name": "Gutters", "types": [{"name": "steel-gutter", "price_kes": 450}]},
      {"name": "Fascia", "types": [{"name": "timber-fascia", "price_kes": 260}]}
    ]
  }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'roof-covering');

-- ---------- equipment_types: standard site plant (KES per day, 2026) ----------
INSERT INTO equipment_types (id, name, rate_per_unit, total_cost, usage_quantity, usage_unit, description)
SELECT '15846932-db16-4a28-a477-2e4b2e1e42d5', 'Bulldozer', 65000, 0, 1, 'day', 'D6 class dozing (standard rate)'
WHERE NOT EXISTS (SELECT 1 FROM equipment_types WHERE id = '15846932-db16-4a28-a477-2e4b2e1e42d5');

INSERT INTO equipment_types (id, name, rate_per_unit, total_cost, usage_quantity, usage_unit, description)
SELECT '3203526d-fa51-4878-911b-477b2b909db5', 'Concrete Mixer', 3000, 0, 1, 'day', 'Site concrete mixer (standard rate)'
WHERE NOT EXISTS (SELECT 1 FROM equipment_types WHERE id = '3203526d-fa51-4878-911b-477b2b909db5');

INSERT INTO equipment_types (id, name, rate_per_unit, total_cost, usage_quantity, usage_unit, description)
SELECT '32c2ea0f-be58-47f0-bdcd-3027099eac4b', 'Generator', 3000, 0, 1, 'day', 'Site generator (standard rate)'
WHERE NOT EXISTS (SELECT 1 FROM equipment_types WHERE id = '32c2ea0f-be58-47f0-bdcd-3027099eac4b');

INSERT INTO equipment_types (id, name, rate_per_unit, total_cost, usage_quantity, usage_unit, description)
SELECT '598ca378-6eb3-451f-89ea-f45aa6ecece8', 'Water Pump', 2000, 0, 1, 'day', 'De-watering pump (standard rate)'
WHERE NOT EXISTS (SELECT 1 FROM equipment_types WHERE id = '598ca378-6eb3-451f-89ea-f45aa6ecece8');

INSERT INTO equipment_types (id, name, rate_per_unit, total_cost, usage_quantity, usage_unit, description)
SELECT 'd4665c7d-6ace-474d-8282-e888b53e7b48', 'Crane', 35000, 0, 1, 'day', 'Small mobile crane (standard rate)'
WHERE NOT EXISTS (SELECT 1 FROM equipment_types WHERE id = 'd4665c7d-6ace-474d-8282-e888b53e7b48');

INSERT INTO equipment_types (id, name, rate_per_unit, total_cost, usage_quantity, usage_unit, description)
SELECT 'eb80f645-6450-4026-b007-064b5f15a72a', 'Compactor', 4000, 0, 1, 'day', 'Plate compactor (standard rate)'
WHERE NOT EXISTS (SELECT 1 FROM equipment_types WHERE id = 'eb80f645-6450-4026-b007-064b5f15a72a');

INSERT INTO equipment_types (id, name, rate_per_unit, total_cost, usage_quantity, usage_unit, description)
SELECT 'ef8d17ca-581d-4703-b200-17395bbe1c51', 'Excavator', 30000, 0, 1, 'day', '20T excavator (standard rate)'
WHERE NOT EXISTS (SELECT 1 FROM equipment_types WHERE id = 'ef8d17ca-581d-4703-b200-17395bbe1c51');

-- ================= SUPERSTRUCTURE BASICS (top-level prices) =================
-- Concrete/masonry bulk inputs read top-level price (per bag / m³ / m²).
INSERT INTO material_base_prices (id, name, price, unit, category, description) SELECT gen_random_uuid(), 'Cement', 750, 'bag', 'concrete', '50kg bag (Kenya 2026)' WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Cement');
INSERT INTO material_base_prices (id, name, price, unit, category, description) SELECT gen_random_uuid(), 'Sand', 2000, 'm³', 'concrete', 'River sand per m³ (Kenya 2026)' WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Sand');
INSERT INTO material_base_prices (id, name, price, unit, category, description) SELECT gen_random_uuid(), 'Ballast', 2500, 'm³', 'concrete', '19mm ballast per m³ (Kenya 2026)' WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Ballast');
INSERT INTO material_base_prices (id, name, price, unit, category, description) SELECT gen_random_uuid(), 'Water', 150, 'm³', 'concrete', 'Construction water per m³' WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Water');
INSERT INTO material_base_prices (id, name, price, unit, category, description) SELECT gen_random_uuid(), 'Formwork', 800, 'm²', 'concrete', 'Formwork per m² (standard rate)' WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Formwork');
INSERT INTO material_base_prices (id, name, price, unit, category, description) SELECT gen_random_uuid(), 'Aggregate', 800, 'm³', 'concrete', 'Backfill/aggregate per m³ (standard rate)' WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Aggregate');
INSERT INTO material_base_prices (id, name, price, unit, category, description) SELECT gen_random_uuid(), 'binding wire', 155, 'kg', 'steel', 'Binding wire per kg (25kg @ 3,850)' WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'binding wire');

-- ---------- Rebar per kg ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Rebar', 0, 'kg', 'steel',
  'Deformed bars per kg (Kenya 2026)',
  '[
    {"size": "D6", "price_kes_per_kg": 100},
    {"size": "D8", "price_kes_per_kg": 110},
    {"size": "D10", "price_kes_per_kg": 120},
    {"size": "D12", "price_kes_per_kg": 130},
    {"size": "D14", "price_kes_per_kg": 135},
    {"size": "D16", "price_kes_per_kg": 135},
    {"size": "D18", "price_kes_per_kg": 140},
    {"size": "D20", "price_kes_per_kg": 145},
    {"size": "D22", "price_kes_per_kg": 150},
    {"size": "D25", "price_kes_per_kg": 155},
    {"size": "D28", "price_kes_per_kg": 160},
    {"size": "D32", "price_kes_per_kg": 170},
    {"size": "D36", "price_kes_per_kg": 180},
    {"size": "D40", "price_kes_per_kg": 190},
    {"size": "D50", "price_kes_per_kg": 210}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Rebar');

-- ---------- BRC mesh per m² ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'BRC Mesh', 0, 'm²', 'steel',
  'BRC fabric mesh per m² (standard rates)',
  '[
    {"grade": "A98", "price_kes_per_sqm": 350},
    {"grade": "A125", "price_kes_per_sqm": 400},
    {"grade": "A142", "price_kes_per_sqm": 450},
    {"grade": "A193", "price_kes_per_sqm": 550},
    {"grade": "A252", "price_kes_per_sqm": 700},
    {"grade": "A393", "price_kes_per_sqm": 900}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'BRC Mesh');

-- ---------- Masonry blocks per piece ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Bricks', 0, 'pc', 'masonry',
  'Machine-cut blocks per piece (Kenya 2026)',
  '[
    {"name": "Large Block", "type": "Large Block", "price_kes": 55},
    {"name": "Standard Block", "type": "Standard Block", "price_kes": 45},
    {"name": "Small Block", "type": "Small Block", "price_kes": 35}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Bricks');

-- ---------- Hoop iron per roll ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Hoop Iron', 0, 'roll', 'masonry',
  'Hoop iron coils (standard rates)',
  '[
    {"name": "20kg", "type": "20kg", "price_kes": 3000},
    {"name": "25kg", "type": "25kg", "price_kes": 3600}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Hoop Iron');

-- ---------- DPC (per m² map) ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'DPC', 0, 'm²', 'masonry',
  'Damp-proof course per m² (standard rates)',
  '{"Polyethylene": 300, "Bituminous Felt": 450, "PVC DPC Roll": 500}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'DPC');

-- ---------- Sealant/putty ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Sealant', 0, 'unit', 'masonry',
  'Glazing putty and sealants (standard rates)',
  '[
    {"name": "Glazing Putty", "type": "Glazing Putty", "price_kes": 800},
    {"name": "Putty", "type": "Putty", "price_kes": 2000},
    {"name": "Silicone", "type": "Silicone", "price_kes": 900}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Sealant');

-- ---------- Doors / frames / windows / glazing (per unit) ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Doors', 0, 'No', 'openings',
  'Door leaves per unit (Kenya 2026)',
  '[
    {"name": "Panel", "type": "Panel", "price_kes": 15000},
    {"name": "Solid flush", "type": "Solid flush", "price_kes": 10000},
    {"name": "Semi-solid flush", "type": "Semi-solid flush", "price_kes": 10000},
    {"name": "Steel", "type": "Steel", "price_kes": 55000},
    {"name": "Aluminium", "type": "Aluminium", "price_kes": 30000},
    {"name": "T&G", "type": "T&G", "price_kes": 15000}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Doors');

INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Door Frames', 0, 'No', 'openings',
  'Door frames per unit (standard rates)',
  '[
    {"name": "Wood", "type": "Wood", "price_kes": 2500},
    {"name": "Steel", "type": "Steel", "price_kes": 4500},
    {"name": "Aluminum", "type": "Aluminum", "price_kes": 6000}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Door Frames');

INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Windows', 0, 'No', 'openings',
  'Windows per unit (Kenya 2026)',
  '[
    {"name": "Steel Casement", "type": "Steel", "price_kes": 8500},
    {"name": "Aluminum Sliding", "type": "Aluminum", "price_kes": 15000},
    {"name": "Timber Casement", "type": "Wood", "price_kes": 12000}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Windows');

INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'window Frames', 0, 'No', 'openings',
  'Window frames per unit (standard rates)',
  '[
    {"name": "Wood", "type": "Wood", "price_kes": 2500},
    {"name": "Steel", "type": "Steel", "price_kes": 3500},
    {"name": "Aluminum", "type": "Aluminum", "price_kes": 5000}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'window Frames');

INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'Glazing', 0, 'm²', 'openings',
  'Glass per m² (standard rates)',
  '[
    {"name": "Clear", "type": "Clear", "price_kes": 3000},
    {"name": "Tinted", "type": "Tinted", "price_kes": 3500},
    {"name": "Frosted", "type": "Frosted", "price_kes": 3200}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'Glazing');

-- ---------- Plumbing pipes per meter ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'pipes', 0, 'm', 'plumbing',
  'Pipes per meter by diameter (Kenya 2026)',
  '[
    {"type": "PVC-u", "price_kes_per_meter": {"15 mm": 40, "20 mm": 45, "25 mm": 55, "32 mm": 75, "40 mm": 100, "50 mm": 130, "63 mm": 180, "75 mm": 220, "90 mm": 280, "110 mm": 350, "125 mm": 450, "160 mm": 650, "200 mm": 900}},
    {"type": "PPR", "price_kes_per_meter": {"20 mm": 45, "25 mm": 55, "32 mm": 75}},
    {"type": "copper", "price_kes_per_meter": {"15 mm": 240, "20 mm": 270, "25 mm": 330, "32 mm": 450}},
    {"type": "galvanized-steel", "price_kes_per_meter": {"20 mm": 120, "25 mm": 150, "32 mm": 200}},
    {"type": "HDPE", "price_kes_per_meter": {"20 mm": 45, "25 mm": 55, "32 mm": 75, "50 mm": 130, "110 mm": 350}}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'pipes');

-- ---------- Plumbing fixtures per item ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'fixtures', 0, 'No', 'plumbing',
  'Sanitary fixtures per item, standard quality (Kenya 2026)',
  '[
    {"fixture": "water-closet", "price_kes_per_item": {"standard": 15000, "premium": 22500, "luxury": 33000}},
    {"fixture": "urinal", "price_kes_per_item": {"standard": 8000, "premium": 12000, "luxury": 17600}},
    {"fixture": "lavatory", "price_kes_per_item": {"standard": 7500, "premium": 11250, "luxury": 16500}},
    {"fixture": "kitchen-sink", "price_kes_per_item": {"standard": 10000, "premium": 15000, "luxury": 22000}},
    {"fixture": "shower", "price_kes_per_item": {"standard": 15000, "premium": 22500, "luxury": 33000}},
    {"fixture": "bathtub", "price_kes_per_item": {"standard": 30000, "premium": 45000, "luxury": 66000}},
    {"fixture": "bidet", "price_kes_per_item": {"standard": 12000, "premium": 18000, "luxury": 26400}},
    {"fixture": "floor-drain", "price_kes_per_item": {"standard": 1500, "premium": 2250, "luxury": 3300}},
    {"fixture": "cleanout", "price_kes_per_item": {"standard": 800, "premium": 1200, "luxury": 1760}},
    {"fixture": "hose-bib", "price_kes_per_item": {"standard": 2500, "premium": 3750, "luxury": 5500}}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'fixtures');

-- ---------- Electrical cable per meter ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'cable', 0, 'm', 'electrical',
  'Cables per meter by size (Kenya 2026)',
  '[
    {"type": "NYM-J", "price_kes_per_meter": {"1 mm²": 40, "1.5 mm²": 70, "2.5 mm²": 120, "4 mm²": 180, "6 mm²": 280, "10 mm²": 450, "16 mm²": 650}},
    {"type": "PVC/PVC", "price_kes_per_meter": {"1.5 mm²": 70, "2.5 mm²": 120, "4 mm²": 180, "6 mm²": 280}},
    {"type": "XLPE", "price_kes_per_meter": {"10 mm²": 450, "16 mm²": 650, "25 mm²": 900}}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'cable');

-- ---------- Electrical outlets per point ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'outlets', 0, 'No', 'electrical',
  'Outlets and switches per point (Kenya 2026)',
  '[
    {"type": "power-socket", "price_kes_per_unit": {"13 A": 500, "16 A": 650, "default": 500}},
    {"type": "light-switch", "price_kes_per_unit": {"6 A": 300, "default": 300}},
    {"type": "dimmer-switch", "price_kes_per_unit": {"default": 1500}},
    {"type": "data-port", "price_kes_per_unit": {"default": 800}},
    {"type": "tv-point", "price_kes_per_unit": {"default": 600}},
    {"type": "telephone", "price_kes_per_unit": {"default": 400}},
    {"type": "usb-charger", "price_kes_per_unit": {"default": 1200}},
    {"type": "gpo", "price_kes_per_unit": {"13 A": 500, "default": 500}}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'outlets');

-- ---------- Electrical lighting per point ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description, type)
SELECT gen_random_uuid(), 'lighting', 0, 'No', 'electrical',
  'Light fittings per point (Kenya 2026)',
  '[
    {"type": "led-downlight", "price_kes_per_unit": {"12W - Switch": 1000, "18W - Switch": 1400, "default": 1000}},
    {"type": "fluorescent", "price_kes_per_unit": {"36W - Switch": 700, "default": 700}},
    {"type": "halogen", "price_kes_per_unit": {"default": 450}},
    {"type": "emergency-light", "price_kes_per_unit": {"default": 2500}},
    {"type": "floodlight", "price_kes_per_unit": {"50W - Switch": 3500, "default": 3500}},
    {"type": "street-light", "price_kes_per_unit": {"default": 8000}},
    {"type": "decorative", "price_kes_per_unit": {"default": 2000}}
  ]'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'lighting');

-- ---------- Distribution board base ----------
INSERT INTO material_base_prices (id, name, price, unit, category, description)
SELECT gen_random_uuid(), 'distribution_board', 10000, 'No', 'electrical',
  '100A 12-way distribution board base (Kenya 2026)'
WHERE NOT EXISTS (SELECT 1 FROM material_base_prices WHERE name = 'distribution_board');
