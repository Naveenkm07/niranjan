import initSqlJs from 'sql.js';
import path from 'path';
import fs from 'fs';
import { MOCK_PARKING_SPACES, MOCK_USER, MOCK_OWNER, MOCK_BOOKINGS } from '@/lib/mockData';

const DB_PATH = path.join(process.cwd(), 'parking.db');

let SQL: any = null;
let db: any = null;

async function getSQL(): Promise<any> {
  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: (file: string) => path.join(process.cwd(), 'public', file),
    });
  }
  return SQL;
}

export async function getDb(): Promise<any> {
  if (db) return db;

  const SqlFactory = await getSQL();
  let instance: any;
  let needsSeed = false;

  if (fs.existsSync(DB_PATH)) {
    const filebuffer = fs.readFileSync(DB_PATH);
    instance = new SqlFactory.Database(filebuffer);

    const tableExists = instance
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='parking_spaces'"
      )
      .get();
    if (!tableExists || !tableExists.name) {
      needsSeed = true;
    } else {
      const count = instance
        .prepare('SELECT COUNT(*) AS c FROM parking_spaces')
        .get() as { c: number };
      if (count.c === 0) {
        needsSeed = true;
      } else {
        const hasBadData = instance
          .prepare("SELECT COUNT(*) AS c FROM parking_spaces WHERE images IS NULL OR images = '' OR images = '[]' OR hourly_rate IS NULL OR hourly_rate = 0")
          .get() as { c: number };
        if (hasBadData.c > 0) needsSeed = true;
      }
    }
  } else {
    instance = new SqlFactory.Database();
    needsSeed = true;
  }

  if (needsSeed) {
    initSchema(instance);
    seedIfEmpty(instance);
    saveDb(instance);
  }

  db = instance;
  return db;
}

function saveDb(instance: any): void {
  try {
    const data = instance.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  } catch {}
}

export async function closeDb(): Promise<void> {
  if (db) {
    saveDb(db);
    db = null;
  }
}

function initSchema(instance: any): void {
  instance.exec(`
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

function seedIfEmpty(instance: any): void {
  instance.exec('DELETE FROM bookings');
  instance.exec('DELETE FROM parking_spaces');
  instance.exec('DELETE FROM users');

  const insertUser = instance.prepare(
    'INSERT OR IGNORE INTO users (id, name, email, phone, type) VALUES (?, ?, ?, ?, ?)'
  );
  const execUser = (id: string, name: string, email: string, phone: string, type: string) => {
    insertUser.bind([id, name, email, phone, type]);
    insertUser.step();
    insertUser.reset();
  };
  execUser(MOCK_USER.id, MOCK_USER.name, MOCK_USER.email, MOCK_USER.phone, MOCK_USER.type);
  execUser(MOCK_OWNER.id, MOCK_OWNER.name, MOCK_OWNER.email, MOCK_OWNER.phone, MOCK_OWNER.type);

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
    execUser(owner.id, owner.name, `${owner.id.toLowerCase()}@demo.com`, owner.phone, 'owner');
  }
  insertUser.free();

  const insertSpace = instance.prepare(
    `INSERT INTO parking_spaces
      (id, name, area, address, lat, lng, total_slots, available_slots, availability_pct,
       hourly_rate, daily_rate, monthly_rate, vehicle_types, amenities, rating, reviews,
       images, owner_id, owner_name, owner_phone, hours, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const execSpace = (space: (typeof MOCK_PARKING_SPACES)[number]) => {
    insertSpace.bind([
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
      space.isActive ? 1 : 0,
    ]);
    insertSpace.step();
    insertSpace.reset();
  };

  for (const space of MOCK_PARKING_SPACES) {
    execSpace(space);
  }
  insertSpace.free();

  const insertBooking = instance.prepare(
    `INSERT INTO bookings
      (id, space_id, space_name, vehicle_number, vehicle_type, start_datetime, end_datetime,
       duration_hours, total_price, hourly_rate, payment_method, status, qr_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const execBooking = (b: (typeof MOCK_BOOKINGS)[number]) => {
    insertBooking.bind([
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
      b.createdAt.toISOString(),
    ]);
    insertBooking.step();
    insertBooking.reset();
  };

  for (const b of MOCK_BOOKINGS) {
    execBooking(b);
  }
  insertBooking.free();

  saveDb(instance);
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

function rowToParkingSpaceRow(obj: Record<string, unknown>): ParkingSpaceRow {
  return {
    id: obj.id as string,
    name: obj.name as string,
    area: obj.area as string,
    address: obj.address as string,
    lat: obj.lat as number,
    lng: obj.lng as number,
    total_slots: obj.total_slots as number,
    available_slots: obj.available_slots as number,
    availability_pct: obj.availability_pct as number,
    hourly_rate: obj.hourly_rate as number,
    daily_rate: obj.daily_rate as number,
    monthly_rate: obj.monthly_rate as number,
    vehicle_types: obj.vehicle_types as string,
    amenities: obj.amenities as string,
    rating: obj.rating as number,
    reviews: obj.reviews as number,
    images: obj.images as string,
    owner_id: obj.owner_id as string,
    owner_name: obj.owner_name as string,
    owner_phone: obj.owner_phone as string,
    hours: obj.hours as string,
    is_active: obj.is_active as number,
  };
}

function queryAll(instance: any, sql: string, params?: unknown[]): Record<string, unknown>[] {
  const stmt = instance.prepare(sql);
  if (params) stmt.bind(params);
  const rows: Record<string, unknown>[] = [];
  while (stmt.step()) {
    rows.push(stmt.get() as Record<string, unknown>);
  }
  stmt.free();
  return rows;
}

function queryOne(instance: any, sql: string, params?: unknown[]): Record<string, unknown> | null {
  const stmt = instance.prepare(sql);
  if (params) stmt.bind(params);
  let row: Record<string, unknown> | null = null;
  if (stmt.step()) {
    row = stmt.get() as Record<string, unknown>;
  }
  stmt.free();
  return row;
}

export async function getAllParkingSpaces(): Promise<ParkingSpaceRow[]> {
  const instance = await getDb();
  const rows = queryAll(instance, 'SELECT * FROM parking_spaces WHERE is_active = 1');
  return rows.map(rowToParkingSpaceRow);
}

export async function getParkingSpacesByArea(area: string): Promise<ParkingSpaceRow[]> {
  const instance = await getDb();
  const rows = queryAll(instance, 'SELECT * FROM parking_spaces WHERE is_active = 1 AND area = ?', [area]);
  return rows.map(rowToParkingSpaceRow);
}

export async function getParkingSpaceById(id: string): Promise<ParkingSpaceRow | null> {
  const instance = await getDb();
  const row = queryOne(instance, 'SELECT * FROM parking_spaces WHERE id = ?', [id]);
  return row ? rowToParkingSpaceRow(row) : null;
}
