import initSqlJs, { Database, SqlJsStatic, SqlValue } from 'sql.js';
import path from 'path';
import fs from 'fs';
import { MOCK_PARKING_SPACES, MOCK_USER, MOCK_OWNER, MOCK_BOOKINGS } from '@/lib/mockData';

const DB_PATH = path.join(process.cwd(), 'parking.db');

const globalForDb = globalThis as unknown as {
  __parkingSqlJs?: SqlJsStatic;
  __parkingDb?: Database | null;
};

async function getSQL(): Promise<SqlJsStatic> {
  if (!globalForDb.__parkingSqlJs) {
    globalForDb.__parkingSqlJs = await initSqlJs({
      locateFile: (file: string) => path.join(process.cwd(), 'public', file),
    });
  }
  return globalForDb.__parkingSqlJs;
}

function queryAll(instance: Database, sql: string, params?: SqlValue[]): Record<string, SqlValue>[] {
  const stmt = instance.prepare(sql);
  if (params && params.length > 0) stmt.bind(params);
  const rows: Record<string, SqlValue>[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(instance: Database, sql: string, params?: SqlValue[]): Record<string, SqlValue> | null {
  const stmt = instance.prepare(sql);
  if (params && params.length > 0) stmt.bind(params);
  let row: Record<string, SqlValue> | null = null;
  if (stmt.step()) {
    row = stmt.getAsObject();
  }
  stmt.free();
  return row;
}

function ensureMigrations(instance: Database): void {
  const userCols = queryAll(instance, 'PRAGMA table_info(users)');
  if (userCols.length > 0 && !userCols.some((c) => c.name === 'password')) {
    instance.exec('ALTER TABLE users ADD COLUMN password TEXT');
  }

  const bookingCols = queryAll(instance, 'PRAGMA table_info(bookings)');
  if (bookingCols.length > 0 && !bookingCols.some((c) => c.name === 'user_id')) {
    instance.exec('ALTER TABLE bookings ADD COLUMN user_id TEXT');
    instance.exec('CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id)');
  }
}

export async function getDb(): Promise<Database> {
  if (globalForDb.__parkingDb) {
    if (fs.existsSync(DB_PATH)) {
      const legacyRow = queryOne(
        globalForDb.__parkingDb,
        "SELECT COUNT(*) AS c FROM parking_spaces WHERE id = 'PS001' AND (images LIKE '%placeholder.svg%' OR images NOT LIKE '%/images/%')"
      );
      if (Number(legacyRow?.c ?? 0) === 0) {
        return globalForDb.__parkingDb;
      }
    }
    globalForDb.__parkingDb.close();
    globalForDb.__parkingDb = null;
  }

  const SqlFactory = await getSQL();
  let instance: Database;
  let needsSeed = false;

  if (fs.existsSync(DB_PATH)) {
    const filebuffer = fs.readFileSync(DB_PATH);
    instance = new SqlFactory.Database(filebuffer);

    const tableExists = queryOne(
      instance,
      "SELECT name FROM sqlite_master WHERE type='table' AND name='parking_spaces'"
    );
    if (!tableExists || !tableExists.name) {
      needsSeed = true;
    } else {
      ensureMigrations(instance);
      const countRow = queryOne(instance, 'SELECT COUNT(*) AS c FROM parking_spaces');
      const count = Number(countRow?.c ?? 0);
      if (count === 0) {
        needsSeed = true;
      } else {
        const badDataRow = queryOne(
          instance,
          "SELECT COUNT(*) AS c FROM parking_spaces WHERE images IS NULL OR images = '' OR images = '[]' OR hourly_rate IS NULL OR hourly_rate = 0 OR (id = 'PS001' AND images NOT LIKE '%/images/%')"
        );
        if (Number(badDataRow?.c ?? 0) > 0) {
          needsSeed = true;
        }
      }
    }
  } else {
    instance = new SqlFactory.Database();
    needsSeed = true;
  }

  if (needsSeed) {
    initSchema(instance);
    ensureMigrations(instance);
    seedIfEmpty(instance);
    saveDb(instance);
  } else {
    saveDb(instance);
  }

  globalForDb.__parkingDb = instance;
  return instance;
}

function saveDb(instance: Database): void {
  try {
    const data = instance.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  } catch (err) {
    console.error('Failed to save SQLite database:', err);
  }
}

export async function closeDb(): Promise<void> {
  if (globalForDb.__parkingDb) {
    saveDb(globalForDb.__parkingDb);
    globalForDb.__parkingDb.close();
    globalForDb.__parkingDb = null;
  }
}

function initSchema(instance: Database): void {
  instance.exec(`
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
  `);
}

function seedIfEmpty(instance: Database): void {
  instance.exec('DELETE FROM bookings');
  instance.exec('DELETE FROM parking_spaces');
  instance.exec('DELETE FROM users');

  const insertUser = instance.prepare(
    'INSERT OR IGNORE INTO users (id, name, email, phone, type, password) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const execUser = (
    id: string,
    name: string,
    email: string,
    phone: string,
    type: string,
    password = 'password123'
  ) => {
    insertUser.bind([id, name, email, phone, type, password]);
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

  for (const space of MOCK_PARKING_SPACES) {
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
  }
  insertSpace.free();

  const insertBooking = instance.prepare(
    `INSERT INTO bookings
      (id, user_id, space_id, space_name, vehicle_number, vehicle_type, start_datetime, end_datetime,
       duration_hours, total_price, hourly_rate, payment_method, status, qr_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const b of MOCK_BOOKINGS) {
    insertBooking.bind([
      b.id,
      b.userId || MOCK_USER.id,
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
  }
  insertBooking.free();

  saveDb(instance);
}

export interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'user' | 'owner';
  password?: string | null;
  avatar?: string | null;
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

export interface BookingRow {
  id: string;
  user_id: string | null;
  space_id: string;
  space_name: string;
  vehicle_number: string;
  vehicle_type: string;
  start_datetime: string;
  end_datetime: string;
  duration_hours: number;
  total_price: number;
  hourly_rate: number;
  payment_method: string;
  status: string;
  qr_code: string;
  created_at: string;
}

function rowToUserRow(obj: Record<string, SqlValue>): UserRow {
  return {
    id: String(obj.id ?? ''),
    name: String(obj.name ?? ''),
    email: String(obj.email ?? ''),
    phone: String(obj.phone ?? ''),
    type: (obj.type === 'owner' ? 'owner' : 'user'),
    password: obj.password ? String(obj.password) : null,
    avatar: obj.avatar ? String(obj.avatar) : null,
  };
}

function rowToParkingSpaceRow(obj: Record<string, SqlValue>): ParkingSpaceRow {
  return {
    id: String(obj.id ?? ''),
    name: String(obj.name ?? ''),
    area: String(obj.area ?? ''),
    address: String(obj.address ?? ''),
    lat: Number(obj.lat ?? 0),
    lng: Number(obj.lng ?? 0),
    total_slots: Number(obj.total_slots ?? 0),
    available_slots: Number(obj.available_slots ?? 0),
    availability_pct: Number(obj.availability_pct ?? 0),
    hourly_rate: Number(obj.hourly_rate ?? 0),
    daily_rate: Number(obj.daily_rate ?? 0),
    monthly_rate: Number(obj.monthly_rate ?? 0),
    vehicle_types: String(obj.vehicle_types ?? '[]'),
    amenities: String(obj.amenities ?? '[]'),
    rating: Number(obj.rating ?? 0),
    reviews: Number(obj.reviews ?? 0),
    images: String(obj.images ?? '["/placeholder.svg"]'),
    owner_id: String(obj.owner_id ?? ''),
    owner_name: String(obj.owner_name ?? ''),
    owner_phone: String(obj.owner_phone ?? ''),
    hours: String(obj.hours ?? '24/7'),
    is_active: Number(obj.is_active ?? 1),
  };
}

function rowToBookingRow(obj: Record<string, SqlValue>): BookingRow {
  return {
    id: String(obj.id ?? ''),
    user_id: obj.user_id ? String(obj.user_id) : null,
    space_id: String(obj.space_id ?? ''),
    space_name: String(obj.space_name ?? ''),
    vehicle_number: String(obj.vehicle_number ?? ''),
    vehicle_type: String(obj.vehicle_type ?? 'car'),
    start_datetime: String(obj.start_datetime ?? ''),
    end_datetime: String(obj.end_datetime ?? ''),
    duration_hours: Number(obj.duration_hours ?? 1),
    total_price: Number(obj.total_price ?? 0),
    hourly_rate: Number(obj.hourly_rate ?? 0),
    payment_method: String(obj.payment_method ?? 'upi'),
    status: String(obj.status ?? 'confirmed'),
    qr_code: String(obj.qr_code ?? ''),
    created_at: String(obj.created_at ?? ''),
  };
}

// --- Users ---

export async function getUserByEmail(email: string): Promise<UserRow | null> {
  const instance = await getDb();
  const row = queryOne(instance, 'SELECT * FROM users WHERE LOWER(email) = LOWER(?)', [email.trim()]);
  return row ? rowToUserRow(row) : null;
}

export async function getUserById(id: string): Promise<UserRow | null> {
  const instance = await getDb();
  const row = queryOne(instance, 'SELECT * FROM users WHERE id = ?', [id]);
  return row ? rowToUserRow(row) : null;
}

export async function createUser(user: UserRow & { password?: string }): Promise<UserRow> {
  const instance = await getDb();
  instance.run(
    'INSERT INTO users (id, name, email, phone, type, password) VALUES (?, ?, ?, ?, ?, ?)',
    [user.id, user.name, user.email.toLowerCase(), user.phone, user.type, user.password || 'password123']
  );
  saveDb(instance);
  return { ...user, email: user.email.toLowerCase() };
}

export async function updateUserRecord(
  id: string,
  updates: Partial<Pick<UserRow, 'name' | 'email' | 'phone' | 'type'>>
): Promise<UserRow | null> {
  const instance = await getDb();
  const existing = await getUserById(id);
  if (!existing) return null;

  const next = {
    name: updates.name ?? existing.name,
    email: (updates.email ?? existing.email).toLowerCase(),
    phone: updates.phone ?? existing.phone,
    type: updates.type ?? existing.type,
  };

  instance.run(
    'UPDATE users SET name = ?, email = ?, phone = ?, type = ? WHERE id = ?',
    [next.name, next.email, next.phone, next.type, id]
  );
  saveDb(instance);
  return { ...existing, ...next };
}

// --- Parking Spaces ---

export async function getAllParkingSpaces(includeInactive = false): Promise<ParkingSpaceRow[]> {
  const instance = await getDb();
  const sql = includeInactive
    ? 'SELECT * FROM parking_spaces'
    : 'SELECT * FROM parking_spaces WHERE is_active = 1';
  const rows = queryAll(instance, sql);
  return rows.map(rowToParkingSpaceRow);
}

export async function getParkingSpacesByArea(area: string): Promise<ParkingSpaceRow[]> {
  const instance = await getDb();
  const rows = queryAll(
    instance,
    'SELECT * FROM parking_spaces WHERE is_active = 1 AND LOWER(area) LIKE LOWER(?)',
    [`%${area}%`]
  );
  return rows.map(rowToParkingSpaceRow);
}

export async function getParkingSpaceById(id: string): Promise<ParkingSpaceRow | null> {
  const instance = await getDb();
  const row = queryOne(instance, 'SELECT * FROM parking_spaces WHERE id = ?', [id]);
  return row ? rowToParkingSpaceRow(row) : null;
}

export async function getParkingSpacesByOwner(ownerId: string): Promise<ParkingSpaceRow[]> {
  const instance = await getDb();
  const rows = queryAll(instance, 'SELECT * FROM parking_spaces WHERE owner_id = ?', [ownerId]);
  return rows.map(rowToParkingSpaceRow);
}

export async function createParkingSpace(space: ParkingSpaceRow): Promise<ParkingSpaceRow> {
  const instance = await getDb();
  // Ensure owner exists to satisfy foreign key
  const owner = await getUserById(space.owner_id);
  if (!owner) {
    instance.run(
      'INSERT OR IGNORE INTO users (id, name, email, phone, type, password) VALUES (?, ?, ?, ?, ?, ?)',
      [space.owner_id, space.owner_name, `${space.owner_id.toLowerCase()}@demo.com`, space.owner_phone || '+91 9876543210', 'owner', 'password123']
    );
  }

  instance.run(
    `INSERT INTO parking_spaces
      (id, name, area, address, lat, lng, total_slots, available_slots, availability_pct,
       hourly_rate, daily_rate, monthly_rate, vehicle_types, amenities, rating, reviews,
       images, owner_id, owner_name, owner_phone, hours, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      space.id,
      space.name,
      space.area,
      space.address,
      space.lat,
      space.lng,
      space.total_slots,
      space.available_slots,
      space.availability_pct,
      space.hourly_rate,
      space.daily_rate,
      space.monthly_rate,
      space.vehicle_types,
      space.amenities,
      space.rating,
      space.reviews,
      space.images,
      space.owner_id,
      space.owner_name,
      space.owner_phone,
      space.hours,
      space.is_active,
    ]
  );
  saveDb(instance);
  return space;
}

export async function updateParkingSpace(
  id: string,
  updates: Partial<ParkingSpaceRow>
): Promise<ParkingSpaceRow | null> {
  const instance = await getDb();
  const existing = await getParkingSpaceById(id);
  if (!existing) return null;

  const totalSlots = updates.total_slots ?? existing.total_slots;
  const availableSlots = Math.min(
    totalSlots,
    Math.max(0, updates.available_slots ?? existing.available_slots)
  );
  const availabilityPct = totalSlots > 0 ? Math.round((availableSlots / totalSlots) * 100) : 0;
  const hourlyRate = updates.hourly_rate ?? existing.hourly_rate;

  const merged: ParkingSpaceRow = {
    ...existing,
    ...updates,
    total_slots: totalSlots,
    available_slots: availableSlots,
    availability_pct: availabilityPct,
    hourly_rate: hourlyRate,
    daily_rate: updates.daily_rate ?? hourlyRate * 8,
    monthly_rate: updates.monthly_rate ?? hourlyRate * 180,
  };

  instance.run(
    `UPDATE parking_spaces SET
       name = ?, area = ?, address = ?, lat = ?, lng = ?,
       total_slots = ?, available_slots = ?, availability_pct = ?,
       hourly_rate = ?, daily_rate = ?, monthly_rate = ?,
       vehicle_types = ?, amenities = ?, hours = ?, is_active = ?
     WHERE id = ?`,
    [
      merged.name,
      merged.area,
      merged.address,
      merged.lat,
      merged.lng,
      merged.total_slots,
      merged.available_slots,
      merged.availability_pct,
      merged.hourly_rate,
      merged.daily_rate,
      merged.monthly_rate,
      merged.vehicle_types,
      merged.amenities,
      merged.hours,
      merged.is_active,
      id,
    ]
  );
  saveDb(instance);
  return merged;
}

export async function deleteParkingSpace(id: string): Promise<boolean> {
  const instance = await getDb();
  instance.run('DELETE FROM bookings WHERE space_id = ?', [id]);
  instance.run('DELETE FROM parking_spaces WHERE id = ?', [id]);
  saveDb(instance);
  return true;
}

// --- Bookings ---

export async function getAllBookings(): Promise<BookingRow[]> {
  const instance = await getDb();
  const rows = queryAll(instance, 'SELECT * FROM bookings ORDER BY created_at DESC');
  return rows.map(rowToBookingRow);
}

export async function getBookingsByUser(userId: string): Promise<BookingRow[]> {
  const instance = await getDb();
  const rows = queryAll(
    instance,
    'SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );
  return rows.map(rowToBookingRow);
}

export async function getBookingsByOwner(ownerId: string): Promise<BookingRow[]> {
  const instance = await getDb();
  const rows = queryAll(
    instance,
    `SELECT b.* FROM bookings b
     INNER JOIN parking_spaces s ON b.space_id = s.id
     WHERE s.owner_id = ?
     ORDER BY b.created_at DESC`,
    [ownerId]
  );
  return rows.map(rowToBookingRow);
}

export async function getBookingById(id: string): Promise<BookingRow | null> {
  const instance = await getDb();
  const row = queryOne(instance, 'SELECT * FROM bookings WHERE id = ?', [id]);
  return row ? rowToBookingRow(row) : null;
}

export async function createBookingRecord(booking: BookingRow): Promise<BookingRow> {
  const instance = await getDb();
  const space = await getParkingSpaceById(booking.space_id);
  if (!space) {
    throw new Error('Parking space not found');
  }
  if (space.is_active !== 1) {
    throw new Error('This parking space is currently inactive');
  }
  if (space.available_slots <= 0) {
    throw new Error('No slots available at this parking space');
  }

  instance.run(
    `INSERT INTO bookings
      (id, user_id, space_id, space_name, vehicle_number, vehicle_type, start_datetime, end_datetime,
       duration_hours, total_price, hourly_rate, payment_method, status, qr_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      booking.id,
      booking.user_id,
      booking.space_id,
      booking.space_name,
      booking.vehicle_number,
      booking.vehicle_type,
      booking.start_datetime,
      booking.end_datetime,
      booking.duration_hours,
      booking.total_price,
      booking.hourly_rate,
      booking.payment_method,
      booking.status,
      booking.qr_code,
      booking.created_at,
    ]
  );

  const nextAvailable = Math.max(0, space.available_slots - 1);
  const nextPct = space.total_slots > 0 ? Math.round((nextAvailable / space.total_slots) * 100) : 0;
  instance.run(
    'UPDATE parking_spaces SET available_slots = ?, availability_pct = ? WHERE id = ?',
    [nextAvailable, nextPct, space.id]
  );

  saveDb(instance);
  return booking;
}

export async function updateBookingRecord(
  id: string,
  updates: Partial<Pick<BookingRow, 'vehicle_number' | 'vehicle_type' | 'start_datetime' | 'end_datetime' | 'duration_hours' | 'total_price' | 'status'>>
): Promise<BookingRow | null> {
  const instance = await getDb();
  const existing = await getBookingById(id);
  if (!existing) return null;

  const wasHoldingSlot = existing.status === 'confirmed' || existing.status === 'active';
  const nextStatus = updates.status ?? existing.status;
  const willReleaseSlot =
    wasHoldingSlot && (nextStatus === 'cancelled' || nextStatus === 'completed');

  const merged: BookingRow = {
    ...existing,
    ...updates,
    status: nextStatus,
  };

  instance.run(
    `UPDATE bookings SET
       vehicle_number = ?, vehicle_type = ?, start_datetime = ?, end_datetime = ?,
       duration_hours = ?, total_price = ?, status = ?
     WHERE id = ?`,
    [
      merged.vehicle_number,
      merged.vehicle_type,
      merged.start_datetime,
      merged.end_datetime,
      merged.duration_hours,
      merged.total_price,
      merged.status,
      id,
    ]
  );

  if (willReleaseSlot) {
    const space = await getParkingSpaceById(existing.space_id);
    if (space) {
      const nextAvailable = Math.min(space.total_slots, space.available_slots + 1);
      const nextPct = space.total_slots > 0 ? Math.round((nextAvailable / space.total_slots) * 100) : 0;
      instance.run(
        'UPDATE parking_spaces SET available_slots = ?, availability_pct = ? WHERE id = ?',
        [nextAvailable, nextPct, space.id]
      );
    }
  }

  saveDb(instance);
  return merged;
}
