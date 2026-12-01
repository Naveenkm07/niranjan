-- Parking Finder SQL Schema
-- Run against SQLite: sqlite3 parking.db < schema.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('user', 'owner')),
  password TEXT,
  avatar TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS parking_spaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  total_slots INTEGER NOT NULL,
  available_slots INTEGER NOT NULL,
  availability_pct INTEGER NOT NULL,
  hourly_rate INTEGER NOT NULL,
  daily_rate INTEGER NOT NULL,
  monthly_rate INTEGER NOT NULL,
  vehicle_types TEXT NOT NULL,
  amenities TEXT NOT NULL,
  rating REAL NOT NULL,
  reviews INTEGER NOT NULL,
  images TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  owner_phone TEXT NOT NULL,
  hours TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  space_id TEXT NOT NULL,
  space_name TEXT NOT NULL,
  vehicle_number TEXT NOT NULL,
  vehicle_type TEXT NOT NULL,
  start_datetime TEXT NOT NULL,
  end_datetime TEXT NOT NULL,
  duration_hours REAL NOT NULL,
  total_price INTEGER NOT NULL,
  hourly_rate INTEGER NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'card', 'wallet')),
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'active', 'completed', 'cancelled')),
  qr_code TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (space_id) REFERENCES parking_spaces(id)
);

CREATE INDEX IF NOT EXISTS idx_parking_spaces_area ON parking_spaces(area);
CREATE INDEX IF NOT EXISTS idx_parking_spaces_owner ON parking_spaces(owner_id);
CREATE INDEX IF NOT EXISTS idx_bookings_space ON bookings(space_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
