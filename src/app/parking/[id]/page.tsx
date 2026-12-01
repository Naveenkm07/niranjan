'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  Shield,
  Zap,
  Home,
  Droplets,
  ChevronRight,
  Share2,
  Heart,
  Navigation,
  ArrowLeft,
  MapPin as MapPinIcon,
  Car,
  Bike,
  Truck,
  Star,
  Copy,
  Check,
  Clock,
} from 'lucide-react';
import {
  cn,
  formatCurrency,
  toLocalDateInputValue,
  toLocalTimeInputValue,
  parseLocalDate,
  parseLocalTime,
} from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, AvailabilityBadge } from '@/components/ui/Badge';
import { MainLayout } from '@/components/layout/MainLayout';
import { MLPredictionDisplay } from '@/components/parking/MLPredictionDisplay';
import { BookingModal } from '@/components/parking/BookingModal';
import { showToast } from '@/components/ui/Toast';
import { ParkingSpace, Booking, MLPrediction, VehicleType } from '@/types';
import { getMLPrediction } from '@/lib/mlPrediction';
import { useAppStore } from '@/lib/store';
import {
  getSpaceByIdFromSql,
  getSpacesFromSql,
  createBookingInSql,
} from '@/app/actions';

const MiniMap = dynamic(
  () => import('@/components/parking/ParkingMap').then((mod) => mod.MiniMap),
  { ssr: false }
);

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

const vehicleIcons: Record<VehicleType, React.ReactNode> = {
  car: <Car className="w-4 h-4" />,
  bike: <Bike className="w-4 h-4" />,
  ev: <Zap className="w-4 h-4" />,
  truck: <Truck className="w-4 h-4" />,
};

export default function ParkingDetailPageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent mx-auto" />
            <p className="mt-4 text-sm text-slate-500">Loading parking details...</p>
          </div>
        </div>
      }
    >
      <ParkingDetailPage />
    </Suspense>
  );
}

function ParkingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const {
    user,
    selectedSpace,
    setSelectedSpace,
    searchParams,
    addBooking,
    setLastBooking,
    savedSpaceIds,
    toggleSavedSpace,
    deductWallet,
  } = useAppStore();

  const spaceId = params.id as string;
  const [space, setSpace] = useState<ParkingSpace | null>(
    selectedSpace?.id === spaceId ? selectedSpace : null
  );
  const [allSpaces, setAllSpaces] = useState<ParkingSpace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [targetTime, setTargetTime] = useState<Date>(() => {
    const d = parseLocalDate(toLocalDateInputValue(searchParams.date));
    return parseLocalTime(toLocalTimeInputValue(searchParams.time), d);
  });

  useEffect(() => {
    let active = true;
    getSpaceByIdFromSql(spaceId)
      .then((found) => {
        if (!active) return;
        setSpace(found);
        if (found) {
          setSelectedSpace(found);
          document.title = `${found.name} | Parking Finder`;
        }
      })
      .catch((err) => {
        console.error('Failed to load space details:', err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    getSpacesFromSql()
      .then((spacesList) => {
        if (active) setAllSpaces(spacesList);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [spaceId, setSelectedSpace]);

  const prediction: MLPrediction | null = useMemo(
    () => (space ? getMLPrediction(space.id, targetTime, space, allSpaces) : null),
    [space, targetTime, allSpaces]
  );

  if (isLoading && !space) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent mx-auto" />
            <p className="mt-4 text-sm text-slate-500">Loading parking space...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!space) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="text-center">
            <MapPinIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Parking Space Not Found</h1>
            <p className="text-slate-500 mb-6">
              The parking space you&apos;re looking for doesn&apos;t exist or is inactive.
            </p>
            <Link href="/search">
              <Button>Back to Search</Button>
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const isSaved = savedSpaceIds.includes(space.id);
  const rawEstimate = estimatedHours * space.hourlyRate;
  const estimatedPrice =
    estimatedHours >= 8 ? Math.min(rawEstimate, space.dailyRate) : rawEstimate;
  const savings = rawEstimate - estimatedPrice;

  const openDirections = () => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${space.lat},${space.lng}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const openInMaps = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${space.lat},${space.lng}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(space.address);
      setCopiedAddress(true);
      showToast('Address copied to clipboard', 'success');
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      showToast('Unable to copy address', 'error');
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    if (navigator.share) {
      try {
        await navigator.share({
          title: space.name,
          text: `Check out parking at ${space.name} (${space.area}) - ${formatCurrency(space.hourlyRate)}/hr`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Parking link copied to clipboard!', 'success');
    } catch {
      showToast('Unable to copy link', 'error');
    }
  };

  const handleToggleSave = () => {
    const saved = toggleSavedSpace(space.id);
    showToast(saved ? 'Saved to your favorites' : 'Removed from saved spots', 'info');
  };

  const handleBookingComplete = async (
    bookingInput: Omit<Booking, 'id' | 'qrCode' | 'createdAt' | 'status'>
  ) => {
    if (bookingInput.paymentMethod === 'wallet') {
      const ok = deductWallet(bookingInput.totalPrice);
      if (!ok) {
        throw new Error('Insufficient wallet balance');
      }
    }

    const res = await createBookingInSql({
      userId: user?.id,
      spaceId: bookingInput.spaceId,
      spaceName: bookingInput.spaceName,
      vehicleNumber: bookingInput.vehicleNumber,
      vehicleType: bookingInput.vehicleType,
      startDatetime: bookingInput.startDatetime.toISOString(),
      endDatetime: bookingInput.endDatetime.toISOString(),
      durationHours: bookingInput.durationHours,
      totalPrice: bookingInput.totalPrice,
      hourlyRate: bookingInput.hourlyRate,
      paymentMethod: bookingInput.paymentMethod,
    });

    if (res.error || !res.booking) {
      throw new Error(res.error || 'Could not complete booking');
    }

    const refreshedSpace = await getSpaceByIdFromSql(space.id);
    if (refreshedSpace) setSpace(refreshedSpace);

    addBooking(res.booking);
    setLastBooking(res.booking);
    setShowBookingModal(false);
    showToast('Booking confirmed! Generating your QR pass...', 'success');
    router.push(`/booking/${res.booking.id}`);
  };

  return (
    <MainLayout>
      <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex h-14 items-center justify-between" aria-label="Breadcrumb">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 min-w-0">
              <Link href="/" className="hover:text-slate-800">
                Home
              </Link>
              <ChevronRight className="w-4 h-4 flex-shrink-0 text-slate-400" />
              <Link href="/search" className="hover:text-slate-800">
                Search
              </Link>
              <ChevronRight className="w-4 h-4 flex-shrink-0 text-slate-400" />
              <span className="text-slate-900 font-medium truncate max-w-xs">{space.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft className="w-4 h-4" />}
                onClick={() => router.back()}
              >
                Back
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Share2 className="w-4 h-4" />}
                onClick={handleShare}
              >
                Share
              </Button>
            </div>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 shadow-sm border border-slate-200/80">
              <div className="relative aspect-[16/9]">
                <Image
                  src={space.images[activeImage] || '/placeholder.svg'}
                  alt={space.name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1200px) 100vw, 66vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/20" />
              </div>

              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <Badge variant="outline" size="md" className="bg-slate-900/75 text-white border-white/20 backdrop-blur-sm">
                  <Clock className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  {space.hours}
                </Badge>
                <AvailabilityBadge percentage={space.availabilityPct} size="md" />
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-600 text-white mb-2">
                    {space.area}, Bangalore
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {space.name}
                  </h1>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 text-slate-900 text-sm font-bold tabular-nums shadow-sm">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  {space.rating}
                  <span className="text-xs font-normal text-slate-500">({space.reviews})</span>
                </div>
              </div>

              {space.images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {space.images.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      className={cn(
                        'w-2.5 h-2.5 rounded-full transition-all',
                        index === activeImage ? 'bg-white' : 'bg-white/50 hover:bg-white/75'
                      )}
                      aria-label={`View image ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span>{space.address}</span>
                </p>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Address
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {space.vehicleTypes.map((type) => (
                  <Badge key={type} variant="default" size="md" icon={vehicleIcons[type]}>
                    {type.toUpperCase()} Supported
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3.5 bg-slate-50 rounded-xl text-center tabular-nums">
                  <p className="text-xl font-extrabold text-blue-900">{formatCurrency(space.hourlyRate)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Per Hour</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl text-center tabular-nums">
                  <p className="text-xl font-bold text-slate-900">{formatCurrency(space.dailyRate)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Daily Cap (8+ hrs)</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl text-center tabular-nums">
                  <p className="text-xl font-bold text-slate-900 flex items-center justify-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {space.rating}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{space.reviews} Reviews</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl text-center tabular-nums">
                  <p className="text-xl font-bold text-emerald-700">
                    {space.availableSlots}/{space.totalSlots}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Slots Open</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-slate-800">Check Forecast for Arrival Time:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={toLocalDateInputValue(targetTime)}
                    min={toLocalDateInputValue(new Date())}
                    onChange={(e) => {
                      const nextDate = parseLocalDate(e.target.value);
                      nextDate.setHours(targetTime.getHours(), targetTime.getMinutes(), 0, 0);
                      setTargetTime(nextDate);
                    }}
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white"
                    aria-label="Forecast date"
                  />
                  <input
                    type="time"
                    value={toLocalTimeInputValue(targetTime)}
                    onChange={(e) => setTargetTime(parseLocalTime(e.target.value, targetTime))}
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white"
                    aria-label="Forecast time"
                  />
                </div>
              </div>

              {prediction && (
                <MLPredictionDisplay
                  prediction={prediction}
                  targetTime={targetTime}
                  onAlternativeClick={(altId) => router.push(`/parking/${altId}`)}
                />
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Amenities &amp; Security</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(amenityLabels).map(([key, label]) => {
                  const hasAmenity = space.amenities.includes(key as keyof typeof amenityLabels);
                  return (
                    <div
                      key={key}
                      className={cn(
                        'flex items-center gap-3 p-3.5 rounded-xl border transition-colors',
                        hasAmenity
                          ? 'border-emerald-200 bg-emerald-50/70'
                          : 'border-slate-200/70 bg-slate-50/60 opacity-70'
                      )}
                    >
                      <div
                        className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                          hasAmenity
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200/70 text-slate-400'
                        )}
                      >
                        {amenityIcons[key as keyof typeof amenityIcons]}
                      </div>
                      <div>
                        <p className={cn('font-semibold text-sm', hasAmenity ? 'text-emerald-950' : 'text-slate-700')}>
                          {label}
                        </p>
                        <p className={cn('text-xs', hasAmenity ? 'text-emerald-700' : 'text-slate-500')}>
                          {hasAmenity ? 'Available at facility' : 'Not available'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Location &amp; Directions</h2>
              <div className="rounded-xl overflow-hidden border border-slate-200">
                <MiniMap space={space} height={280} />
              </div>
              <div className="mt-4 flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  leftIcon={<Navigation className="w-4 h-4" />}
                  className="flex-1"
                  onClick={openDirections}
                >
                  Get Directions
                </Button>
                <Button
                  variant="outline"
                  leftIcon={<MapPinIcon className="w-4 h-4" />}
                  className="flex-1"
                  onClick={openInMaps}
                >
                  Open in Google Maps
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Facility Operator</h2>
              <div className="flex items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white font-bold text-base">
                    {space.ownerName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{space.ownerName}</p>
                    <p className="text-xs text-slate-500">{space.ownerPhone}</p>
                  </div>
                </div>
                <Badge variant="success" size="sm">Verified Host</Badge>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                <div className="flex items-baseline justify-between mb-4">
                  <div className="tabular-nums">
                    <span className="text-3xl font-extrabold text-blue-900">
                      {formatCurrency(space.hourlyRate)}
                    </span>
                    <span className="text-sm text-slate-500"> /hr</span>
                  </div>
                  <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
                </div>

                <div className="mb-5">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                    Quick Duration Estimate
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 4, 8].map((hrs) => (
                      <button
                        key={hrs}
                        type="button"
                        onClick={() => setEstimatedHours(hrs)}
                        className={cn(
                          'py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer tabular-nums',
                          estimatedHours === hrs
                            ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        )}
                      >
                        {hrs}h
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/70 space-y-2 mb-5 text-sm">
                  <div className="flex justify-between tabular-nums">
                    <span className="text-slate-600">
                      {estimatedHours} hr{estimatedHours > 1 ? 's' : ''} estimated total
                    </span>
                    <span className="font-bold text-slate-900">{formatCurrency(estimatedPrice)}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-xs text-emerald-700 font-medium tabular-nums">
                      <span>Daily rate cap applied</span>
                      <span>Save {formatCurrency(savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/70 tabular-nums">
                    <span>Monthly pass</span>
                    <span>{formatCurrency(space.monthlyRate)}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    if (!user) {
                      router.push(`/login?callbackUrl=${encodeURIComponent(`/parking/${space.id}`)}`);
                    } else {
                      setShowBookingModal(true);
                    }
                  }}
                  disabled={!space.isActive || space.availableSlots === 0}
                >
                  {!space.isActive
                    ? 'Currently Inactive'
                    : space.availableSlots === 0
                    ? 'Fully Booked'
                    : `Reserve Spot (${formatCurrency(estimatedPrice)})`}
                </Button>
                <p className="text-center text-xs text-slate-500 mt-3">
                  Free cancellation up to 1 hour before arrival
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    leftIcon={<Navigation className="w-4 h-4" />}
                    onClick={openDirections}
                  >
                    Get Directions
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    leftIcon={<Share2 className="w-4 h-4" />}
                    onClick={handleShare}
                  >
                    Share Location
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    leftIcon={
                      <Heart className={cn('w-4 h-4', isSaved && 'fill-rose-500 text-rose-500')} />
                    }
                    onClick={handleToggleSave}
                  >
                    {isSaved ? 'Saved to Favorites' : 'Save for Later'}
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
        initialDurationHours={estimatedHours}
        onClose={() => setShowBookingModal(false)}
        onBookingComplete={handleBookingComplete}
      />
    </MainLayout>
  );
}
