-- =====================================================================
-- Baig Tours - Database Schema (MySQL 8.0)
-- Prepared by: Seif El-Din Mohamed (Backend Lead, CodeCelix)
-- Verified against SRS & Architecture Decisions
-- =====================================================================

CREATE DATABASE IF NOT EXISTS baig_tours_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE baig_tours_db;

-- 1. Administrators Table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'manager') DEFAULT 'manager',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Destinations Table (Domestic & International)
CREATE TABLE IF NOT EXISTS destinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    country ENUM('Pakistan', 'International') DEFAULT 'Pakistan',
    image_url VARCHAR(255),
    description TEXT,
    is_popular BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tour Categories Table
CREATE TABLE IF NOT EXISTS tour_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(255),
    icon_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Tour Packages Table (Core Entity)
CREATE TABLE IF NOT EXISTS tours (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    category_id INT NULL,
    destination_id INT NULL,
    price DECIMAL(10,2) NOT NULL,
    discount_price DECIMAL(10,2) DEFAULT NULL,
    duration VARCHAR(50) NOT NULL,
    tour_type ENUM('Group', 'Private', 'Family', 'Honeymoon') DEFAULT 'Group',
    available_seats INT DEFAULT 20,
    departure_date DATE NOT NULL,
    return_date DATE NOT NULL,
    pickup_location VARCHAR(150),
    hotel_info VARCHAR(255),
    transport_info VARCHAR(255),
    meals VARCHAR(255),
    description LONGTEXT NOT NULL,
    highlights JSON,
    included JSON,
    excluded JSON,
    faqs JSON,
    featured_image VARCHAR(255) NOT NULL,
    gallery_images JSON,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES tour_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL,
    INDEX idx_tour_dates (departure_date, return_date),
    INDEX idx_tour_featured (is_featured, is_active)
) ENGINE=InnoDB;

-- 5. Day-by-Day Itineraries Table
CREATE TABLE IF NOT EXISTS tour_itineraries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tour_id INT NOT NULL,
    day_number INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    activities JSON,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
    INDEX idx_itinerary_tour (tour_id, day_number)
) ENGINE=InnoDB;

-- 6. Bookings Table (Guest Checkout)
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_code VARCHAR(30) NOT NULL UNIQUE,
    tour_id INT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    email VARCHAR(150) NOT NULL,
    cnic_passport VARCHAR(50) DEFAULT NULL,
    city VARCHAR(80) NOT NULL,
    adults_count INT NOT NULL DEFAULT 1,
    children_count INT DEFAULT 0,
    travel_date DATE NOT NULL,
    special_requests TEXT,
    total_amount DECIMAL(10,2),
    booking_status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    payment_status ENUM('unpaid', 'partially_paid', 'paid') DEFAULT 'unpaid',
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE RESTRICT,
    INDEX idx_booking_status (booking_status),
    INDEX idx_booking_code (booking_code)
) ENGINE=InnoDB;

-- 7. Reviews Table (Public submission + Admin Approval)
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tour_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE,
    INDEX idx_review_status (status, is_featured)
) ENGINE=InnoDB;

-- 8. Standalone Website Gallery
CREATE TABLE IF NOT EXISTS gallery_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150),
    media_type ENUM('image', 'video') DEFAULT 'image',
    media_url VARCHAR(255) NOT NULL,
    category ENUM('Domestic Tours', 'International Tours', 'Customer Memories') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_gallery_cat (category, is_active)
) ENGINE=InnoDB;

-- 9. Travel Blogs Table
CREATE TABLE IF NOT EXISTS blogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    author_name VARCHAR(100) DEFAULT 'Baig Tours',
    featured_image VARCHAR(255),
    content LONGTEXT NOT NULL,
    category VARCHAR(100),
    tags JSON,
    meta_title VARCHAR(150),
    meta_description VARCHAR(255),
    views_count INT DEFAULT 0,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_blog_slug (slug, is_published)
) ENGINE=InnoDB;

-- 10. Contact Inquiries Table
CREATE TABLE IF NOT EXISTS inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(40),
    subject VARCHAR(150),
    message TEXT NOT NULL,
    status ENUM('unread', 'read', 'responded') DEFAULT 'unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_inquiry_status (status)
) ENGINE=InnoDB;

-- 11. Website Global Settings Table
CREATE TABLE IF NOT EXISTS website_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(80) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
