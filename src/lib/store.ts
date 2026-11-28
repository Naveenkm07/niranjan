import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ParkingSpace,
  Booking,
  User,
  SearchParams,
  Filters,
  VehicleType,
} from '@/types';
import { MOCK_PARKING_SPACES, MOCK_BOOKINGS, DEFAULT_SEARCH_PARAMS, DEFAULT_FILTERS, MOCK_USER, MOCK_OWNER } from '@/lib/mockData';

interface AppState {
  // Auth
  user: User | null;
  userType: 'user' | 'owner';
  login: (user: User) => void;
  logout: () => void;
  setUserType: (type: 'user' | 'owner') => void;

  // Search
  searchParams: SearchParams;
  setSearchParams: (params: Partial<SearchParams>) => void;
  searchResults: ParkingSpace[];
  setSearchResults: (results: ParkingSpace[]) => void;
  selectedSpace: ParkingSpace | null;
  setSelectedSpace: (space: ParkingSpace | null) => void;

  // Filters
  filters: Filters;
  setFilters: (filters: Partial<Filters>) => void;
  resetFilters: () => void;

  // Map
  mapCenter: [number, number];
  mapZoom: number;
  setMapCenter: (center: [number, number]) => void;
  setMapZoom: (zoom: number) => void;
  showMap: boolean;
  setShowMap: (show: boolean) => void;

  // Booking flow
  bookingData: Partial<Booking> & { step: number };
  setBookingData: (data: Partial<Booking> & { step: number }) => void;
  resetBookingData: () => void;
  lastBooking: Booking | null;
  setLastBooking: (booking: Booking | null) => void;

  // Bookings
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
  updateBooking: (id: string, updates: Partial<Booking>) => void;
  cancelBooking: (id: string) => void;

  // Owner
  ownerSpaces: ParkingSpace[];
  addOwnerSpace: (space: Omit<ParkingSpace, 'id' | 'ownerId' | 'ownerName' | 'ownerPhone' | 'images' | 'rating' | 'reviews' | 'availableSlots' | 'availabilityPct' | 'dailyRate' | 'monthlyRate'>) => void;
  updateOwnerSpace: (id: string, updates: Partial<ParkingSpace>) => void;
  deleteOwnerSpace: (id: string) => void;
  ownerBookings: Booking[];
  setOwnerBookings: (bookings: Booking[]) => void;

  // UI
  currentPage: string;
  setCurrentPage: (page: string) => void;
  viewMode: 'list' | 'map';
  setViewMode: (mode: 'list' | 'map') => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // Saved data
  savedVehicles: { number: string; type: VehicleType }[];
  addSavedVehicle: (vehicle: { number: string; type: VehicleType }) => void;
  removeSavedVehicle: (number: string) => void;
  paymentMethods: { type: string; details: string; last4: string }[];
  addPaymentMethod: (method: { type: string; details: string; last4: string }) => void;
  removePaymentMethod: (last4: string) => void;
}

const initialBookingData = { step: 1 };

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      user: null,
      userType: 'user',
      login: (user) => set({ user, userType: user.type }),
      logout: () => set({ user: null, userType: 'user' }),
      setUserType: (type) => set({ userType: type }),

      // Search
      searchParams: DEFAULT_SEARCH_PARAMS,
      setSearchParams: (params) =>
        set((state) => ({ searchParams: { ...state.searchParams, ...params } })),
      searchResults: [],
      setSearchResults: (results) => set({ searchResults: results }),
      selectedSpace: null,
      setSelectedSpace: (space) => set({ selectedSpace: space }),

      // Filters
      filters: DEFAULT_FILTERS,
      setFilters: (filters) =>
        set((state) => ({ filters: { ...state.filters, ...filters } })),
      resetFilters: () => set({ filters: DEFAULT_FILTERS }),

      // Map
      mapCenter: [12.9716, 77.5946],
      mapZoom: 12,
      setMapCenter: (center) => set({ mapCenter: center }),
      setMapZoom: (zoom) => set({ mapZoom: zoom }),
      showMap: true,
      setShowMap: (show) => set({ showMap: show }),

      // Booking
      bookingData: initialBookingData,
      setBookingData: (data) =>
        set((state) => ({ bookingData: { ...state.bookingData, ...data } })),
      resetBookingData: () => set({ bookingData: initialBookingData }),
      lastBooking: null,
      setLastBooking: (booking) => set({ lastBooking: booking }),

      // Bookings
      bookings: MOCK_BOOKINGS,
      addBooking: (booking) =>
        set((state) => ({ bookings: [...state.bookings, booking] })),
      updateBooking: (id, updates) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, ...updates } : b
          ),
        })),
      cancelBooking: (id) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, status: 'cancelled' } : b
          ),
        })),

// Owner
  ownerSpaces: MOCK_PARKING_SPACES.slice(0, 3),
  addOwnerSpace: (space) =>
    set((state) => ({
      ownerSpaces: [
        ...state.ownerSpaces,
        {
          ...space,
          id: `PS${String(state.ownerSpaces.length + 1).padStart(3, '0')}`,
          ownerId: state.user?.id || 'OWN001',
          ownerName: state.user?.name || 'Owner',
          ownerPhone: state.user?.phone || '',
          images: ['https://picsum.photos/seed/newparking/400/300.jpg'],
          rating: 0,
          reviews: 0,
          availableSlots: space.totalSlots,
          availabilityPct: 100,
          dailyRate: space.hourlyRate * 8,
          monthlyRate: space.hourlyRate * 180,
        },
      ],
    })),
  updateOwnerSpace: (id, updates) =>
    set((state) => ({
      ownerSpaces: state.ownerSpaces.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
    })),
  deleteOwnerSpace: (id) =>
    set((state) => ({
      ownerSpaces: state.ownerSpaces.filter((s) => s.id !== id),
    })),
  ownerBookings: MOCK_BOOKINGS,
  setOwnerBookings: (bookings) => set({ ownerBookings: bookings }),

      // UI
      currentPage: 'home',
      setCurrentPage: (page) => set({ currentPage: page }),
      viewMode: 'list',
      setViewMode: (mode) => set({ viewMode: mode }),
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),

      // Saved data
      savedVehicles: [],
      addSavedVehicle: (vehicle) =>
        set((state) => ({
          savedVehicles: [...state.savedVehicles, vehicle],
        })),
      removeSavedVehicle: (number) =>
        set((state) => ({
          savedVehicles: state.savedVehicles.filter((v) => v.number !== number),
        })),
      paymentMethods: [],
      addPaymentMethod: (method) =>
        set((state) => ({
          paymentMethods: [...state.paymentMethods, method],
        })),
      removePaymentMethod: (last4) =>
        set((state) => ({
          paymentMethods: state.paymentMethods.filter((p) => p.last4 !== last4),
        })),
    }),
    {
      name: 'parking-finder-storage',
      partialize: (state) => ({
        user: state.user,
        userType: state.userType,
        bookings: state.bookings,
        ownerSpaces: state.ownerSpaces,
        savedVehicles: state.savedVehicles,
        paymentMethods: state.paymentMethods,
      }),
    }
  )
);