-- =====================================================================
-- Baig Tours - Initial Seed Data (MySQL 8.0)
-- Prepared by: Seif El-Din Mohamed (Backend Lead, CodeCelix)
-- Default Admin Password: admin123
-- =====================================================================

USE baig_tours_db;

-- 1. Insert Initial Administrator
INSERT INTO admins (name, email, password_hash, role)
VALUES (
    'Super Admin',
    'admin@baigtours.com',
    '$2a$10$BsbGt3ZryD.FBOZAkxkRhOfWhv1w0pO39uwSM3ORtEMomOEQ/N5Ha',
    'super_admin'
) ON DUPLICATE KEY UPDATE name=name;

-- 2. Insert Official Destinations (from SRS Section 5)
INSERT INTO destinations (name, slug, country, image_url, description, is_popular) VALUES
('Hunza Valley', 'hunza', 'Pakistan', 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=800', 'Breathtaking mountain valley in the Gilgit-Baltistan region.', 1),
('Skardu', 'skardu', 'Pakistan', 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800', 'Gateway to the mighty Karakoram giants and Deosai plains.', 1),
('Fairy Meadows', 'fairy-meadows', 'Pakistan', 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800', 'Lush green plateau near the base of Nanga Parbat.', 1),
('Swat Valley', 'swat', 'Pakistan', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800', 'Known as the Switzerland of Pakistan with sparkling rivers.', 1),
('Naran Kaghan', 'naran-kaghan', 'Pakistan', 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800', 'Famous valley surrounded by peaks and Saiful Muluk lake.', 0),
('Dubai', 'dubai', 'International', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800', 'Futuristic skyline, luxury shopping, and desert safaris.', 1),
('Turkey', 'turkey', 'International', 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800', 'Crossroads of East and West, Cappadocia and Bosphorus.', 1)
ON DUPLICATE KEY UPDATE name=name;

-- 3. Insert Tour Categories (from SRS Section 6)
INSERT INTO tour_categories (name, slug, description, icon_url) VALUES
('Family Tours', 'family-tours', 'Tailored comfortable tours for families of all ages.', 'family_icon'),
('Honeymoon Tours', 'honeymoon-tours', 'Romantic scenic getaways with luxury stays.', 'heart_icon'),
('Group Tours', 'group-tours', 'Budget-friendly guided tours with shared excitement.', 'group_icon'),
('Corporate Tours', 'corporate-tours', 'Retreats and team building trips for companies.', 'business_icon'),
('Domestic Tours', 'domestic-tours', 'Explore the scenic beauty of Northern Pakistan.', 'flag_icon'),
('International Tours', 'international-tours', 'Global destinations curated with visa assistance.', 'globe_icon')
ON DUPLICATE KEY UPDATE name=name;

-- 4. Insert Sample Tour Packages (from SRS Section 3.4)
INSERT INTO tours (
    id, title, slug, category_id, destination_id, price, discount_price, duration, tour_type,
    available_seats, departure_date, return_date, pickup_location, hotel_info, transport_info, meals,
    description, highlights, included, excluded, faqs, featured_image, gallery_images, is_featured, is_active
) VALUES
(
    1,
    '5 Days Autumn in Hunza & Attabad Lake',
    '5-days-autumn-in-hunza-attabad-lake',
    1,
    1,
    45000.00,
    38000.00,
    '5 Days / 4 Nights',
    'Group',
    18,
    DATE_ADD(CURDATE(), INTERVAL 7 DAY),
    DATE_ADD(CURDATE(), INTERVAL 12 DAY),
    'Islamabad International Airport / Daewoo Terminal',
    'Luxury 3-Star Hotels in Karimabad & Attabad Lake View Resort',
    'Private Saloon Coaster / Hiace Grand Cabin with professional driver',
    'Daily Breakfast & Dinner included',
    'Experience the golden autumn foliage of Hunza Valley, visit Altit and Baltit forts, cruise on turquoise Attabad Lake, and witness Passu Cones up close.',
    JSON_ARRAY('Visit 900-year-old Baltit Fort', 'Boating at Attabad Lake', 'Passu Cones view point & suspension bridge', 'Stargazing in Karimabad'),
    JSON_ARRAY('Luxury Transport', 'Hotel Accommodation (Twin Sharing)', 'Breakfast & Dinner', 'Tour Guide & Road Tolls'),
    JSON_ARRAY('Lunch & Snacks', 'Boating & Water Sports tickets', 'Personal insurance & medical expenses'),
    JSON_ARRAY(
        JSON_OBJECT('question', 'Is this tour suitable for children?', 'answer', 'Yes, this tour is designed for all family age groups with comfortable transit stops.'),
        JSON_OBJECT('question', 'What clothes should we pack?', 'answer', 'Warm jackets, comfortable walking shoes, and thermal layers as evenings get chilly in Hunza.')
    ),
    'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=800',
    JSON_ARRAY(
        'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=800',
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800'
    ),
    1,
    1
),
(
    2,
    '7 Days Skardu Valley, Shangrila & Deosai Plains',
    '7-days-skardu-valley-shangrila-deosai',
    3,
    2,
    65000.00,
    58000.00,
    '7 Days / 6 Nights',
    'Group',
    12,
    DATE_ADD(CURDATE(), INTERVAL 14 DAY),
    DATE_ADD(CURDATE(), INTERVAL 21 DAY),
    'Islamabad Airport / Chilas Stopover',
    'Standard resorts in Skardu and Shangrila cottages',
    'Dedicated 4x4 Prado / Land Cruisers for Deosai Plains and coaster for highway',
    'Daily Breakfast & Traditional Balti Dinners',
    'Journey into the land of giants: visit Lower and Upper Kachura Lakes, explore Katpana Cold Desert, and cross the breathtaking Deosai National Park.',
    JSON_ARRAY('Shangrila Resort & Kachura Lake', 'Katpana Cold Desert Dunes', 'Deosai National Park & Sheosar Lake', 'Shigar Fort Palace'),
    JSON_ARRAY('4x4 Jeeps in Deosai', 'Hotel stays with heating', 'All toll taxes and fuel', 'Tour guide fees'),
    JSON_ARRAY('Personal shopping', 'Laundry services', 'Any extra activities'),
    JSON_ARRAY(
        JSON_OBJECT('question', 'Is oxygen cylinder available for Deosai?', 'answer', 'Yes, our tour guide carries emergency oxygen kits during the Deosai crossing.')
    ),
    'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800',
    JSON_ARRAY(
        'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800'
    ),
    1,
    1
),
(
    3,
    '5 Days Magical Dubai City & Desert Safari',
    '5-days-magical-dubai-city-desert-safari',
    2,
    6,
    185000.00,
    170000.00,
    '5 Days / 4 Nights',
    'Family',
    25,
    DATE_ADD(CURDATE(), INTERVAL 20 DAY),
    DATE_ADD(CURDATE(), INTERVAL 25 DAY),
    'Dubai International Airport (DXB)',
    '4-Star Hotel near Sheikh Zayed Road / Downtown Dubai',
    'Private luxury AC coach throughout the itinerary',
    'Daily international buffet breakfast + 1 Desert BBQ Dinner',
    'Explore the dazzling city of Dubai: Burj Khalifa 124th floor, Dubai Mall dancing fountains, desert dune bashing with BBQ dinner, and a luxury Dhow Marina Cruise.',
    JSON_ARRAY('Burj Khalifa 124th floor ticket', 'Evening Desert Safari with BBQ', 'Marina Dhow Cruise with buffet', 'Dubai Frame photo stop'),
    JSON_ARRAY('4 Nights 4-Star Accommodation', 'Airport Pick & Drop', 'Tourist Visa Assistance', 'All mentioned tour admissions'),
    JSON_ARRAY('Return Airfare', 'Tourism Dirham fee paid at hotel', 'Personal tips and souvenirs'),
    JSON_ARRAY(
        JSON_OBJECT('question', 'Is UAE tourist visa included?', 'answer', 'Visa processing assistance is included; visa fees are part of the total package price.')
    ),
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800',
    JSON_ARRAY(
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800'
    ),
    1,
    1
)
ON DUPLICATE KEY UPDATE title=title;

-- 5. Insert Day-by-Day Itineraries for Tour #1 (Hunza)
INSERT INTO tour_itineraries (tour_id, day_number, title, description, activities) VALUES
(1, 1, 'Day 1: Departure from Islamabad to Chilas', 'Early morning departure via Hazara Motorway and Babusar Pass. Arrive at Chilas for overnight stay.', JSON_ARRAY('Hazara Motorway scenic drive', 'Babusar Top tea stop', 'Check-in Chilas hotel')),
(1, 2, 'Day 2: Chilas to Hunza Valley (Karimabad)', 'Drive along the Karakoram Highway witnessing Nanga Parbat and junction of 3 mountain ranges. Arrive in Karimabad.', JSON_ARRAY('3 Mountain Ranges junction', 'Rakaposhi viewpoint lunch', 'Sunset at Eagle Nest Duikar')),
(1, 3, 'Day 3: Baltit Fort & Attabad Lake', 'Morning heritage tour of Altit and Baltit forts. Afternoon boating excursion on Attabad Lake.', JSON_ARRAY('Baltit Fort guided tour', 'Local apricot juice tasting', 'Attabad Lake speed boat ride')),
(1, 4, 'Day 4: Passu Cones, Suspension Bridge & Khunjerab', 'Full day excursion to upper Hunza, Passu Cones, Hussaini suspension bridge, and Khunjerab Pass border.', JSON_ARRAY('Hussaini suspension bridge walk', 'Passu Glacier view', 'Shopping in Karimabad bazaar')),
(1, 5, 'Day 5: Return to Islamabad', 'Early morning drive back to Islamabad via scenic bypass. Drop-off at Islamabad airport / station.', JSON_ARRAY('Beshams river view lunch', 'Drop-off in Islamabad'))
ON DUPLICATE KEY UPDATE title=title;

-- 6. Insert Website Settings (from SRS Section 13)
INSERT INTO website_settings (setting_key, setting_value) VALUES
('company_name', 'Baig Tours Pakistan'),
('phone_number', '+92 319 2586620'),
('whatsapp_number', '+92 319 2586620'),
('support_email', 'info@baigtours.com'),
('office_address', 'Main Karakoram Highway, Gilgit-Baltistan, Pakistan'),
('tiktok_url', 'https://www.tiktok.com/@baigtourspakistan1'),
('instagram_url', 'https://www.instagram.com/baigtour_pakistan_'),
('footer_tagline', 'Discover the breathtaking wonders of Pakistan and beyond with premium guided tours.')
ON DUPLICATE KEY UPDATE setting_value=setting_value;
