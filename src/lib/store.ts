import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ParkingSpace,
  Booking,
  User,
  SearchParams,
  Filters,
  VehicleType,
  SavedPaymentMethod,
  NotificationPreferences,
} from '@/types';
import {
  MOCK_PARKING_SPACES,
  MOCK_BOOKINGS,
  DEFAULT_SEARCH_PARAMS,
  DEFAULT_FILTERS,
} from '@/lib/mockData';

interface AppState {
  // Auth
  user: User | null;
  userType: 'user' | 'owner';
  login: (user: User) => void;
  updateUser: (updates: Partial<User>) => void;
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
  setBookings: (bookings: Booking[]) => void;
  addBooking: (booking: Booking) => void;
  updateBooking: (id: string, updates: Partial<Booking>) => void;
  cancelBooking: (id: string) => void;

  // Owner
  ownerSpaces: ParkingSpace[];
  setOwnerSpaces: (spaces: ParkingSpace[]) => void;
  addOwnerSpace: (space: ParkingSpace) => void;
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
  updateSavedVehicle: (oldNumber: string, vehicle: { number: string; type: VehicleType }) => void;
  removeSavedVehicle: (number: string) => void;
  savedSpaceIds: string[];
  toggleSavedSpace: (spaceId: string) => boolean;
  paymentMethods: SavedPaymentMethod[];
  addPaymentMethod: (method: Omit<SavedPaymentMethod, 'id'>) => void;
  removePaymentMethod: (id: string) => void;
  walletBalance: number;
  deductWallet: (amount: number) => boolean;
  creditWallet: (amount: number) => void;
  notifications: NotificationPreferences;
  setNotifications: (updates: Partial<NotificationPreferences>) => void;
}

const initialBookingData = { step: 1 };

const defaultNotifications: NotificationPreferences = {
  emailBookings: true,
  smsBookings: false,
  push: true,
  promotions: false,
  weeklyDigest: true,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      userType: 'user',
      login: (user) => set({ user, userType: user.type }),
      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
          userType: updates.type ?? state.userType,
        })),
      logout: () => set({ user: null, userType: 'user' }),
      setUserType: (type) =>
        set((state) => ({
          userType: type,
          user: state.user ? { ...state.user, type } : null,
        })),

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
      setBookings: (bookings) => set({ bookings }),
      addBooking: (booking) =>
        set((state) => ({
          bookings: [booking, ...state.bookings.filter((b) => b.id !== booking.id)],
        })),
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
      ownerSpaces: MOCK_PARKING_SPACES.filter((s) => s.ownerId === 'OWN001'),
      setOwnerSpaces: (spaces) => set({ ownerSpaces: spaces }),
      addOwnerSpace: (space) =>
        set((state) => ({
          ownerSpaces: [...state.ownerSpaces, space],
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
      ownerBookings: [],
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
          savedVehicles: [
            ...state.savedVehicles.filter((v) => v.number !== vehicle.number),
            vehicle,
          ],
        })),
      updateSavedVehicle: (oldNumber, vehicle) =>
        set((state) => ({
          savedVehicles: state.savedVehicles.map((v) =>
            v.number === oldNumber ? vehicle : v
          ),
        })),
      removeSavedVehicle: (number) =>
        set((state) => ({
          savedVehicles: state.savedVehicles.filter((v) => v.number !== number),
        })),
      savedSpaceIds: [],
      toggleSavedSpace: (spaceId) => {
        const current = get().savedSpaceIds;
        const exists = current.includes(spaceId);
        set({
          savedSpaceIds: exists
            ? current.filter((id) => id !== spaceId)
            : [...current, spaceId],
        });
        return !exists;
      },
      paymentMethods: [],
      addPaymentMethod: (method) =>
        set((state) => ({
          paymentMethods: [
            ...state.paymentMethods,
            {
              ...method,
              id: `PM_${Date.now().toString(36).toUpperCase()}_${Math.random().toString(36).slice(2, 6)}`,
            },
          ],
        })),
      removePaymentMethod: (id) =>
        set((state) => ({
          paymentMethods: state.paymentMethods.filter((p) => p.id !== id),
        })),
      walletBalance: 2450,
      deductWallet: (amount) => {
        const balance = get().walletBalance;
        if (balance < amount) return false;
        set({ walletBalance: Math.round((balance - amount) * 100) / 100 });
        return true;
      },
      creditWallet: (amount) =>
        set((state) => ({
          walletBalance: Math.round((state.walletBalance + amount) * 100) / 100,
        })),
      notifications: defaultNotifications,
      setNotifications: (updates) =>
        set((state) => ({
          notifications: { ...state.notifications, ...updates },
        })),
    }),
    {
      name: 'parking-finder-storage',
      partialize: (state) => ({
        user: state.user,
        userType: state.userType,
        bookings: state.bookings,
        savedVehicles: state.savedVehicles,
        savedSpaceIds: state.savedSpaceIds,
        paymentMethods: state.paymentMethods,
        walletBalance: state.walletBalance,
        notifications: state.notifications,
      }),
    }
  )
);
