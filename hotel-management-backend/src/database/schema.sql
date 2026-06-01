-- Hotel Management System Database Schema

-- Drop tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS billing CASCADE;
DROP TABLE IF EXISTS kot_items CASCADE;
DROP TABLE IF EXISTS kot CASCADE;
DROP TABLE IF EXISTS menu_items CASCADE;
DROP TABLE IF EXISTS inventory CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'user', 'manager', 'staff', 'receptionist')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms table
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    room_number VARCHAR(20) UNIQUE NOT NULL,
    room_type VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    floor VARCHAR(20),
    capacity INTEGER DEFAULT 1,
    amenities TEXT[],
    description TEXT,
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance', 'reserved')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    booking_id VARCHAR(50) UNIQUE NOT NULL,
    guest_name VARCHAR(255) NOT NULL,
    guest_phone VARCHAR(20) NOT NULL,
    guest_id_type VARCHAR(50) NOT NULL CHECK (guest_id_type IN ('passport', 'license', 'nagarikta', 'rastriya_parichaya')),
    guest_id_number VARCHAR(100) NOT NULL,
    room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    actual_check_in TIMESTAMP,
    actual_check_out TIMESTAMP,
    number_of_guests INTEGER DEFAULT 1,
    special_requests TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled')),
    total_amount DECIMAL(10, 2),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Menu Items table
CREATE TABLE menu_items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    available BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- KOT (Kitchen Order Ticket) table
CREATE TABLE kot (
    id SERIAL PRIMARY KEY,
    kot_number VARCHAR(50) UNIQUE NOT NULL,
    room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
    guest_type VARCHAR(20) DEFAULT 'booking' CHECK (guest_type IN ('booking', 'walkin')),
    walkin_name VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'completed', 'cancelled')),
    total_amount DECIMAL(10, 2),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- KOT Items table
CREATE TABLE kot_items (
    id SERIAL PRIMARY KEY,
    kot_id INTEGER REFERENCES kot(id) ON DELETE CASCADE,
    menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE SET NULL,
    item_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventory table
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    quantity INTEGER NOT NULL DEFAULT 0,
    min_stock_level INTEGER DEFAULT 0,
    unit VARCHAR(50),
    status VARCHAR(20) DEFAULT 'good' CHECK (status IN ('good', 'low', 'out-of-stock')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Billing table
CREATE TABLE billing (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
    kot_id INTEGER REFERENCES kot(id) ON DELETE SET NULL,
    room_charges DECIMAL(10, 2) DEFAULT 0,
    service_charges DECIMAL(10, 2) DEFAULT 0,
    kot_charges DECIMAL(10, 2) DEFAULT 0,
    tax DECIMAL(10, 2) DEFAULT 0,
    discount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) CHECK (payment_method IN ('cash', 'card', 'upi', 'netbanking')),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'partial', 'refunded')),
    transaction_id VARCHAR(100),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(check_in, check_out);
CREATE INDEX idx_kot_status ON kot(status);
CREATE INDEX idx_inventory_status ON inventory(status);
CREATE INDEX idx_billing_status ON billing(payment_status);
CREATE INDEX idx_billing_kot_id ON billing(kot_id);
CREATE INDEX idx_users_email ON users(email);

-- Create default admin user (password: admin123 - hashed)
INSERT INTO users (name, email, password, phone, role) 
VALUES ('Admin User', 'admin@hotel.com', '$2a$10$fG3eWNhmr26pJd.jJMH1vONyR222IT8OQnMD32Kvxd4u86RBXqa/q', '1234567890', 'admin');

-- Insert sample menu items
INSERT INTO menu_items (name, category, price, description) VALUES
('Chicken Biryani', 'Main Course', 300, 'Delicious chicken biryani'),
('Paneer Butter Masala', 'Main Course', 250, 'Creamy paneer curry'),
('Veg Fried Rice', 'Rice', 180, 'Fried rice with vegetables'),
('Tandoori Chicken', 'Main Course', 350, 'Grilled chicken with spices'),
('Dal Makhani', 'Main Course', 200, 'Black lentils in creamy gravy'),
('Cold Coffee', 'Beverages', 120, 'Chilled coffee'),
('Masala Tea', 'Beverages', 50, 'Indian spiced tea'),
('Fruit Salad', 'Desserts', 150, 'Fresh fruit salad');

-- Insert sample rooms
INSERT INTO rooms (room_number, room_type, price, floor, capacity, amenities, description, status) VALUES
('101', 'Single', 2000, '1st Floor', 1, ARRAY['AC', 'TV', 'WiFi'], 'Comfortable single room', 'available'),
('102', 'Double', 3500, '1st Floor', 2, ARRAY['AC', 'TV', 'WiFi', 'Mini Bar'], 'Spacious double room', 'available'),
('201', 'Suite', 5000, '2nd Floor', 2, ARRAY['AC', 'TV', 'WiFi', 'Mini Bar', 'Balcony'], 'Luxury suite', 'available'),
('202', 'Deluxe', 4000, '2nd Floor', 2, ARRAY['AC', 'TV', 'WiFi', 'Mini Bar'], 'Deluxe room', 'available'),
('301', 'Single', 2000, '3rd Floor', 1, ARRAY['AC', 'TV', 'WiFi'], 'Comfortable single room', 'available');

-- Insert sample inventory items
INSERT INTO inventory (item_name, category, quantity, min_stock_level, unit, status) VALUES
('Towels', 'Linen', 50, 20, 'pieces', 'good'),
('Bed Sheets', 'Linen', 30, 30, 'pieces', 'good'),
('Pillows', 'Linen', 60, 25, 'pieces', 'good'),
('Shampoo Bottles', 'Toiletries', 100, 50, 'bottles', 'good'),
('Soap Bars', 'Toiletries', 80, 40, 'pieces', 'good'),
('Toilet Paper', 'Toiletries', 120, 60, 'rolls', 'good');
