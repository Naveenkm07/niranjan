'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Star, Clock, Shield, Zap, Home, Droplets, ChevronLeft, ChevronRight, Share2, Heart, Navigation, ArrowLeft, MapPin as MapPinIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, AvailabilityBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { MLPredictionDisplay } from '@/components/parking/MLPredictionDisplay';
import { BookingModal } from '@/components/parking/BookingModal';
import { ParkingSpace, Booking } from '@/types';
import { MOCK_PARKING_SPACES } from '@/lib/mockData';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { getMLPrediction } from '@/lib/mlPrediction';
import { useAppStore } from '@/lib/store';

const ParkingMap = dynamic(() => import('@/components/parking/ParkingMap').then(mod => mod.ParkingMap), { ssr: false });
const MiniMap = dynamic(() => import('@/components/parking/ParkingMap').then(mod => mod.MiniMap), { ssr: false });

const amenityIcons = {
  ev_charging: <Zap className="w-5 h-5" />,
  covered: <Home className="w-5 h-5" />,
  security: <Shield className="w-5 h-5" />,
  washroom: <Droplets className="w-5 h-5" />,
};

const amenityLabels = {
  ev_charging: 'EV Charging Station',
  covered: 'Covered Parking',
  security: '24/7 Security',
  washroom: 'Washroom Facility',
};

const vehicleIcons = {
  car: '🚗',
  bike: '🏍️',
  ev: '🔋',
  truck: '🚛',
};

export default function ParkingDetailPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div><p className="mt-4 text-gray-500">Loading parking details...</p></div></div>}>
      <ParkingDetailPage />
    </Suspense>
  );
}

function ParkingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, selectedSpace, setSelectedSpace, setCurrentPage, searchParams, bookings, addBooking } = useAppStore();
  const spaceId = params.id as string;
  const space = selectedSpace || MOCK_PARKING_SPACES.find(s => s.id === spaceId);

  const [activeImage, setActiveImage] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  const [targetTime, setTargetTime] = useState<Date>(() => {
    const t = new Date(searchParams.date);
    t.setHours(searchParams.time.getHours(), searchParams.time.getMinutes());
    return t;
  });

  useEffect(() => {
    if (space) {
      setPrediction(getMLPrediction(space.id, targetTime));
    }
  }, [space, targetTime]);

  if (!space) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <MapPinIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Parking Space Not Found</h1>
          <p className="text-gray-500 mb-6">The parking space you're looking for doesn't exist.</p>
          <Link href="/search">
            <Button>Back to Search</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleBookingComplete = (bookingData: Omit<Booking, 'id' | 'qrCode' | 'createdAt' | 'status'>) => {
    const booking: Booking = {
      ...bookingData,
      id: `BK${Date.now().toString(36).toUpperCase()}`,
      qrCode: `QR_${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date(),
      status: 'confirmed',
    };
    addBooking(booking);
    setShowBookingModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex h-16 items-center justify-between" aria-label="Breadcrumb">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Link href="/" className="hover:text-gray-700">Home</Link>
              <ChevronRight className="w-4 h-4" />
              <Link href="/search" className="hover:text-gray-700">Search</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900 truncate max-w-xs">{space.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={() => router.back()}>
                Back
              </Button>
              <Button variant="ghost" size="sm" leftIcon={<Share2 className="w-4 h-4" />}>
                Share
              </Button>
            </div>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="relative">
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-gray-100">
                <Image
                  src={space.images[activeImage]}
                  alt={space.name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1200px) 100vw, 66vw"
                />
              </div>
              {space.images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {space.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveImage(index)}
                      className={cn(
                        'w-2 h-2 rounded-full transition-all',
                        index === activeImage ? 'bg-white' : 'bg-white/50 hover:bg-white/75'
                      )}
                      aria-label={`View image ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{space.name}</h1>
                  <p className="text-gray-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {space.area}, Bangalore
                  </p>
                  <p className="text-sm text-gray-400 mt-1">{space.address}</p>
                </div>
                <div className="flex items-center gap-2">
                  <AvailabilityBadge percentage={space.availabilityPct} size="lg" />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mb-6">
                {space.vehicleTypes.map(type => (
                  <Badge key={type} variant="outline" size="md" className="px-4 py-2">
                    {vehicleIcons[type]} {type.toUpperCase()}
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-900">{formatCurrency(space.hourlyRate)}</p>
                  <p className="text-sm text-gray-500">/hour</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(space.dailyRate)}</p>
                  <p className="text-sm text-gray-500">/day</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">⭐ {space.rating}</p>
                  <p className="text-sm text-gray-500">({space.reviews} reviews)</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{space.availableSlots}/{space.totalSlots}</p>
                  <p className="text-sm text-gray-500">Slots Available</p>
                </div>
              </div>

              <MLPredictionDisplay prediction={prediction} targetTime={targetTime} />
            </div>

            <div className="border-t border-gray-100 pt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Amenities & Features</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(amenityLabels).map(([key, label]) => {
                  const hasAmenity = space.amenities.includes(key as any);
                  return (
                    <div key={key} className={cn(
                      'flex items-center gap-3 p-4 rounded-xl border-2 transition-colors',
                      hasAmenity ? 'border-green-200 bg-green-50' : 'border-gray-100 bg-gray-50'
                    )}>
                      <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center',
                        hasAmenity ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                      )}>
                        {amenityIcons[key as keyof typeof amenityIcons]}
                      </div>
                      <div>
                        <p className={cn('font-medium', hasAmenity ? 'text-green-900' : 'text-gray-900')}>
                          {label}
                        </p>
                        <p className={cn('text-sm', hasAmenity ? 'text-green-600' : 'text-gray-500')}>
                          {hasAmenity ? 'Available' : 'Not Available'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Location & Directions</h2>
              <div className="rounded-2xl overflow-hidden border border-gray-200">
                <MiniMap space={space} height={300} />
              </div>
              <div className="mt-4 flex gap-3">
                <Button variant="outline" leftIcon={<Navigation className="w-4 h-4" />} className="flex-1">
                  Get Directions
                </Button>
                <Button variant="outline" leftIcon={<MapPinIcon className="w-4 h-4" />} className="flex-1">
                  Open in Maps
                </Button>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Operating Hours</h2>
              <p className="text-gray-600">{space.hours}</p>
            </div>

            <div className="border-t border-gray-100 pt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Owner Information</h2>
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white font-bold text-lg">
                  {space.ownerName.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{space.ownerName}</p>
                  <p className="text-sm text-gray-500">{space.ownerPhone}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Book This Spot</h3>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Hourly Rate</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(space.hourlyRate)}/hr</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Daily Rate (8 hrs)</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(space.dailyRate)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Monthly Rate</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(space.monthlyRate)}</span>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 mb-4">
                  <p className="text-sm text-blue-800">
                    <strong>Available:</strong> {space.availableSlots} of {space.totalSlots} slots ({space.availabilityPct}%)
                  </p>
                </div>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    if (!user) {
                      setCurrentPage('login');
                      router.push('/login');
                    } else {
                      setShowBookingModal(true);
                    }
                  }}
                  disabled={space.availabilityPct === 0}
                >
                  {space.availabilityPct === 0 ? 'Fully Booked' : 'Reserve Now'}
                </Button>
                {space.availabilityPct === 0 && (
                  <p className="text-center text-sm text-red-600 mt-2">No slots available at this time</p>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start" leftIcon={<Navigation className="w-4 h-4" />}>
                    Get Directions
                  </Button>
                  <Button variant="outline" className="w-full justify-start" leftIcon={<MapPinIcon className="w-4 h-4" />}>
                    View on Google Maps
                  </Button>
                  <Button variant="outline" className="w-full justify-start" leftIcon={<Share2 className="w-4 h-4" />}>
                    Share Location
                  </Button>
                  <Button variant="outline" className="w-full justify-start" leftIcon={<Heart className="w-4 h-4" />}>
                    Save for Later
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BookingModal
        space={space}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        onBookingComplete={handleBookingComplete}
      />
    </div>
  );
}