export interface ParkingSpace {
  id: string;
  name: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  totalSlots: number;
  availableSlots: number;
  availabilityPct: number;
  hourlyRate: number;
  dailyRate: number;
  monthlyRate: number;
  vehicleTypes: VehicleType[];
  amenities: Amenity[];
  rating: number;
  reviews: number;
  images: string[];
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  hours: string;
  isActive: boolean;
  distance?: number;
}

export type VehicleType = 'car' | 'bike' | 'ev' | 'truck';
export type Amenity = 'ev_charging' | 'covered' | 'security' | 'washroom';

export interface Booking {
  id: string;
  userId?: string;
  spaceId: string;
  spaceName: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  startDatetime: Date;
  endDatetime: Date;
  durationHours: number;
  totalPrice: number;
  hourlyRate: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  qrCode: string;
  createdAt: Date;
}

export type BookingStatus = 'confirmed' | 'active' | 'completed' | 'cancelled';
export type PaymentMethod = 'upi' | 'card' | 'wallet';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'user' | 'owner';
  avatar?: string;
}

export interface SearchParams {
  location: string;
  vehicleType: VehicleType | 'all';
  date: Date;
  time: Date;
}

export interface Filters {
  priceRange: [number, number];
  distance: number;
  minAvailability: number;
  vehicleType: VehicleType | 'all';
  evCharging: boolean;
  covered: boolean;
  security: boolean;
  washroom: boolean;
}

export interface MLPrediction {
  predictedAvailability: number;
  confidence: 'High' | 'Medium' | 'Low';
  alternatives: { id: string; name: string; predictedAvailability: number }[];
  peakHours: boolean;
}

export interface OwnerSpace extends ParkingSpace {
  bookings: Booking[];
}

export interface AnalyticsData {
  dailyRevenue: { date: string; revenue: number }[];
  vehicleDistribution: { type: string; count: number }[];
  occupancyRate: { date: string; rate: number }[];
}

export interface SavedPaymentMethod {
  id: string;
  type: PaymentMethod;
  details: string;
  last4: string;
}

export interface NotificationPreferences {
  emailBookings: boolean;
  smsBookings: boolean;
  push: boolean;
  promotions: boolean;
  weeklyDigest: boolean;
}
