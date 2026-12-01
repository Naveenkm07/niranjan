import { ParkingSpace, VehicleType, Amenity, Booking, User } from '@/types';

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

export const BANGALORE_AREAS: Record<string, [number, number]> = {
  koramangala: [12.9352, 77.6245],
  whitefield: [12.9698, 77.7499],
  indiranagar: [12.9784, 77.6408],
  'electronic city': [12.8452, 77.6602],
  hebbal: [13.0358, 77.5971],
  malleswaram: [13.0067, 77.5689],
  rajajinagar: [12.9938, 77.5559],
  'vittal mallya road': [12.9719, 77.5937],
  'mg road': [12.9756, 77.6066],
  'magadi road': [12.9589, 77.5392],
  nagarbhavi: [12.9523, 77.4921],
  'bannerghatta road': [12.8956, 77.5892],
  'sarjapur road': [12.9021, 77.6489],
  yelahanka: [13.1007, 77.5963],
  'jp nagar': [12.9083, 77.5889],
  jayanagar: [12.9308, 77.5838],
  bellandur: [12.9302, 77.6763],
  bangalore: [12.9716, 77.5946],
};

const baseLocations: {
  name: string;
  area: string;
  lat: number;
  lng: number;
  hourlyRate: number;
  totalSlots: number;
  availableSlots: number;
  vehicleTypes: VehicleType[];
  amenities: Amenity[];
  rating: number;
  reviews: number;
  hours: string;
}[] = [
  {
    name: 'Phoenix Marketcity Parking',
    area: 'Whitefield',
    lat: 12.9958,
    lng: 77.6964,
    hourlyRate: 30,
    totalSlots: 150,
    availableSlots: 96,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.7,
    reviews: 342,
    hours: '24/7',
  },
  {
    name: 'Orion Mall Parking',
    area: 'Rajajinagar',
    lat: 13.0110,
    lng: 77.5549,
    hourlyRate: 25,
    totalSlots: 120,
    availableSlots: 78,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['covered', 'security', 'washroom'],
    rating: 4.6,
    reviews: 280,
    hours: '6:00 AM - 11:00 PM',
  },
  {
    name: 'UB City Parking',
    area: 'Vittal Mallya Road',
    lat: 12.9719,
    lng: 77.5959,
    hourlyRate: 50,
    totalSlots: 100,
    availableSlots: 32,
    vehicleTypes: ['car', 'ev'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.8,
    reviews: 415,
    hours: '24/7',
  },
  {
    name: 'Forum Mall Parking',
    area: 'Koramangala',
    lat: 12.9345,
    lng: 77.6113,
    hourlyRate: 30,
    totalSlots: 140,
    availableSlots: 42,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.5,
    reviews: 510,
    hours: '24/7',
  },
  {
    name: 'Mantri Square Parking',
    area: 'Malleswaram',
    lat: 12.9916,
    lng: 77.5712,
    hourlyRate: 25,
    totalSlots: 160,
    availableSlots: 112,
    vehicleTypes: ['car', 'bike'],
    amenities: ['covered', 'security', 'washroom'],
    rating: 4.4,
    reviews: 230,
    hours: '6:00 AM - 11:00 PM',
  },
  {
    name: 'GT World Mall Parking',
    area: 'Magadi Road',
    lat: 12.9742,
    lng: 77.5478,
    hourlyRate: 20,
    totalSlots: 90,
    availableSlots: 68,
    vehicleTypes: ['car', 'bike', 'truck'],
    amenities: ['covered', 'security'],
    rating: 4.2,
    reviews: 145,
    hours: '7:00 AM - 10:00 PM',
  },
  {
    name: 'Nagarbhavi Hub Parking',
    area: 'Nagarbhavi',
    lat: 12.9592,
    lng: 77.5105,
    hourlyRate: 20,
    totalSlots: 80,
    availableSlots: 64,
    vehicleTypes: ['car', 'bike', 'truck'],
    amenities: ['security', 'washroom'],
    rating: 4.1,
    reviews: 98,
    hours: '24/7',
  },
  {
    name: 'Royal Meenakshi Mall Parking',
    area: 'Bannerghatta Road',
    lat: 12.8756,
    lng: 77.5955,
    hourlyRate: 25,
    totalSlots: 130,
    availableSlots: 84,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.5,
    reviews: 194,
    hours: '6:00 AM - 11:00 PM',
  },
  {
    name: 'Central Mall Parking',
    area: 'Sarjapur Road',
    lat: 12.9234,
    lng: 77.6712,
    hourlyRate: 30,
    totalSlots: 110,
    availableSlots: 55,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'covered', 'security'],
    rating: 4.3,
    reviews: 162,
    hours: '24/7',
  },
  {
    name: 'VR Bengaluru Parking',
    area: 'Whitefield',
    lat: 12.9965,
    lng: 77.6952,
    hourlyRate: 35,
    totalSlots: 145,
    availableSlots: 102,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.6,
    reviews: 278,
    hours: '24/7',
  },
  {
    name: 'Esteem Mall Parking',
    area: 'Hebbal',
    lat: 13.0485,
    lng: 77.5924,
    hourlyRate: 25,
    totalSlots: 100,
    availableSlots: 71,
    vehicleTypes: ['car', 'bike', 'truck'],
    amenities: ['covered', 'security'],
    rating: 4.2,
    reviews: 132,
    hours: '6:00 AM - 11:00 PM',
  },
  {
    name: 'Yelahanka Central Parking',
    area: 'Yelahanka',
    lat: 13.1007,
    lng: 77.5963,
    hourlyRate: 20,
    totalSlots: 95,
    availableSlots: 81,
    vehicleTypes: ['car', 'bike', 'truck'],
    amenities: ['security', 'washroom'],
    rating: 4.3,
    reviews: 87,
    hours: '24/7',
  },
  {
    name: 'Nexus Koramangala Parking',
    area: 'Koramangala',
    lat: 12.9344,
    lng: 77.6114,
    hourlyRate: 35,
    totalSlots: 160,
    availableSlots: 28,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.6,
    reviews: 390,
    hours: '24/7',
  },
  {
    name: 'Vega City Mall Parking',
    area: 'JP Nagar',
    lat: 12.9073,
    lng: 77.6009,
    hourlyRate: 25,
    totalSlots: 125,
    availableSlots: 74,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.5,
    reviews: 215,
    hours: '6:00 AM - 11:00 PM',
  },
  {
    name: 'Indiranagar 100ft Road Parking',
    area: 'Indiranagar',
    lat: 12.9784,
    lng: 77.6408,
    hourlyRate: 40,
    totalSlots: 85,
    availableSlots: 19,
    vehicleTypes: ['car', 'bike', 'ev'],
    amenities: ['ev_charging', 'security'],
    rating: 4.4,
    reviews: 264,
    hours: '24/7',
  },
  {
    name: 'Soul Space Arena Parking',
    area: 'Bellandur',
    lat: 12.9279,
    lng: 77.6762,
    hourlyRate: 30,
    totalSlots: 135,
    availableSlots: 89,
    vehicleTypes: ['car', 'bike', 'ev', 'truck'],
    amenities: ['covered', 'security', 'washroom'],
    rating: 4.3,
    reviews: 176,
    hours: '24/7',
  },
  {
    name: 'Electronic City Tech Hub Parking',
    area: 'Electronic City',
    lat: 12.8452,
    lng: 77.6602,
    hourlyRate: 20,
    totalSlots: 200,
    availableSlots: 152,
    vehicleTypes: ['car', 'bike', 'ev', 'truck'],
    amenities: ['ev_charging', 'covered', 'security', 'washroom'],
    rating: 4.5,
    reviews: 204,
    hours: '24/7',
  },
];

function pickFacilityImages(loc: (typeof baseLocations)[number], index: number): string[] {
  const pool = [
    '/images/mall-parking.jpg',
    '/images/ev-parking.jpg',
    '/parking-covered.svg',
    '/parking-techpark.svg',
    '/parking-mall.svg',
    '/parking-ev.svg',
  ];

  const hasEv = loc.amenities.includes('ev_charging');
  const isMall = loc.name.toLowerCase().includes('mall');

  let primary = pool[index % pool.length];
  if (index === 0) primary = '/images/mall-parking.jpg';
  else if (index === 1) primary = '/parking-covered.svg';
  else if (index === 2) primary = '/images/ev-parking.jpg';
  else if (index === 3) primary = '/parking-techpark.svg';
  else if (hasEv && index % 2 === 1) primary = '/images/ev-parking.jpg';
  else if (isMall && index % 2 === 0) primary = '/images/mall-parking.jpg';

  const secondary = pool.filter((img) => img !== primary)[index % (pool.length - 1)];
  return [primary, secondary];
}

export const MOCK_PARKING_SPACES: ParkingSpace[] = baseLocations.map((loc, i) => {
  const availabilityPct = Math.round((loc.availableSlots / loc.totalSlots) * 100);
  const ownerIndex = (i % 5) + 1;

  return {
    id: `PS${String(i + 1).padStart(3, '0')}`,
    name: loc.name,
    area: loc.area,
    address: `${loc.name}, ${loc.area}, Bangalore`,
    lat: loc.lat,
    lng: loc.lng,
    totalSlots: loc.totalSlots,
    availableSlots: loc.availableSlots,
    availabilityPct,
    hourlyRate: loc.hourlyRate,
    dailyRate: loc.hourlyRate * 8,
    monthlyRate: loc.hourlyRate * 180,
    vehicleTypes: loc.vehicleTypes,
    amenities: loc.amenities,
    rating: loc.rating,
    reviews: loc.reviews,
    images: pickFacilityImages(loc, i),
    ownerId: `OWN${String(ownerIndex).padStart(3, '0')}`,
    ownerName: ownerIndex === 1 ? 'Demo Owner' : `Parking Owner ${ownerIndex}`,
    ownerPhone: '+91 9876543210',
    hours: loc.hours,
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
    userId: 'USR001',
    spaceId: 'PS001',
    spaceName: 'Phoenix Marketcity Parking',
    vehicleNumber: 'KA 01 AB 1234',
    vehicleType: 'car',
    startDatetime: new Date(Date.now() + 86400000 + 7200000),
    endDatetime: new Date(Date.now() + 86400000 + 18000000),
    durationHours: 3,
    totalPrice: 90,
    hourlyRate: 30,
    paymentMethod: 'upi',
    status: 'confirmed',
    qrCode: 'QR_BK001',
    createdAt: new Date(),
  },
  {
    id: 'BK002',
    userId: 'USR001',
    spaceId: 'PS006',
    spaceName: 'GT World Mall Parking',
    vehicleNumber: 'KA 02 CD 5678',
    vehicleType: 'car',
    startDatetime: new Date(Date.now() - 86400000),
    endDatetime: new Date(Date.now() - 86400000 + 14400000),
    durationHours: 4,
    totalPrice: 80,
    hourlyRate: 20,
    paymentMethod: 'card',
    status: 'completed',
    qrCode: 'QR_BK002',
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'BK003',
    userId: 'USR001',
    spaceId: 'PS011',
    spaceName: 'Esteem Mall Parking',
    vehicleNumber: 'KA 03 EF 9012',
    vehicleType: 'bike',
    startDatetime: new Date(Date.now() + 172800000),
    endDatetime: new Date(Date.now() + 172800000 + 7200000),
    durationHours: 2,
    totalPrice: 50,
    hourlyRate: 25,
    paymentMethod: 'wallet',
    status: 'confirmed',
    qrCode: 'QR_BK003',
    createdAt: new Date(),
  },
];

export const DEFAULT_SEARCH_PARAMS = {
  location: 'Koramangala, Bangalore',
  vehicleType: 'all' as VehicleType | 'all',
  date: new Date(),
  time: new Date(),
};

export const DEFAULT_FILTERS = {
  priceRange: [0, 150] as [number, number],
  distance: 20,
  minAvailability: 0,
  vehicleType: 'all' as VehicleType | 'all',
  evCharging: false,
  covered: false,
  security: false,
  washroom: false,
};

export const BANGALORE_CENTER = [12.9716, 77.5946] as [number, number];
export const KORAMANGALA_CENTER = [12.9352, 77.6245] as [number, number];
