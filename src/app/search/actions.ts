'use server';

import { getAllParkingSpaces, getParkingSpacesByArea, ParkingSpaceRow } from '@/lib/db';
import { ParkingSpace, VehicleType, Amenity } from '@/types';

function rowToSpace(row: ParkingSpaceRow): ParkingSpace {
  const safeJson = (val: string | null | undefined): unknown[] => {
    if (!val) return [];
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  };

  return {
    id: row.id ?? '',
    name: row.name ?? '',
    area: row.area ?? '',
    address: row.address ?? '',
    lat: row.lat ?? 0,
    lng: row.lng ?? 0,
    totalSlots: row.total_slots ?? 0,
    availableSlots: row.available_slots ?? 0,
    availabilityPct: row.availability_pct ?? 0,
    hourlyRate: row.hourly_rate ?? 0,
    dailyRate: row.daily_rate ?? 0,
    monthlyRate: row.monthly_rate ?? 0,
    vehicleTypes: safeJson(row.vehicle_types) as VehicleType[],
    amenities: safeJson(row.amenities) as Amenity[],
    rating: row.rating ?? 0,
    reviews: row.reviews ?? 0,
    images: safeJson(row.images) as string[],
    ownerId: row.owner_id ?? '',
    ownerName: row.owner_name ?? '',
    ownerPhone: row.owner_phone ?? '',
    hours: row.hours ?? '',
    isActive: row.is_active === 1,
  };
}

export async function getSpacesFromSql(area?: string): Promise<ParkingSpace[]> {
  const rows = area ? await getParkingSpacesByArea(area) : await getAllParkingSpaces();
  return rows.map(rowToSpace);
}
