-- Baig Tours reference seed data.
-- Only real destination names and the catalogue's category labels are seeded.
-- No demo tours, fake reviews/bookings, business contact details, or default admin
-- credentials are inserted. Add verified business content through the admin tools.

USE baig_tours_db;

INSERT INTO destinations (name, slug, country, image_url, description, is_popular) VALUES
('Hunza Valley', 'hunza', 'Pakistan', NULL, NULL, 0),
('Skardu', 'skardu', 'Pakistan', NULL, NULL, 0),
('Fairy Meadows', 'fairy-meadows', 'Pakistan', NULL, NULL, 0),
('Swat Valley', 'swat', 'Pakistan', NULL, NULL, 0),
('Naran Kaghan', 'naran-kaghan', 'Pakistan', NULL, NULL, 0),
('Dubai', 'dubai', 'International', NULL, NULL, 0),
('Turkey', 'turkey', 'International', NULL, NULL, 0)
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO tour_categories (name, slug, description, icon_url) VALUES
('Family Tours', 'family-tours', NULL, NULL),
('Honeymoon Tours', 'honeymoon-tours', NULL, NULL),
('Group Tours', 'group-tours', NULL, NULL),
('Corporate Tours', 'corporate-tours', NULL, NULL),
('Domestic Tours', 'domestic-tours', NULL, NULL),
('International Tours', 'international-tours', NULL, NULL),
('Weekend Tours', 'weekend-tours', NULL, NULL),
('Student Tours', 'student-tours', NULL, NULL)
ON DUPLICATE KEY UPDATE name = VALUES(name);
