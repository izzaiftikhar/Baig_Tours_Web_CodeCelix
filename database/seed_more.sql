-- Baig Tours sample data. Run ONCE after schema.sql + seed.sql.
-- Tours and categories use INSERT IGNORE (slug is unique); reviews, gallery and blogs would duplicate if run twice.
SET NAMES utf8mb4;

-- ---------- Destinations: photos + popular flags ----------
UPDATE destinations SET is_popular = 1;
UPDATE destinations SET image_url = '/images/hero.jpg'  WHERE slug = 'hunza' AND (image_url IS NULL OR image_url = '');
UPDATE destinations SET image_url = '/images/cta.jpg'   WHERE slug = 'dubai' AND (image_url IS NULL OR image_url = '');
UPDATE destinations SET image_url = '/images/bento.jpg' WHERE slug = 'turkey' AND (image_url IS NULL OR image_url = '');
UPDATE destinations SET description = 'Apricot orchards, ancient forts and the white giants of the Karakoram. Hunza is the quiet heart of the north.' WHERE slug = 'hunza' AND description IS NULL;
UPDATE destinations SET description = 'Cold deserts, turquoise lakes and the roof of the world at Deosai. Skardu is where the Karakoram begins.' WHERE slug = 'skardu' AND description IS NULL;
UPDATE destinations SET description = 'A forest trail to a meadow facing Nanga Parbat, the Killer Mountain, at sunrise.' WHERE slug = 'fairy-meadows' AND description IS NULL;
UPDATE destinations SET description = 'Emerald rivers, pine valleys and the gentle Switzerland of the East.' WHERE slug = 'swat' AND description IS NULL;
UPDATE destinations SET description = 'Saif-ul-Malook, alpine lakes and the cool green valleys of the Kunhar river.' WHERE slug = 'naran-kaghan' AND description IS NULL;
UPDATE destinations SET description = 'Skyline views, desert safaris and world-class shopping and dining.' WHERE slug = 'dubai' AND description IS NULL;
UPDATE destinations SET description = 'From the domes of Istanbul to the balloons of Cappadocia.' WHERE slug = 'turkey' AND description IS NULL;

-- ---------- Categories ----------
INSERT IGNORE INTO tour_categories (name, slug, description) VALUES
('Mountain Adventures', 'mountain-adventures', 'Treks, high passes and the great northern ranges'),
('Cultural Heritage', 'cultural-heritage', 'Forts, bazaars, food and living traditions'),
('Honeymoon Escapes', 'honeymoon-escapes', 'Private, romantic journeys made for two'),
('Family Holidays', 'family-holidays', 'Relaxed itineraries for all ages'),
('International Luxury', 'international-luxury', 'Dubai, Turkey and beyond, fully curated');

-- ---------- Tours ----------
INSERT IGNORE INTO tours
(title, slug, category_id, destination_id, price, discount_price, duration, tour_type, available_seats, departure_date, return_date, pickup_location, hotel_info, transport_info, meals, description, highlights, included, excluded, featured_image, is_featured, is_active)
VALUES
('Hunza Valley Classic', 'hunza-valley-classic',
 (SELECT id FROM tour_categories WHERE slug='mountain-adventures'), (SELECT id FROM destinations WHERE slug='hunza'),
 89000, 79000, '7 Days / 6 Nights', 'Group', 14, '2027-04-10', '2027-04-16', 'Islamabad / Rawalpindi', '3-star and boutique mountain hotels', 'Private air-conditioned coaster and 4x4 where needed', 'Breakfast and dinner daily',
 'Follow the Karakoram Highway into the heart of Hunza. Wake to Rakaposhi from your window, walk the old Baltit and Altit forts and watch the sun set over Attabad Lake. A relaxed group journey with a local guide throughout.',
 '["Baltit and Altit Fort visits","Attabad Lake boat ride","Passu Cones and Hussaini suspension bridge","Eagle Nest sunset viewpoint"]',
 '["Hotel stays","Private transport","Breakfast and dinner","Local guide","All permits"]',
 '["Lunches","Personal expenses","Travel insurance"]',
 '/images/hero.jpg', 1, 1),

('Skardu and Deosai Escape', 'skardu-deosai-escape',
 (SELECT id FROM tour_categories WHERE slug='mountain-adventures'), (SELECT id FROM destinations WHERE slug='skardu'),
 115000, NULL, '6 Days / 5 Nights', 'Private', 6, '2027-06-05', '2027-06-10', 'Skardu Airport', 'Lakeside resort in Skardu', 'Private 4x4 Land Cruiser', 'Breakfast and dinner daily',
 'A private journey through cold desert dunes, Shangrila and the high plains of Deosai. Designed for small groups who want space, comfort and time at every stop.',
 '["Shangrila Resort and Lower Kachura Lake","Deosai National Park","Katpana Cold Desert","Shigar Fort"]',
 '["Resort stays","Private 4x4 with driver","Breakfast and dinner","Park entry fees"]',
 '["Flights to Skardu","Lunches","Personal expenses"]',
 '/images/skardu.jpg', 1, 1),

('Fairy Meadows and Nanga Parbat', 'fairy-meadows-nanga-parbat',
 (SELECT id FROM tour_categories WHERE slug='mountain-adventures'), (SELECT id FROM destinations WHERE slug='fairy-meadows'),
 62000, 55000, '4 Days / 3 Nights', 'Group', 12, '2027-07-14', '2027-07-17', 'Islamabad', 'Wooden cabins at Fairy Meadows', 'Coaster to Raikot, jeep and guided trek', 'All meals',
 'Ride the famous jeep track, then hike through pine forest to a meadow facing Nanga Parbat. Sleep in a wooden cabin and wake to first light on the Killer Mountain.',
 '["Raikot jeep track","Nanga Parbat views from your cabin","Beyal Camp hike","Starry night sky"]',
 '["Cabin stay","All meals","Jeep and porter","Trek guide"]',
 '["Personal gear","Travel insurance"]',
 '/images/fairy-meadows.jpg', 1, 1),

('Swat and Kalam Family Retreat', 'swat-kalam-family-retreat',
 (SELECT id FROM tour_categories WHERE slug='family-holidays'), (SELECT id FROM destinations WHERE slug='swat'),
 58000, 52000, '5 Days / 4 Nights', 'Family', 10, '2027-05-20', '2027-05-24', 'Lahore / Islamabad', 'Family rooms by the Swat river', 'Private van with driver', 'Breakfast and dinner daily',
 'Gentle days beside the river, chairlift rides and mountain picnics. Kalam and Malam Jabba keep the whole family busy while evenings stay quiet.',
 '["Malam Jabba chairlift","Mahodand Lake","Kalam river walks","Mingora bazaar"]',
 '["Family room stays","Private van","Breakfast and dinner","Chairlift tickets"]',
 '["Lunches","Personal expenses"]',
 '/images/swat.jpg', 1, 1),

('Naran Kaghan and Saif-ul-Malook', 'naran-kaghan-saif-ul-malook',
 (SELECT id FROM tour_categories WHERE slug='family-holidays'), (SELECT id FROM destinations WHERE slug='naran-kaghan'),
 46000, NULL, '4 Days / 3 Nights', 'Family', 18, '2027-06-18', '2027-06-21', 'Lahore / Islamabad', 'Riverside hotel in Naran', 'Private van, jeep to the lake', 'Breakfast and dinner daily',
 'Cool green valleys, glacial rivers and the legendary Lake Saif-ul-Malook. A comfortable family break that is easy on everyone.',
 '["Lake Saif-ul-Malook jeep ride","Babusar Top","Lulusar Lake","Shogran meadows"]',
 '["Hotel stays","Private van","Breakfast and dinner","Jeep to the lake"]',
 '["Lunches","Pony rides"]',
 '/images/naran-kaghan.jpg', 1, 1),

('Hunza Honeymoon Retreat', 'hunza-honeymoon-retreat',
 (SELECT id FROM tour_categories WHERE slug='honeymoon-escapes'), (SELECT id FROM destinations WHERE slug='hunza'),
 135000, 120000, '6 Days / 5 Nights', 'Honeymoon', 4, '2027-04-24', '2027-04-29', 'Islamabad', 'Boutique valley-view hotel', 'Private car with driver', 'Breakfast and candlelight dinners',
 'Private views, slow mornings and sunsets for two. We handle every detail so you can simply be together among the apricot blossoms.',
 '["Candlelight dinner with a view","Private Attabad Lake boat","Sunset at Eagle Nest","Complimentary honeymoon cake"]',
 '["Boutique hotel with view","Private car","Breakfast and dinner","Surprise decoration"]',
 '["Lunches","Personal expenses"]',
 '/images/honeymoon.jpg', 1, 1),

('Skardu Honeymoon at Shangrila', 'skardu-honeymoon-shangrila',
 (SELECT id FROM tour_categories WHERE slug='honeymoon-escapes'), (SELECT id FROM destinations WHERE slug='skardu'),
 149000, NULL, '5 Days / 4 Nights', 'Honeymoon', 4, '2027-09-10', '2027-09-14', 'Skardu Airport', 'Lakeside suite at Shangrila', 'Private 4x4', 'Breakfast and dinner daily',
 'Autumn gold on the lakes, quiet walks and a private suite. A short honeymoon in one of the most beautiful valleys in Pakistan.',
 '["Lakeside suite","Private Deosai day trip","Shigar Fort dinner","Sunrise at the lake"]',
 '["Suite stay","Private 4x4","Breakfast and dinner","Decoration on arrival"]',
 '["Flights","Lunches"]',
 '/images/private.jpg', 0, 1),

('Dubai Luxury Getaway', 'dubai-luxury-getaway',
 (SELECT id FROM tour_categories WHERE slug='international-luxury'), (SELECT id FROM destinations WHERE slug='dubai'),
 285000, 259000, '5 Days / 4 Nights', 'Private', 8, '2027-02-12', '2027-02-16', 'Dubai International Airport', '5-star hotel in Downtown Dubai', 'Private chauffeur and airport transfers', 'Breakfast daily',
 'Skyline suites, a desert safari and a table with a view of the fountain. Dubai at an easy, comfortable pace with a private driver.',
 '["Burj Khalifa At The Top","Desert safari with dinner","Dubai Marina cruise","Old Dubai and gold souk"]',
 '["5-star hotel","Airport transfers","Private chauffeur","Safari and cruise tickets"]',
 '["Flights","Lunches and dinners","Visa"]',
 '/images/cta.jpg', 1, 1),

('Turkey Istanbul and Cappadocia', 'turkey-istanbul-cappadocia',
 (SELECT id FROM tour_categories WHERE slug='international-luxury'), (SELECT id FROM destinations WHERE slug='turkey'),
 345000, NULL, '8 Days / 7 Nights', 'Group', 16, '2027-05-02', '2027-05-09', 'Istanbul Airport', 'Boutique hotels and a cave hotel in Goreme', 'Domestic flight and private coach', 'Breakfast daily',
 'Two cities, one unforgettable trip. Mosques and bazaars in Istanbul, then a sunrise balloon ride over Cappadocia.',
 '["Hagia Sophia and Blue Mosque","Bosphorus cruise","Cappadocia balloon ride","Cave hotel stay"]',
 '["Boutique hotels","Domestic flight","Private coach","Local guide"]',
 '["International flights","Balloon ride","Lunches and dinners"]',
 '/images/bento.jpg', 1, 1),

('Swat Private Escape', 'swat-private-escape',
 (SELECT id FROM tour_categories WHERE slug='cultural-heritage'), (SELECT id FROM destinations WHERE slug='swat'),
 72000, NULL, '4 Days / 3 Nights', 'Private', 6, '2027-08-06', '2027-08-09', 'Islamabad', 'Private river-view cottage', 'Private SUV with driver', 'Breakfast and dinner daily',
 'Buddhist ruins, river-side cottages and long lunches. A private, unhurried look at the cultural side of Swat.',
 '["Butkara Stupa and Swat Museum","Fizagat Park","Local food experience","Private cottage stay"]',
 '["Cottage stay","Private SUV","Breakfast and dinner","Museum entry"]',
 '["Lunches","Personal expenses"]',
 '/images/group.jpg', 0, 1),

('Naran Weekend Group Break', 'naran-weekend-group-break',
 (SELECT id FROM tour_categories WHERE slug='mountain-adventures'), (SELECT id FROM destinations WHERE slug='naran-kaghan'),
 28000, 25000, '3 Days / 2 Nights', 'Group', 22, '2027-03-19', '2027-03-21', 'Lahore', 'Comfortable hotel in Naran', 'Air-conditioned coaster', 'Breakfast and dinner daily',
 'A short, affordable group break to the green valleys, with a long evening by the river.',
 '["Saif-ul-Malook lake","Bonfire evening","Kunhar river walks"]',
 '["Hotel stay","Coaster","Breakfast and dinner"]',
 '["Lunches","Jeep fare"]',
 '/images/family.jpg', 0, 1),

('Dubai Family Holiday', 'dubai-family-holiday',
 (SELECT id FROM tour_categories WHERE slug='family-holidays'), (SELECT id FROM destinations WHERE slug='dubai'),
 225000, 205000, '6 Days / 5 Nights', 'Family', 12, '2027-03-27', '2027-04-01', 'Dubai International Airport', 'Family suite near the Marina', 'Private transfers and tickets', 'Breakfast daily',
 'Theme parks, beaches and a desert evening, with plenty of rest in between. Planned around families with children of all ages.',
 '["Theme park day pass","Dubai Aquarium","Desert safari for families","Beach day at JBR"]',
 '["Family suite","Transfers","Theme park tickets"]',
 '["Flights","Visa","Lunches and dinners"]',
 '/images/family.jpg', 0, 1);

-- ---------- Itineraries ----------
INSERT INTO tour_itineraries (tour_id, day_number, title, description) VALUES
((SELECT id FROM tours WHERE slug='hunza-valley-classic'), 1, 'Islamabad to Besham', 'Leave Islamabad early and join the Karakoram Highway. Lunch by the Indus and overnight in Besham.'),
((SELECT id FROM tours WHERE slug='hunza-valley-classic'), 2, 'Besham to Karimabad', 'A scenic day past Chilas and the Rakaposhi viewpoint into Hunza. Check in with a view of Baltit Fort.'),
((SELECT id FROM tours WHERE slug='hunza-valley-classic'), 3, 'Karimabad and the forts', 'Explore Baltit and Altit forts, the old bazaar and sunset at Eagle Nest.'),
((SELECT id FROM tours WHERE slug='hunza-valley-classic'), 4, 'Attabad and Passu', 'Boat across Attabad Lake, walk the Passu Cones and cross the Hussaini bridge.'),
((SELECT id FROM tours WHERE slug='skardu-deosai-escape'), 1, 'Arrival in Skardu', 'Meet your driver at the airport and settle into your lakeside resort.'),
((SELECT id FROM tours WHERE slug='skardu-deosai-escape'), 2, 'Shangrila and Kachura', 'Slow morning at Shangrila, then Lower Kachura Lake and Skardu bazaar.'),
((SELECT id FROM tours WHERE slug='skardu-deosai-escape'), 3, 'Deosai plains', 'A full day on the Land of Giants at 4,000 metres, with a picnic by Sheosar Lake.'),
((SELECT id FROM tours WHERE slug='fairy-meadows-nanga-parbat'), 1, 'Islamabad to Raikot', 'Drive the KKH to Raikot Bridge and overnight in Chilas.'),
((SELECT id FROM tours WHERE slug='fairy-meadows-nanga-parbat'), 2, 'Jeep and trek to Fairy Meadows', 'Ride the jeep track, then hike to the meadow and settle into your cabin.'),
((SELECT id FROM tours WHERE slug='fairy-meadows-nanga-parbat'), 3, 'Beyal Camp', 'Sunrise on Nanga Parbat, then an optional hike to Beyal Camp.'),
((SELECT id FROM tours WHERE slug='dubai-luxury-getaway'), 1, 'Arrival and Downtown', 'Private transfer to your hotel and an evening at the Dubai Fountain.'),
((SELECT id FROM tours WHERE slug='dubai-luxury-getaway'), 2, 'Skyline and desert', 'Burj Khalifa in the morning and a desert safari with dinner in the evening.'),
((SELECT id FROM tours WHERE slug='dubai-luxury-getaway'), 3, 'Marina and old Dubai', 'A Marina cruise, then the gold souk and abra ride across the creek.');

-- ---------- Reviews (approved, featured ones show on the homepage) ----------
INSERT INTO reviews (tour_id, customer_name, rating, review_text, is_featured, status) VALUES
((SELECT id FROM tours WHERE slug='hunza-valley-classic'), 'Ayesha Malik', 5, 'Every detail was handled. Waking up to Rakaposhi from the hotel window is something I will never forget.', 1, 'approved'),
((SELECT id FROM tours WHERE slug='skardu-deosai-escape'), 'Hamza Raza', 5, 'Deosai felt like another planet. Our driver was patient and the pace was exactly right.', 1, 'approved'),
((SELECT id FROM tours WHERE slug='fairy-meadows-nanga-parbat'), 'Sana Qureshi', 5, 'The hike was worth every step. Sunrise over Nanga Parbat from our cabin was unreal.', 1, 'approved'),
((SELECT id FROM tours WHERE slug='swat-kalam-family-retreat'), 'Usman Tariq', 4, 'Our kids loved the chairlift and the river. Hotels were clean and the team was always reachable.', 1, 'approved'),
((SELECT id FROM tours WHERE slug='hunza-honeymoon-retreat'), 'Zara and Bilal', 5, 'The candlelight dinner and the decoration on arrival made our honeymoon. Truly personal service.', 1, 'approved'),
((SELECT id FROM tours WHERE slug='dubai-luxury-getaway'), 'Fahad Siddiqui', 5, 'Smooth from airport to airport. Hotel, chauffeur and safari were all a step above what we expected.', 1, 'approved'),
((SELECT id FROM tours WHERE slug='turkey-istanbul-cappadocia'), 'Maryam Khan', 5, 'Cappadocia at sunrise was the best morning of my life. The guide knew every corner of Istanbul.', 0, 'approved'),
((SELECT id FROM tours WHERE slug='naran-kaghan-saif-ul-malook'), 'Imran Sheikh', 4, 'Great value, beautiful lake, well organised. We will book again next summer.', 0, 'approved');

-- ---------- Gallery ----------
INSERT INTO gallery_items (title, media_type, media_url, category, is_active) VALUES
('Hunza at first light', 'image', '/images/hero.jpg', 'Domestic Tours', 1),
('Skardu cold desert', 'image', '/images/skardu.jpg', 'Domestic Tours', 1),
('Fairy Meadows', 'image', '/images/fairy-meadows.jpg', 'Domestic Tours', 1),
('Swat valley', 'image', '/images/swat.jpg', 'Domestic Tours', 1),
('Naran Kaghan', 'image', '/images/naran-kaghan.jpg', 'Domestic Tours', 1),
('Dubai skyline', 'image', '/images/cta.jpg', 'International Tours', 1),
('Cappadocia morning', 'image', '/images/bento.jpg', 'International Tours', 1),
('Group journey', 'image', '/images/group.jpg', 'Customer Memories', 1),
('Private escape', 'image', '/images/private.jpg', 'Customer Memories', 1),
('Family holiday', 'image', '/images/family.jpg', 'Customer Memories', 1),
('Honeymoon in the mountains', 'image', '/images/honeymoon.jpg', 'Customer Memories', 1);

-- ---------- Blogs ----------
INSERT IGNORE INTO blogs (title, slug, author_name, featured_image, content, category, meta_title, meta_description, is_published) VALUES
('The best time to visit Hunza Valley', 'best-time-to-visit-hunza',  'Baig Tours', '/images/hero.jpg',
 '<p>Hunza is beautiful all year, but each season feels different. Spring brings apricot blossoms in April, summer is ideal for lakes and treks, and autumn paints the whole valley gold in October.</p><p>If you want fewer crowds and clear skies, aim for late April or the first half of October.</p>',
 'Travel Guides', 'Best time to visit Hunza Valley', 'Spring blossoms, summer treks or autumn gold. Pick the right season for Hunza.', 1),
('Packing list for Fairy Meadows', 'packing-list-fairy-meadows', 'Baig Tours', '/images/fairy-meadows.jpg',
 '<p>Nights are cold even in July. Bring layers, a windproof jacket, sturdy shoes with grip and a small daypack. Keep your main luggage at the base and carry only what you need for the trek.</p>',
 'Travel Tips', 'Fairy Meadows packing list', 'What to pack for the jeep and trek to Fairy Meadows.', 1),
('Five reasons to choose a private tour', 'why-choose-a-private-tour', 'Baig Tours', '/images/private.jpg',
 '<p>Private journeys give you your own pace, your own driver and the freedom to stay longer where you love it. They are ideal for couples, families and anyone who prefers quiet places.</p>',
 'Travel Tips', 'Why choose a private tour', 'Pace, privacy and flexibility. Why private travel feels different.', 1),
('Dubai beyond the skyline', 'dubai-beyond-the-skyline', 'Baig Tours', '/images/cta.jpg',
 '<p>Old Dubai, the creek abras and the spice souk show a quieter side of the city. Pair them with a desert evening and you will have seen both worlds.</p>',
 'Destinations', 'Dubai beyond the skyline', 'Old Dubai, the creek and the desert: a calmer side of the city.', 1);