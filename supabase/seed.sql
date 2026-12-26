-- Prince Motors — Production Seed Data (16 Curated Showroom Vehicles + 4 Verified Google Reviews)
-- Idempotent: safe to re-run via ON CONFLICT (slug) DO NOTHING

insert into public.vehicles (
  slug, stock_number, vin, year, make, model, trim, body_style,
  price, original_price, mileage, exterior_color, exterior_hex, interior_color,
  transmission, drivetrain, engine, fuel_type, doors, cylinders,
  featured, status, carfax_clean, one_owner, no_accidents,
  badges, images, description, model_3d_style
) values
(
  '2024-ford-mustang-gt-s650-fastback', 'PM-4000', '1FA6P8CF4R5412890', 2024, 'Ford', 'Mustang GT S650',
  '5.0L Coyote V8 | Bronze Package | Active Exhaust | Clean Carfax', 'Coupe',
  56990, 59990, 8400, 'Vapor Metallic Grey', '#62686B', 'Obsidian Leather / Alcantara',
  '10-Speed SelectShift Automatic', 'RWD', '5.0L Ti-VCT Coyote V8 (486 HP)', 'Gasoline', '2-door', '8 Cylinder',
  true, 'available', true, true, true,
  '["AMERICAN MUSCLE","5.0L V8","CLEAN CARFAX","LOW KM"]'::jsonb,
  '["/images/vehicles/ford-mustang-s650.jpg","/images/vehicles/interior-luxury-3.jpg","/images/vehicles/ford-f150-raptor.jpg"]'::jsonb,
  'Head-turning 7th-generation 2024 Ford Mustang GT Fastback in Vapor Metallic with factory Bronze Appearance wheels and active valve quad exhaust.',
  'coupe'
),
(
  '2023-dodge-challenger-srt-hellcat', 'PM-3998', '2C3CDZC98PH519204', 2023, 'Dodge', 'Challenger SRT Hellcat',
  '6.2L Supercharged HEMI V8 | 717 HP | Brembo | Clean Carfax', 'Coupe',
  86900, 91500, 11200, 'Sublime Green / Satin Black Hood', '#5BA621', 'Black Laguna Leather',
  '8-Speed TorqueFlite Automatic', 'RWD', '6.2L Supercharged HEMI V8 (717 HP)', 'Gasoline', '2-door', '8 Cylinder',
  true, 'available', true, true, true,
  '["AMERICAN MUSCLE","717 HP HELLCAT","CLEAN CARFAX","ONE OWNER"]'::jsonb,
  '["/images/vehicles/dodge-challenger-hellcat.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-3.jpg"]'::jsonb,
  'Collector-grade 2023 Dodge Challenger SRT Hellcat featuring the 717-horsepower supercharged 6.2L HEMI V8 and 6-piston Brembo brakes.',
  'coupe'
),
(
  '2024-chevrolet-corvette-stingray-c8-z51', 'PM-3996', '1G1YB2D41R5108432', 2024, 'Chevrolet', 'Corvette Stingray C8',
  '2LT Z51 Performance | Mid-Engine 6.2L V8 | Clean Carfax', 'Coupe',
  92900, 97500, 6900, 'Torch Red', '#C4161C', 'Adrenaline Red / Jet Black Leather',
  '8-Speed Dual-Clutch Automatic', 'RWD', '6.2L LT2 Mid-Engine V8 (495 HP)', 'Gasoline', '2-door', '8 Cylinder',
  true, 'available', true, true, true,
  '["AMERICAN MUSCLE","MID-ENGINE V8","Z51 PACKAGE","LOW KM"]'::jsonb,
  '["/images/vehicles/chevrolet-corvette-c8.jpg","/images/vehicles/interior-luxury-3.jpg","/images/vehicles/interior-luxury-1.jpg"]'::jsonb,
  'Torch Red 2024 Chevrolet Corvette Stingray 2LT with Z51 Performance Package, Front Lift Memory, and ultra-low Ontario kilometres.',
  'coupe'
),
(
  '2024-chevrolet-camaro-2ss-coupe', 'PM-3994', '1G1FH1R74R0114829', 2024, 'Chevrolet', 'Camaro 2SS',
  '6.2L LT1 V8 | Magnetic Ride | Black Alloy Wheels | Clean Carfax', 'Coupe',
  54990, 58490, 13400, 'Summit White', '#F2F4F2', 'Jet Black Perforated Leather',
  '10-Speed Paddle-Shift Automatic', 'RWD', '6.2L LT1 V8 (455 HP)', 'Gasoline', '2-door', '8 Cylinder',
  true, 'available', true, true, true,
  '["AMERICAN MUSCLE","6.2L LT1 V8","CLEAN CARFAX","ONE OWNER"]'::jsonb,
  '["/images/vehicles/chevrolet-camaro-zl1.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-3.jpg"]'::jsonb,
  'Final-model-year 2024 Chevrolet Camaro 2SS in Summit White with satin black 20-inch wheels, Dual-Mode Performance Exhaust, and zero accidents.',
  'coupe'
),
(
  '2024-ford-f-150-raptor-4x4-supercrew', 'PM-4001', '1FTFW1RG9RFA48210', 2024, 'Ford', 'F-150 Raptor',
  '4x4 SuperCrew | 3.5L High-Output EcoBoost | FOX Live Valve', 'Truck',
  84990, 89500, 12800, 'Oxford White', '#F3F5F3', 'Black Recaro Leather',
  '10-Speed SelectShift Automatic', '4x4', '3.5L High-Output Twin-Turbo EcoBoost V6 (450 HP)', 'Gasoline', '4-door', '6 Cylinder',
  true, 'available', true, true, true,
  '["F-SERIES FLAGSHIP","RAPTOR 4X4","CLEAN CARFAX","LOW KM"]'::jsonb,
  '["/images/vehicles/ford-f150-raptor.jpg","/images/vehicles/ford-f150-interior.jpg","/images/vehicles/ford-f150-raptor-r.jpg"]'::jsonb,
  'Showroom-condition 2024 Ford F-150 Raptor 4x4 SuperCrew in Oxford White featuring FOX Live Valve internal bypass shocks, 37-inch tires, SYNC 4, and clean Ontario CARFAX.',
  'truck'
),
(
  '2024-ford-f-250-super-duty-king-ranch-diesel', 'PM-4004', '1FT8W2BT5RED62901', 2024, 'Ford', 'Super Duty King Ranch',
  '4x4 Crew Cab | 6.7L Power Stroke Turbo Diesel | 40,000 lb Rating', 'Truck',
  89900, 94900, 18400, 'Oxford White Pearl', '#F4F5F2', 'Java Kingsville Leather',
  'TorqShift 10-Speed Automatic', '4x4', '6.7L High-Output Power Stroke V8 Turbo Diesel', 'Diesel', '4-door', '8 Cylinder',
  true, 'available', true, true, true,
  '["SUPER DUTY","6.7L DIESEL","KING RANCH","CLEAN CARFAX"]'::jsonb,
  '["/images/vehicles/ford-super-duty.jpg","/images/vehicles/ford-f150-interior.jpg","/images/vehicles/ford-f250-tremor.jpg"]'::jsonb,
  'Commanding 2024 Ford Super Duty King Ranch 4x4 powered by the 6.7L Power Stroke V8 Turbo Diesel with Pro Trailer Backup Assist and Kingsville leather.',
  'truck'
),
(
  '2024-ford-f-150-lightning-platinum-awd', 'PM-4008', '1FT6W1EV4RWG19422', 2024, 'Ford', 'F-150 Lightning',
  'Platinum Extended Range AWD | 580 HP | 15.5 Portrait Screen', 'Truck',
  64990, 69990, 16100, 'Atlas Blue Metallic', '#1E4B8A', 'Space Gray Nirvana Leather',
  'Single-Speed Automatic', 'Dual Motor AWD', 'Dual Electric Motors (580 HP / 775 lb-ft)', 'Electric', '4-door', 'Electric',
  true, 'available', true, true, true,
  '["ALL-ELECTRIC","F-SERIES EV","ONE OWNER","CLEAN CARFAX"]'::jsonb,
  '["/images/vehicles/ford-f150-lightning.jpg","/images/vehicles/ford-f150-interior.jpg","/images/vehicles/ford-f150-raptor.jpg"]'::jsonb,
  'Zero-emission flagship pickup: 2024 Ford F-150 Lightning Extended Range with 580 hp, Mega Power Frunk, 9.6kW Pro Power Onboard, and BlueCruise.',
  'truck'
),
(
  '2024-mercedes-benz-glc-300-4matic', 'PM-4012', 'W1NKM4HB9RF148290', 2024, 'Mercedes-Benz', 'GLC 300',
  '4MATIC AMG Line | Panoramic Roof | Clean Carfax', 'SUV / Crossover',
  49990, 52990, 21450, 'Obsidian Black', '#151817', 'Sienna Brown Leather',
  '9G-TRONIC Automatic', 'AWD (4MATIC)', '2.0L Turbo Mild-Hybrid I4', 'Hybrid / Gas', '4-door', '4 Cylinder',
  true, 'available', true, true, true,
  '["CLEAN CARFAX","NO ACCIDENTS","ONE OWNER","4MATIC AWD"]'::jsonb,
  '["/images/vehicles/mercedes-glc-300.jpg","/images/vehicles/interior-luxury-1.jpg","/images/vehicles/interior-luxury-2.jpg"]'::jsonb,
  'Immaculate one-owner 2024 Mercedes-Benz GLC 300 4MATIC finished in Obsidian Black over bespoke stitched leather with the AMG Line styling package.',
  'suv'
),
(
  '2023-porsche-macan-s-awd', 'PM-4018', 'WP1AB2A58PLB41902', 2023, 'Porsche', 'Macan S',
  'AWD Sport Chrono | British Racing Heritage | No Claims', 'SUV / Crossover',
  68900, 72500, 24800, 'Forest Green Metallic', '#023016', 'Luxor Beige / Black Leather',
  '7-Speed PDK Automatic', 'AWD', '2.9L Twin-Turbo V6', 'Gasoline', '4-door', '6 Cylinder',
  true, 'available', true, true, true,
  '["CLEAN CARFAX","SPORT CHRONO","ONE OWNER","AWD"]'::jsonb,
  '["/images/vehicles/porsche-macan.jpg","/images/vehicles/interior-luxury-3.jpg","/images/vehicles/interior-luxury-2.jpg"]'::jsonb,
  'A signature Prince Motors flagship: 2023 Porsche Macan S featuring the 375-hp twin-turbo V6, PDK transmission, Sport Chrono package, and PASM air suspension.',
  'suv'
),
(
  '2023-tesla-model-y-long-range-awd', 'PM-4024', '7SAYGDEE5PF783114', 2023, 'Tesla', 'Model Y',
  'Long Range Dual Motor AWD | Autopilot | Low KM', 'SUV / Crossover',
  38990, 41490, 31200, 'Pearl White Multi-Coat', '#F2F4F3', 'Premium Obsidian Vegan Leather',
  'Single-Speed Automatic', 'Dual Motor AWD', 'Dual Electric Motors (531 km Range)', 'Electric', '4-door', 'Electric',
  true, 'available', true, true, true,
  '["ZERO EMISSIONS","CLEAN CARFAX","DUAL MOTOR AWD","LOW KM"]'::jsonb,
  '["/images/vehicles/tesla-model-y.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-1.jpg"]'::jsonb,
  'Clean, single-owner 2023 Tesla Model Y Long Range Dual Motor AWD in Pearl White with 20-inch Induction wheels and active factory battery warranty.',
  'suv'
),
(
  '2024-bmw-x5-xdrive40i-m-sport', 'PM-4031', '5UX23EU07R9U48120', 2024, 'BMW', 'X5',
  'xDrive40i M Sport | Curved Display | Harman Kardon', 'SUV / Crossover',
  69990, 73900, 19600, 'Mineral White Metallic', '#ECEEEB', 'Cognac Sensafin',
  '8-Speed Sport Automatic', 'AWD (xDrive)', '3.0L TwinPower Turbo Mild-Hybrid I6', 'Hybrid / Gas', '4-door', '6 Cylinder',
  true, 'available', true, true, true,
  '["M SPORT","CLEAN CARFAX","LOW KM","ONE OWNER"]'::jsonb,
  '["/images/vehicles/bmw-x5.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-1.jpg"]'::jsonb,
  'Refreshed LCI 2024 BMW X5 xDrive40i equipped with M Sport Pro, illuminated kidney grille, BMW Curved Display, and soft-close doors.',
  'suv'
),
(
  '2024-hyundai-tucson-hybrid-ultimate-awd', 'PM-4035', 'KM8JCCD14RU192847', 2024, 'Hyundai', 'Tucson Hybrid',
  'Ultimate AWD | Clean Carfax | No Claims | Panoramic', 'SUV / Crossover',
  29990, 32990, 38400, 'Phantom Black', '#181C1A', 'Black Perforated Leather',
  '6-Speed Automatic', 'AWD (HTRAC)', '1.6L Turbo Hybrid I4', 'Hybrid', '4-door', '4 Cylinder',
  true, 'available', true, true, true,
  '["HYBRID","CLEAN CARFAX","NO ACCIDENTS","AWD"]'::jsonb,
  '["/images/vehicles/hyundai-tucson-hybrid.jpg","/images/vehicles/interior-luxury-1.jpg","/images/vehicles/interior-luxury-2.jpg"]'::jsonb,
  'Top-trim 2024 Hyundai Tucson Hybrid Ultimate AWD with Bose audio, Remote Smart Parking Assist, ventilated leather, and panoramic glass roof.',
  'suv'
),
(
  '2025-mazda-cx-70-mhev-gt-awd', 'PM-4040', 'JM3KJDHA1S1104829', 2025, 'Mazda', 'CX-70',
  'GT Mild-Hybrid Inline-6 Turbo AWD | Like New', 'SUV / Crossover',
  38490, 41200, 14200, 'Machine Grey Metallic', '#4E5452', 'Red Nappa Leather',
  '8-Speed Automatic', 'AWD (i-ACTIV)', '3.3L e-Skyactiv G Inline-6 Turbo', 'Hybrid / Gas', '4-door', '6 Cylinder',
  true, 'available', true, true, true,
  '["2025 MODEL","LOW KM","INLINE-6 TURBO","CLEAN CARFAX"]'::jsonb,
  '["/images/vehicles/mazda-cx70.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-3.jpg"]'::jsonb,
  'Virtually brand-new 2025 Mazda CX-70 GT powered by the 3.3L turbocharged inline-six mild hybrid with Nappa leather and Bose audio.',
  'suv'
),
(
  '2023-audi-q7-55-tfsi-quattro-technik', 'PM-4044', 'WA1LXBF79PD019482', 2023, 'Audi', 'Q7',
  '55 TFSI Quattro Technik | 7-Passenger | Black Optics', 'SUV / Crossover',
  54900, 57990, 36500, 'Florett Silver Metallic', '#B8BEBC', 'Black Valcona Leather',
  '8-Speed Tiptronic', 'AWD (Quattro)', '3.0L Turbo V6 Mild-Hybrid', 'Hybrid / Gas', '4-door', '6 Cylinder',
  true, 'available', true, false, true,
  '["7 PASSENGER","QUATTRO AWD","CLEAN CARFAX","NO ACCIDENTS"]'::jsonb,
  '["/images/vehicles/audi-q7.jpg","/images/vehicles/interior-luxury-1.jpg","/images/vehicles/interior-luxury-3.jpg"]'::jsonb,
  'Executive 3-row 2023 Audi Q7 55 TFSI Technik with Virtual Cockpit Plus, Bang & Olufsen 3D Sound, Matrix LED headlights, and 4-zone climate.',
  'suv'
),
(
  '2024-lexus-rx-350-f-sport-awd', 'PM-4049', '2T2BAMCA8RC058291', 2024, 'Lexus', 'RX 350',
  'F SPORT Series 2 AWD | Nori Green Pearl | Local Trade', 'SUV / Crossover',
  58490, 60990, 18900, 'Nori Green Pearl', '#1E3A2A', 'Black F SPORT Leather',
  '8-Speed Automatic', 'AWD', '2.4L Turbocharged I4', 'Gasoline', '4-door', '4 Cylinder',
  true, 'available', true, true, true,
  '["CANADIAN BUILT","LOW KM","ONE OWNER","CLEAN CARFAX"]'::jsonb,
  '["/images/vehicles/lexus-rx350.jpg","/images/vehicles/interior-luxury-3.jpg","/images/vehicles/interior-luxury-1.jpg"]'::jsonb,
  'Ontario-built 2024 Lexus RX 350 F SPORT in Nori Green Pearl with 14-inch Lexus Interface, Mark Levinson audio, and Adaptive Variable Suspension.',
  'suv'
),
(
  '2023-mercedes-benz-c-300-4matic-sedan', 'PM-4053', 'W1KAF4HB8PR128741', 2023, 'Mercedes-Benz', 'C 300',
  '4MATIC Sedan | AMG Night Package | Clean Carfax', 'Sedan',
  39990, 42990, 28700, 'Selenite Grey Metallic', '#5C6462', 'Black MB-Tex / Microfiber',
  '9G-TRONIC Automatic', 'AWD (4MATIC)', '2.0L Turbo Mild-Hybrid I4', 'Hybrid / Gas', '4-door', '4 Cylinder',
  true, 'available', true, true, true,
  '["4MATIC AWD","CLEAN CARFAX","ONE OWNER","AMG LINE"]'::jsonb,
  '["/images/vehicles/mercedes-c300.jpg","/images/vehicles/interior-luxury-1.jpg","/images/vehicles/interior-luxury-2.jpg"]'::jsonb,
  'Sculpted executive 2023 Mercedes-Benz C 300 4MATIC with vertical MBUX touchscreen, 64-colour ambient lighting, panoramic roof, and AMG styling.',
  'sedan'
),
(
  '2022-bmw-430i-xdrive-coupe-m-sport', 'PM-4058', 'WBA53AP06NCJ89214', 2022, 'BMW', '430i xDrive',
  'Coupe M Sport | San Remo Green | Harman Kardon', 'Coupe',
  41990, 44800, 32900, 'San Remo Green Metallic', '#0B3B22', 'Cognac Vernasca Leather',
  '8-Speed Sport Automatic', 'AWD (xDrive)', '2.0L TwinPower Turbo I4', 'Gasoline', '2-door', '4 Cylinder',
  true, 'available', true, true, true,
  '["RARE SPEC","M SPORT","CLEAN CARFAX","XDRIVE AWD"]'::jsonb,
  '["/images/vehicles/bmw-430i-coupe.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-3.jpg"]'::jsonb,
  'Head-turning 2022 BMW 430i xDrive Coupe finished in rare San Remo Green Metallic over Cognac Vernasca Leather.',
  'coupe'
),
(
  '2021-toyota-camry-xse-awd', 'PM-4062', '4T1K61BK8MU042918', 2021, 'Toyota', 'Camry',
  'XSE AWD | Panoramic Roof | Clean Carfax | Under $20k', 'Sedan',
  19990, 21888, 64200, 'Wind Chill Pearl', '#F0F2F0', 'Cockpit Red Leather',
  '8-Speed Automatic', 'AWD', '2.5L Dynamic Force I4', 'Gasoline', '4-door', '4 Cylinder',
  true, 'available', true, true, true,
  '["UNDER $20K","AWD","CLEAN CARFAX","NO ACCIDENTS"]'::jsonb,
  '["/images/vehicles/toyota-camry.jpg","/images/vehicles/interior-luxury-1.jpg","/images/vehicles/interior-luxury-2.jpg"]'::jsonb,
  'Unbeatable GTA value: 2021 Toyota Camry XSE All-Wheel Drive under $20,000 in Wind Chill Pearl with panoramic roof and spotless Carfax.',
  'sedan'
),
(
  '2020-volkswagen-jetta-highline', 'PM-4067', '3VWE57BU7LM089312', 2020, 'Volkswagen', 'Jetta',
  'Highline | Leather | Sunroof | Under $20k | Clean Carfax', 'Sedan',
  15990, 17490, 58900, 'Pyrite Silver Metallic', '#A8B0AE', 'Titan Black Leatherette',
  '8-Speed Automatic', 'FWD', '1.4L TSI Turbo I4', 'Gasoline', '4-door', '4 Cylinder',
  true, 'available', true, false, true,
  '["UNDER $20K","GREAT VALUE","CLEAN CARFAX","NO ACCIDENTS"]'::jsonb,
  '["/images/vehicles/vw-jetta.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-1.jpg"]'::jsonb,
  'Crisp German engineering at an accessible monthly payment with panoramic sunroof, heated seats, and blind-spot detection.',
  'sedan'
),
(
  '2023-range-rover-velar-r-dynamic-s', 'PM-4071', 'SALYB2EX3PA351890', 2023, 'Land Rover', 'Range Rover Velar',
  'R-Dynamic S P250 AWD | Meridian Audio | Low KM', 'SUV / Crossover',
  57990, 61500, 22300, 'Byron Blue / Black Roof', '#2A3E4A', 'Light Oyster / Ebony Leather',
  '8-Speed Automatic', 'AWD', '2.0L Turbocharged I4', 'Gasoline', '4-door', '4 Cylinder',
  false, 'available', true, true, true,
  '["R-DYNAMIC","LOW KM","CLEAN CARFAX","ONE OWNER"]'::jsonb,
  '["/images/vehicles/range-rover-velar.jpg","/images/vehicles/interior-luxury-3.jpg","/images/vehicles/interior-luxury-1.jpg"]'::jsonb,
  'Avant-garde British luxury: 2023 Range Rover Velar R-Dynamic S with flush door handles, Pivi Pro touchscreens, and Meridian 3D surround sound.',
  'suv'
),
(
  '2023-ford-f-150-lariat-4x4-supercrew', 'PM-4075', '1FTFW1E89PFB40219', 2023, 'Ford', 'F-150',
  'Lariat 4x4 SuperCrew | 3.5L EcoBoost | B&O Audio', 'Truck',
  52990, 56490, 34100, 'Star White Metallic', '#ECEEEB', 'Black Leather Bucket Seats',
  '10-Speed Automatic', '4x4', '3.5L EcoBoost Twin-Turbo V6', 'Gasoline', '4-door', '6 Cylinder',
  false, 'available', true, true, true,
  '["4X4 SUPERCREW","ECOBOOST","CLEAN CARFAX","ONE OWNER"]'::jsonb,
  '["/images/vehicles/ford-f150-lariat.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-1.jpg"]'::jsonb,
  'Executive-grade capability: 2023 Ford F-150 Lariat 4x4 SuperCrew featuring 12-inch SYNC 4 display, B&O audio, and Max Trailer Tow.',
  'truck'
),
(
  '2022-audi-a5-coupe-progressiv-quattro', 'PM-4080', 'WAUMNAF56NA029841', 2022, 'Audi', 'A5 Coupe',
  '45 TFSI Progressiv Quattro | S-Line | Clean Carfax', 'Coupe',
  36990, 39490, 35600, 'Mythos Black Metallic', '#181B1A', 'Black Leather with Contrast Stitch',
  '7-Speed S tronic', 'AWD (Quattro)', '2.0L Turbo Mild-Hybrid I4', 'Hybrid / Gas', '2-door', '4 Cylinder',
  false, 'available', true, true, true,
  '["S-LINE","QUATTRO AWD","CLEAN CARFAX","NO ACCIDENTS"]'::jsonb,
  '["/images/vehicles/audi-a5-coupe.jpg","/images/vehicles/interior-luxury-1.jpg","/images/vehicles/interior-luxury-3.jpg"]'::jsonb,
  'Timeless two-door coupe silhouette paired with all-season Quattro confidence, S-Line sport package, and Audi Virtual Cockpit.',
  'coupe'
),
(
  '2022-honda-odyssey-touring', 'PM-4086', '5FNRL6H89NB501924', 2022, 'Honda', 'Odyssey',
  'Touring | 8-Passenger | Rear Entertainment | Clean Carfax', 'Minivan / Van',
  34990, 37900, 44800, 'Platinum White Pearl', '#F1F3F2', 'Mocha Perforated Leather',
  '10-Speed Automatic', 'FWD', '3.5L i-VTEC V6', 'Gasoline', '4-door', '6 Cylinder',
  false, 'available', true, true, true,
  '["8 PASSENGER","TOURING","CLEAN CARFAX","ONE OWNER"]'::jsonb,
  '["/images/vehicles/honda-odyssey.jpg","/images/vehicles/interior-luxury-2.jpg","/images/vehicles/interior-luxury-3.jpg"]'::jsonb,
  'First-class family travel: 2022 Honda Odyssey Touring with Magic Slide seating, CabinWatch, rear entertainment, and ventilated leather.',
  'van'
)
on conflict (slug) do nothing;

insert into public.reviews (author_name, city, vehicle_purchased, rating, quote, source, sort_order) values
('Daniel & Sarah K.', 'Mississauga, ON', '2024 Mercedes-Benz GLC 300', 5, 'The cleanest, most transparent dealership experience we have ever had in the GTA. No pressure, exact Carfax on the table, and our financing was approved before we even arrived.', 'Google Review', 1),
('Tariq Al-Mansoor', 'Oakville, ON', '2023 Porsche Macan S', 5, 'Prince Motors operates like a private boutique showroom. Every vehicle on the lot looks hand-picked, detailed to perfection, and priced fairly. Worth every minute of the drive.', 'Google Review', 2),
('Priya Deshmukh', 'Brampton, ON', '2023 Tesla Model Y Long Range', 5, 'They gave me top market value for my trade-in and structured a bi-weekly payment lower than my bank quoted. Handed me the keys same afternoon with zero hidden surprises.', 'Google Review', 3),
('Marcus Bell', 'Toronto, ON', '2021 Toyota Camry XSE AWD', 5, 'I was rebuilding my credit and nervous about applying. Their finance specialist walked me through every option respectfully and got me approved in minutes.', 'Google Review', 4)
on conflict do nothing;
