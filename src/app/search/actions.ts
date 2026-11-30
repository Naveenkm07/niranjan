'use server';

export const runtime = 'nodejs';

import { getAllParkingSpaces, getParkingSpacesByArea, ParkingSpaceRow } from '@/lib/db';
import { ParkingSpace } from '@/types';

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
    vehicleTypes: JSON.parse(row.vehicle_types),
    amenities: JSON.parse(row.amenities),
    rating: row.rating,
    reviews: row.reviews,
    images: JSON.parse(row.images),
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone,
    hours: row.hours,
    isActive: row.is_active === 1,
  };
}

export async function getSpacesFromSql(area?: string): Promise<ParkingSpace[]> {
  const rows = area ? getParkingSpacesByArea(area) : getAllParkingSpaces();
  return rows.map(rowToSpace);
}
