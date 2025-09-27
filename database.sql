-- Travel Explorer Database Schema
-- SQLite Database Structure

-- Create Destinations Table
CREATE TABLE IF NOT EXISTS destinations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    region TEXT NOT NULL CHECK (region IN ('Asia', 'Europe', 'Americas', 'Africa', 'Oceania')),
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price > 0),
    rating DECIMAL(2,1) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    image_url TEXT,
    featured BOOLEAN DEFAULT 0,
    active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT 'Travel Enthusiast',
    email TEXT NOT NULL DEFAULT 'traveler@example.com',
    phone TEXT,
    date_of_birth DATE,
    total_bookings INTEGER DEFAULT 0,
    destinations_visited INTEGER DEFAULT 0,
    reviews_written INTEGER DEFAULT 0,
    member_since DATE DEFAULT CURRENT_DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    destination_id INTEGER NOT NULL,
    travel_date DATE NOT NULL,
    end_date DATE,
    travelers INTEGER NOT NULL CHECK (travelers > 0),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    notes TEXT,
    total_cost DECIMAL(10,2) NOT NULL,
    booking_reference TEXT UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (destination_id) REFERENCES destinations (id) ON DELETE CASCADE
);

-- Create Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    destination_id INTEGER NOT NULL,
    booking_id INTEGER,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title TEXT NOT NULL,
    comment TEXT,
    helpful_votes INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (destination_id) REFERENCES destinations (id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE SET NULL
);

-- Create Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    color TEXT DEFAULT '#2c5aa0',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create Destination Categories Junction Table
CREATE TABLE IF NOT EXISTS destination_categories (
    destination_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    PRIMARY KEY (destination_id, category_id),
    FOREIGN KEY (destination_id) REFERENCES destinations (id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
);

-- Create Wishlist Table
CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER DEFAULT 1,
    destination_id INTEGER NOT NULL,
    added_date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (destination_id) REFERENCES destinations (id) ON DELETE CASCADE,
    UNIQUE(user_id, destination_id)
);

-- Insert Sample Destinations
INSERT OR IGNORE INTO destinations (name, country, region, description, price, rating, image_url, featured) VALUES
('Bali, Indonesia', 'Indonesia', 'Asia', 'Tropical paradise with stunning beaches, ancient temples, and lush rice terraces. Experience the perfect blend of culture, nature, and relaxation.', 899.99, 4.8, 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400', 1),
('Paris, France', 'France', 'Europe', 'The City of Light awaits with its iconic landmarks, world-class museums, charming cafes, and romantic atmosphere along the Seine.', 1299.99, 4.9, 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=400', 1),
('Tokyo, Japan',