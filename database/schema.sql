CREATE DATABASE IF NOT EXISTS WARDROBE CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE WARDROBE;


CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    location VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    icon VARCHAR(50)
);

INSERT IGNORE INTO categories (id, name, icon) VALUES
    (1,'Tops','shirt'),(2,'Bottoms','pants'),(3,'Shoes','shoes'),
    (4,'Outerwear','jacket'),(5,'Accessories','watch'),(6,'Dresses','dress'),(7,'Activewear','sport');

CREATE TABLE IF NOT EXISTS clothing_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    category_id INT NOT NULL,
    color VARCHAR(50),
    fabric VARCHAR(100),
    brand VARCHAR(100),
    season ENUM('spring','summer','autumn','winter','all') DEFAULT 'all',
    occasion ENUM('casual','formal','sport','party','work') DEFAULT 'casual',
    image_url TEXT,
    notes TEXT,
    is_favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS outfits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(150),
    occasion ENUM('casual','formal','sport','party','work') DEFAULT 'casual',
    season ENUM('spring','summer','autumn','winter','all') DEFAULT 'all',
    ai_generated BOOLEAN DEFAULT FALSE,
    weather_condition VARCHAR(50),
    temperature_min INT,
    temperature_max INT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS outfit_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    outfit_id INT NOT NULL,
    clothing_item_id INT NOT NULL,
    FOREIGN KEY (outfit_id) REFERENCES outfits(id) ON DELETE CASCADE,
    FOREIGN KEY (clothing_item_id) REFERENCES clothing_items(id) ON DELETE CASCADE,
    UNIQUE KEY unique_outfit_item (outfit_id, clothing_item_id)
);

CREATE TABLE IF NOT EXISTS outfit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    outfit_id INT NOT NULL,
    worn_on DATE NOT NULL,
    weather_temp INT,
    weather_condition VARCHAR(50),
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (outfit_id) REFERENCES outfits(id) ON DELETE CASCADE
);


-- Only run if upgrading from old schema:
-- ALTER TABLE clothing_items ADD COLUMN IF NOT EXISTS fabric VARCHAR(100) AFTER color;
