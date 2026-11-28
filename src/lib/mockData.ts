import { ParkingSpace, VehicleType, Amenity, Booking, BookingStatus, PaymentMethod, User } from '@/types';

export const VEHICLE_TYPES: { value: VehicleType; label: string; icon: string }[] = [
  { value: 'car', label: 'Car', icon: '🚗' },
  { value: 'bike', label: 'Bike', icon: '🏍️' },
  { value: 'ev', label: 'EV', icon: '🔋' },
  { value: 'truck', label: 'Truck', icon: '🚛' },
];

export const AMENITIES: { value: Amenity; label: string; icon: string }[] = [
  { value: 'ev_charging', label: 'EV Charging', icon: '⚡' },
  { value: 'covered', label: 'Covered', icon: '🏠' },
  { value: 'security', label: 'Security', icon: '🔒' },
  { value: 'washroom', label: 'Washroom', icon: '🚻' },
];

const baseLocations = [
  { name: 'Phoenix Marketcity Parking', area: 'Whitefield', lat: 12.9698, lng: 77.7499 },
  { name: 'Orion Mall Parking', area: 'Rajajinagar', lat: 12.9938, lng: 77.5559 },
  { name: 'UB City Parking', area: 'Vittal Mallya Road', lat: 12.9719, lng: 77.5937 },
  { name: 'Forum Mall Parking', area: 'Koramangala', lat: 12.9352, lng: 77.6145 },
  { name: 'Mantri Square Parking', area: 'Malleswaram', lat: 13.0067, lng: 77.5689 },
  { name: 'Garuda Mall Parking', area: 'Magadi Road', lat: 12.9589, lng: 77.5392 },
  { name: 'Elements Mall Parking', area: 'Nagarbhavi', lat: 12.9523, lng: 77.4921 },
  { name: 'Royal Meenakshi Mall Parking', area: 'Bannerghatta Road', lat: 12.8956, lng: 77.5892 },
  { name: 'Central Mall Parking', area: 'Sarjapur Road', lat: 12.9021, lng: 77.6489 },
  { name: 'VR Bengaluru Parking', area: 'Whitefield', lat: 12.9654, lng: 77.7234 },
  { name: 'Esteem Mall Parking', area: 'Hebbal', lat: 13.0358, lng: 77.5971 },
  { name: 'Lulu Mall Parking', area: 'Yelahanka', lat: 13.1007, lng: 77.5963 },
  { name: 'Nexus Koramangala Parking', area: 'Koramangala', lat: 12.9312, lng: 77.6213 },
  { name: 'Park Square Mall Parking', area: 'JP Nagar', lat: 12.9083, lng: 77.5889 },
  { name: 'Soul Space Arena Parking', area: 'Bellandur', lat: 12.9302, lng: 77.6763 },
];

function getRandomVehicleTypes(): VehicleType[] {
  const types: VehicleType[] = ['car', 'bike', 'ev', 'truck'];
  const count = Math.floor(Math.random() * 3) + 1;
  const shuffled = [...types].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function getRandomAmenities(): Amenity[] {
  const amenities: Amenity[] = ['ev_charging', 'covered', 'security', 'washroom'];
  const count = Math.floor(Math.random() * 4);
  const shuffled = [...amenities].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export const MOCK_PARKING_SPACES: ParkingSpace[] = baseLocations.map((loc, i) => {
  const totalSlots = Math.floor(Math.random() * 250) + 50;
  const availableSlots = Math.floor(Math.random() * totalSlots);
  const availabilityPct = Math.round((availableSlots / totalSlots) * 100);
  const hourlyRate = Math.floor(Math.random() * 70) + 10;
  const vehicleTypes = getRandomVehicleTypes();
  const amenities = getRandomAmenities();
  const is24h = Math.random() > 0.5;

  return {
    id: `PS${String(i + 1).padStart(3, '0')}`,
    name: loc.name,
    area: loc.area,
    address: `${loc.name}, ${loc.area}, Bangalore`,
    lat: loc.lat + (Math.random() - 0.5) * 0.01,
    lng: loc.lng + (Math.random() - 0.5) * 0.01,
    totalSlots,
    availableSlots,
    availabilityPct,
    hourlyRate,
    dailyRate: hourlyRate * 8,
    monthlyRate: hourlyRate * 180,
    vehicleTypes,
    amenities,
    rating: Math.round((Math.random() * 1.4 + 3.5) * 10) / 10,
    reviews: Math.floor(Math.random() * 450) + 50,
    images: [`https://picsum.photos/seed/parking${i}/600/400.jpg`],
    ownerId: `OWN${String((i % 5) + 1).padStart(3, '0')}`,
    ownerName: `Parking Owner ${(i % 5) + 1}`,
    ownerPhone: `+91 9${Math.floor(Math.random() * 900000000) + 100000000}`,
    hours: is24h ? '24/7' : '6:00 AM - 11:00 PM',
    isActive: true,
  };
});

export const MOCK_USER: User = {
  id: 'USR001',
  name: 'Demo User',
  email: 'user@demo.com',
  phone: '+91 9876543210',
  type: 'user',
};

export const MOCK_OWNER: User = {
  id: 'OWN001',
  name: 'Demo Owner',
  email: 'owner@demo.com',
  phone: '+91 9876543210',
  type: 'owner',
};

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'BK001',
    spaceId: 'PS001',
    spaceName: 'Phoenix Marketcity Parking',
    vehicleNumber: 'KA 01 AB 1234',
    vehicleType: 'car',
    startDatetime: new Date(Date.now() + 86400000 + 7200000),
    endDatetime: new Date(Date.now() + 86400000 + 18000000),
    durationHours: 3,
    totalPrice: 60,
    hourlyRate: 20,
    paymentMethod: 'upi',
    status: 'confirmed',
    qrCode: 'QR_BK001',
    createdAt: new Date(),
  },
  {
    id: 'BK002',
    spaceId: 'PS003',
    spaceName: 'UB City Parking',
    vehicleNumber: 'KA 02 CD 5678',
    vehicleType: 'car',
    startDatetime: new Date(Date.now() - 86400000),
    endDatetime: new Date(Date.now() - 86400000 + 14400000),
    durationHours: 4,
    totalPrice: 120,
    hourlyRate: 30,
    paymentMethod: 'card',
    status: 'completed',
    qrCode: 'QR_BK002',
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'BK003',
    spaceId: 'PS005',
    spaceName: 'Mantri Square Parking',
    vehicleNumber: 'KA 03 EF 9012',
    vehicleType: 'bike',
    startDatetime: new Date(Date.now() + 172800000),
    endDatetime: new Date(Date.now() + 172800000 + 7200000),
    durationHours: 2,
    totalPrice: 20,
    hourlyRate: 10,
    paymentMethod: 'wallet',
    status: 'confirmed',
    qrCode: 'QR_BK003',
    createdAt: new Date(),
  },
];

export const DEFAULT_SEARCH_PARAMS = {
  location: 'Koramangala, Bangalore',
  vehicleType: 'car' as VehicleType,
  date: new Date(),
  time: new Date(),
};

export const DEFAULT_FILTERS = {
  priceRange: [0, 100] as [number, number],
  distance: 10,
  minAvailability: 0,
  vehicleType: 'all' as VehicleType | 'all',
  evCharging: false,
  covered: false,
  security: false,
};

export const BANGALORE_CENTER = [12.9716, 77.5946] as [number, number];
export const KORAMANGALA_CENTER = [12.9352, 77.6145] as [number, number];