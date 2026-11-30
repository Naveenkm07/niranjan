import Database from 'better-sqlite3';
import path from 'path';
import { MOCK_PARKING_SPACES, MOCK_USER, MOCK_OWNER, MOCK_BOOKINGS } from '@/lib/mockData';

const DB_PATH = path.join(process.cwd(), 'parking.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  initSchema();
  seedIfEmpty();
  return db;
}

function initSchema(): void {
  db!.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('user', 'owner')),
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
      space_id TEXT NOT NULL,
      space_name TEXT NOT NULL,
      vehicle_number TEXT NOT NULL,
      vehicle_type TEXT NOT NULL,
      start_datetime TEXT NOT NULL,
      end_datetime TEXT NOT NULL,
      duration_hours INTEGER NOT NULL,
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
  `);
}

function seedIfEmpty(): void {
  const count = db!.prepare('SELECT COUNT(*) AS c FROM parking_spaces').get() as { c: number };
  if (count.c > 0) return;

  const insertUser = db!.prepare(
    'INSERT OR IGNORE INTO users (id, name, email, phone, type) VALUES (?, ?, ?, ?, ?)'
  );
  insertUser.run(MOCK_USER.id, MOCK_USER.name, MOCK_USER.email, MOCK_USER.phone, MOCK_USER.type);
  insertUser.run(MOCK_OWNER.id, MOCK_OWNER.name, MOCK_OWNER.email, MOCK_OWNER.phone, MOCK_OWNER.type);

  const uniqueOwners = new Map<string, { id: string; name: string; phone: string }>();
  for (const space of MOCK_PARKING_SPACES) {
    if (!uniqueOwners.has(space.ownerId)) {
      uniqueOwners.set(space.ownerId, {
        id: space.ownerId,
        name: space.ownerName,
        phone: space.ownerPhone,
      });
    }
  }
  for (const owner of uniqueOwners.values()) {
    insertUser.run(owner.id, owner.name, `${owner.id.toLowerCase()}@demo.com`, owner.phone, 'owner');
  }

  const insertSpace = db!.prepare(
    `INSERT INTO parking_spaces
      (id, name, area, address, lat, lng, total_slots, available_slots, availability_pct,
       hourly_rate, daily_rate, monthly_rate, vehicle_types, amenities, rating, reviews,
       images, owner_id, owner_name, owner_phone, hours, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const space of MOCK_PARKING_SPACES) {
    insertSpace.run(
      space.id,
      space.name,
      space.area,
      space.address,
      space.lat,
      space.lng,
      space.totalSlots,
      space.availableSlots,
      space.availabilityPct,
      space.hourlyRate,
      space.dailyRate,
      space.monthlyRate,
      JSON.stringify(space.vehicleTypes),
      JSON.stringify(space.amenities),
      space.rating,
      space.reviews,
      JSON.stringify(space.images),
      space.ownerId,
      space.ownerName,
      space.ownerPhone,
      space.hours,
      space.isActive ? 1 : 0
    );
  }

  const insertBooking = db!.prepare(
    `INSERT INTO bookings
      (id, space_id, space_name, vehicle_number, vehicle_type, start_datetime, end_datetime,
       duration_hours, total_price, hourly_rate, payment_method, status, qr_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const b of MOCK_BOOKINGS) {
    insertBooking.run(
      b.id,
      b.spaceId,
      b.spaceName,
      b.vehicleNumber,
      b.vehicleType,
      b.startDatetime.toISOString(),
      b.endDatetime.toISOString(),
      b.durationHours,
      b.totalPrice,
      b.hourlyRate,
      b.paymentMethod,
      b.status,
      b.qrCode,
      b.createdAt.toISOString()
    );
  }
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}

export interface ParkingSpaceRow {
  id: string;
  name: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  total_slots: number;
  available_slots: number;
  availability_pct: number;
  hourly_rate: number;
  daily_rate: number;
  monthly_rate: number;
  vehicle_types: string;
  amenities: string;
  rating: number;
  reviews: number;
  images: string;
  owner_id: string;
  owner_name: string;
  owner_phone: string;
  hours: string;
  is_active: number;
}

export function getAllParkingSpaces(): ParkingSpaceRow[] {
  return getDb().prepare('SELECT * FROM parking_spaces WHERE is_active = 1').all() as ParkingSpaceRow[];
}

export function getParkingSpacesByArea(area: string): ParkingSpaceRow[] {
  return getDb()
    .prepare('SELECT * FROM parking_spaces WHERE is_active = 1 AND area = ?')
    .all(area) as ParkingSpaceRow[];
}

export function getParkingSpaceById(id: string): ParkingSpaceRow | null {
  return (
    (getDb().prepare('SELECT * FROM parking_spaces WHERE id = ?').get(id) as ParkingSpaceRow) ||
    null
  );
}
