'use server';

import {
  getAllParkingSpaces,
  getParkingSpacesByArea,
  getParkingSpaceById,
  getParkingSpacesByOwner,
  createParkingSpace,
  updateParkingSpace,
  deleteParkingSpace,
  getAllBookings,
  getBookingsByUser,
  getBookingsByOwner,
  getBookingById,
  createBookingRecord,
  updateBookingRecord,
  getUserByEmail,
  createUser,
  updateUserRecord,
  ParkingSpaceRow,
  BookingRow,
  UserRow,
} from '@/lib/db';
import {
  ParkingSpace,
  VehicleType,
  Amenity,
  Booking,
  BookingStatus,
  PaymentMethod,
  User,
} from '@/types';

function safeJson<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function rowToSpace(row: ParkingSpaceRow): ParkingSpace {
  return {
    id: row.id,
    name: row.name,
    area: row.area,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    totalSlots: row.total_slots,
    availableSlots: row.available_slots,
    availabilityPct: row.availability_pct,
    hourlyRate: row.hourly_rate,
    dailyRate: row.daily_rate,
    monthlyRate: row.monthly_rate,
    vehicleTypes: safeJson<VehicleType[]>(row.vehicle_types, ['car']),
    amenities: safeJson<Amenity[]>(row.amenities, []),
    rating: row.rating,
    reviews: row.reviews,
    images: safeJson<string[]>(row.images, ['/placeholder.svg']),
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone,
    hours: row.hours,
    isActive: row.is_active === 1,
  };
}

function rowToBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    userId: row.user_id ?? undefined,
    spaceId: row.space_id,
    spaceName: row.space_name,
    vehicleNumber: row.vehicle_number,
    vehicleType: row.vehicle_type as VehicleType,
    startDatetime: new Date(row.start_datetime),
    endDatetime: new Date(row.end_datetime),
    durationHours: row.duration_hours,
    totalPrice: row.total_price,
    hourlyRate: row.hourly_rate,
    paymentMethod: row.payment_method as PaymentMethod,
    status: row.status as BookingStatus,
    qrCode: row.qr_code,
    createdAt: new Date(row.created_at),
  };
}

function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    type: row.type,
    avatar: row.avatar ?? undefined,
  };
}

// --- Space Actions ---

export async function getSpacesFromSql(area?: string): Promise<ParkingSpace[]> {
  const rows = area ? await getParkingSpacesByArea(area) : await getAllParkingSpaces();
  return rows.map(rowToSpace);
}

export async function getSpaceByIdFromSql(id: string): Promise<ParkingSpace | null> {
  const row = await getParkingSpaceById(id);
  return row ? rowToSpace(row) : null;
}

export async function getOwnerSpacesFromSql(ownerId: string): Promise<ParkingSpace[]> {
  const rows = await getParkingSpacesByOwner(ownerId);
  return rows.map(rowToSpace);
}

export async function createOwnerSpaceInSql(input: {
  name: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  totalSlots: number;
  hourlyRate: number;
  hours: string;
  vehicleTypes: VehicleType[];
  amenities: Amenity[];
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
}): Promise<ParkingSpace> {
  const id = `PS${Date.now().toString(36).toUpperCase()}`;
  const row: ParkingSpaceRow = {
    id,
    name: input.name.trim(),
    area: input.area.trim(),
    address: input.address.trim(),
    lat: input.lat,
    lng: input.lng,
    total_slots: input.totalSlots,
    available_slots: input.totalSlots,
    availability_pct: 100,
    hourly_rate: input.hourlyRate,
    daily_rate: input.hourlyRate * 8,
    monthly_rate: input.hourlyRate * 180,
    vehicle_types: JSON.stringify(input.vehicleTypes),
    amenities: JSON.stringify(input.amenities),
    rating: 4.5,
    reviews: 0,
    images: JSON.stringify(
      input.amenities.includes('ev_charging')
        ? ['/images/ev-parking.jpg', '/images/mall-parking.jpg']
        : ['/images/mall-parking.jpg', '/parking-covered.svg']
    ),
    owner_id: input.ownerId,
    owner_name: input.ownerName,
    owner_phone: input.ownerPhone || '+91 9876543210',
    hours: input.hours || '24/7',
    is_active: 1,
  };
  const created = await createParkingSpace(row);
  return rowToSpace(created);
}

export async function updateOwnerSpaceInSql(
  id: string,
  updates: Partial<{
    name: string;
    area: string;
    address: string;
    lat: number;
    lng: number;
    totalSlots: number;
    availableSlots: number;
    hourlyRate: number;
    hours: string;
    vehicleTypes: VehicleType[];
    amenities: Amenity[];
    isActive: boolean;
  }>
): Promise<ParkingSpace | null> {
  const rowUpdates: Partial<ParkingSpaceRow> = {};
  if (updates.name !== undefined) rowUpdates.name = updates.name.trim();
  if (updates.area !== undefined) rowUpdates.area = updates.area.trim();
  if (updates.address !== undefined) rowUpdates.address = updates.address.trim();
  if (updates.lat !== undefined) rowUpdates.lat = updates.lat;
  if (updates.lng !== undefined) rowUpdates.lng = updates.lng;
  if (updates.totalSlots !== undefined) rowUpdates.total_slots = updates.totalSlots;
  if (updates.availableSlots !== undefined) rowUpdates.available_slots = updates.availableSlots;
  if (updates.hourlyRate !== undefined) rowUpdates.hourly_rate = updates.hourlyRate;
  if (updates.hours !== undefined) rowUpdates.hours = updates.hours;
  if (updates.vehicleTypes !== undefined) rowUpdates.vehicle_types = JSON.stringify(updates.vehicleTypes);
  if (updates.amenities !== undefined) rowUpdates.amenities = JSON.stringify(updates.amenities);
  if (updates.isActive !== undefined) rowUpdates.is_active = updates.isActive ? 1 : 0;

  const updated = await updateParkingSpace(id, rowUpdates);
  return updated ? rowToSpace(updated) : null;
}

export async function deleteOwnerSpaceInSql(id: string): Promise<boolean> {
  return deleteParkingSpace(id);
}

// --- Booking Actions ---

export async function getBookingsFromSql(userId?: string): Promise<Booking[]> {
  const rows = userId ? await getBookingsByUser(userId) : await getAllBookings();
  return rows.map(rowToBooking);
}

export async function getOwnerBookingsFromSql(ownerId: string): Promise<Booking[]> {
  const rows = await getBookingsByOwner(ownerId);
  return rows.map(rowToBooking);
}

export async function getBookingByIdFromSql(id: string): Promise<Booking | null> {
  const row = await getBookingById(id);
  return row ? rowToBooking(row) : null;
}

export async function createBookingInSql(input: {
  userId?: string;
  spaceId: string;
  spaceName: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  startDatetime: string;
  endDatetime: string;
  durationHours: number;
  totalPrice: number;
  hourlyRate: number;
  paymentMethod: PaymentMethod;
}): Promise<{ booking?: Booking; error?: string }> {
  try {
    const id = `BK${Date.now().toString(36).toUpperCase()}`;
    const createdAt = new Date().toISOString();
    const row: BookingRow = {
      id,
      user_id: input.userId || null,
      space_id: input.spaceId,
      space_name: input.spaceName,
      vehicle_number: input.vehicleNumber.toUpperCase(),
      vehicle_type: input.vehicleType,
      start_datetime: input.startDatetime,
      end_datetime: input.endDatetime,
      duration_hours: Math.round(input.durationHours * 10) / 10,
      total_price: Math.round(input.totalPrice),
      hourly_rate: input.hourlyRate,
      payment_method: input.paymentMethod,
      status: 'confirmed',
      qr_code: `PARKING|${id}|${input.spaceId}|${input.vehicleNumber.toUpperCase()}`,
      created_at: createdAt,
    };
    const saved = await createBookingRecord(row);
    return { booking: rowToBooking(saved) };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to create booking' };
  }
}

export async function updateBookingInSql(
  id: string,
  updates: {
    vehicleNumber?: string;
    vehicleType?: VehicleType;
    startDatetime?: string;
    endDatetime?: string;
    durationHours?: number;
    totalPrice?: number;
    status?: BookingStatus;
  }
): Promise<Booking | null> {
  const rowUpdates: Partial<BookingRow> = {};
  if (updates.vehicleNumber !== undefined) rowUpdates.vehicle_number = updates.vehicleNumber.toUpperCase();
  if (updates.vehicleType !== undefined) rowUpdates.vehicle_type = updates.vehicleType;
  if (updates.startDatetime !== undefined) rowUpdates.start_datetime = updates.startDatetime;
  if (updates.endDatetime !== undefined) rowUpdates.end_datetime = updates.endDatetime;
  if (updates.durationHours !== undefined) rowUpdates.duration_hours = Math.round(updates.durationHours * 10) / 10;
  if (updates.totalPrice !== undefined) rowUpdates.total_price = Math.round(updates.totalPrice);
  if (updates.status !== undefined) rowUpdates.status = updates.status;

  const updated = await updateBookingRecord(id, rowUpdates);
  return updated ? rowToBooking(updated) : null;
}

export async function cancelBookingInSql(id: string): Promise<Booking | null> {
  return updateBookingInSql(id, { status: 'cancelled' });
}

// --- Auth Actions ---

export async function loginWithSql(
  email: string,
  password: string
): Promise<{ user?: User; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { error: 'Email and password are required' };
  }

  const existing = await getUserByEmail(cleanEmail);
  if (existing) {
    if (existing.password && existing.password !== password) {
      return { error: 'Invalid email or password' };
    }
    return { user: rowToUser(existing) };
  }

  return { error: 'No account found for this email. Please sign up or use Demo Access.' };
}

export async function signupWithSql(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  type: 'user' | 'owner';
}): Promise<{ user?: User; error?: string }> {
  const cleanEmail = input.email.trim().toLowerCase();
  const existing = await getUserByEmail(cleanEmail);
  if (existing) {
    return { error: 'An account with this email already exists' };
  }

  const prefix = input.type === 'owner' ? 'OWN' : 'USR';
  const id = `${prefix}${Date.now().toString(36).toUpperCase()}`;
  const created = await createUser({
    id,
    name: input.name.trim(),
    email: cleanEmail,
    phone: input.phone.trim(),
    type: input.type,
    password: input.password,
  });

  return { user: rowToUser(created) };
}

export async function updateProfileInSql(
  id: string,
  updates: { name: string; email: string; phone: string; type: 'user' | 'owner' }
): Promise<{ user?: User; error?: string }> {
  try {
    const updated = await updateUserRecord(id, updates);
    if (!updated) return { error: 'User not found' };
    return { user: rowToUser(updated) };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to update profile' };
  }
}
