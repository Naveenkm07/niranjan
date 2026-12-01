'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  QrCode,
  Download,
  Share2,
  MapPin,
  Clock,
  Car,
  Calendar,
  CreditCard,
  Smartphone,
  Wallet,
  ArrowLeft,
  Navigation,
} from 'lucide-react';
import { cn, formatCurrency, formatDateTime } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { MainLayout } from '@/components/layout/MainLayout';
import { QRCodeDisplay, downloadBookingQrPng } from '@/components/ui/QRCodeDisplay';
import { showToast } from '@/components/ui/Toast';
import { Booking, ParkingSpace, PaymentMethod } from '@/types';
import { useAppStore } from '@/lib/store';
import { getBookingByIdFromSql, getSpaceByIdFromSql } from '@/app/actions';

const paymentLabels: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Credit/Debit Card',
  wallet: 'Wallet Balance',
};

const paymentIcons: Record<PaymentMethod, React.ReactNode> = {
  upi: <Smartphone className="w-4 h-4" />,
  card: <CreditCard className="w-4 h-4" />,
  wallet: <Wallet className="w-4 h-4" />,
};

function BookingConfirmationPageContent() {
  const params = useParams();
  const { lastBooking, bookings } = useAppStore();
  const bookingId = params.id as string;

  const storeMatch =
    bookings.find((b) => b.id === bookingId) ||
    (lastBooking?.id === bookingId ? lastBooking : null);

  const [booking, setBooking] = useState<Booking | null>(storeMatch);
  const [space, setSpace] = useState<ParkingSpace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const dbBooking = await getBookingByIdFromSql(bookingId);
        const resolvedBooking = dbBooking || storeMatch;
        if (!active) return;
        setBooking(resolvedBooking);
        if (resolvedBooking) {
          const dbSpace = await getSpaceByIdFromSql(resolvedBooking.spaceId);
          if (active) setSpace(dbSpace);
        }
      } catch (err) {
        console.error('Failed to load booking confirmation:', err);
      } finally {
        if (active) {
          setIsLoading(false);
          setShowQr(true);
        }
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [bookingId, storeMatch]);

  const handleDownload = async () => {
    if (!booking) return;
    try {
      await downloadBookingQrPng(booking, space?.name || booking.spaceName);
      showToast('QR pass downloaded!', 'success');
    } catch {
      showToast('Failed to download QR pass', 'error');
    }
  };

  const handleShare = async () => {
    if (!booking) return;
    const placeName = space?.name || booking.spaceName;
    const summary = `Booking ID: ${booking.id}\nLocation: ${placeName}\nTime: ${formatDateTime(booking.startDatetime)} - ${formatDateTime(booking.endDatetime)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Parking Booking Confirmation',
          text: summary,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Booking details copied to clipboard!', 'success');
    } catch {
      showToast('Unable to copy details', 'error');
    }
  };

  if (isLoading && !booking) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent mx-auto" />
            <p className="mt-4 text-sm text-slate-500">Loading your parking pass...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!booking) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="text-center">
            <QrCode className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Booking Not Found</h1>
            <p className="text-slate-500 mb-6">
              The booking confirmation you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link href="/bookings">
              <Button>View My Bookings</Button>
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const spaceName = space?.name || booking.spaceName;
  const spaceArea = space?.area || 'Bangalore';
  const spaceImage = space?.images?.[0] || '/placeholder.svg';

  return (
    <MainLayout>
      <div className="py-10">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div
              className={cn(
                'inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto mb-4 transition-all',
                showQr ? 'animate-in zoom-in-95 duration-300' : 'opacity-0 scale-90'
              )}
            >
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
              {booking.status === 'cancelled' ? 'Booking Cancelled' : 'Your Parking Pass is Ready'}
            </h1>
            <p className="text-sm text-slate-600 mb-3">
              {booking.status === 'cancelled'
                ? 'This reservation has been cancelled'
                : 'Scan the QR code below at the facility gate for instant entry'}
            </p>
            <StatusBadge status={booking.status} size="md" />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-700 p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                  Digital Entry Pass
                </p>
                <h2 className="text-white font-bold text-lg mt-0.5">{spaceName}</h2>
                <p className="text-blue-100 text-xs mt-1 font-mono">ID: {booking.id}</p>
              </div>
              {space && (
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white/10 border-white/25 text-white hover:bg-white/20"
                  leftIcon={<Navigation className="w-4 h-4" />}
                  onClick={() =>
                    window.open(
                      `https://www.google.com/maps/dir/?api=1&destination=${space.lat},${space.lng}`,
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                >
                  Directions
                </Button>
              )}
            </div>

            <div className="p-6 sm:p-8 flex flex-col items-center bg-slate-50/70">
              <QRCodeDisplay
                value={booking.qrCode || `PARKING|${booking.id}|${booking.spaceId}|${booking.vehicleNumber}`}
                size={196}
                label={booking.id}
              />
              <div className="flex flex-wrap justify-center gap-3 mt-5">
                <Button variant="outline" size="sm" onClick={handleDownload} leftIcon={<Download className="w-4 h-4" />}>
                  Download PNG Pass
                </Button>
                <Button variant="outline" size="sm" onClick={handleShare} leftIcon={<Share2 className="w-4 h-4" />}>
                  Share Details
                </Button>
              </div>
            </div>

            <div className="relative border-t-2 border-dashed border-slate-200">
              <div className="absolute -top-3.5 -left-3.5 w-7 h-7 rounded-full bg-slate-50 border border-slate-200" />
              <div className="absolute -top-3.5 -right-3.5 w-7 h-7 rounded-full bg-slate-50 border border-slate-200" />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-xl bg-slate-900 flex-shrink-0 overflow-hidden">
                  <Image src={spaceImage} alt={spaceName} fill className="object-cover" sizes="64px" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 truncate">{spaceName}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    {spaceArea}, Bangalore
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                <BookingDetailItem
                  icon={<Calendar className="w-4 h-4" />}
                  label="Check-in"
                  value={formatDateTime(booking.startDatetime)}
                />
                <BookingDetailItem
                  icon={<Clock className="w-4 h-4" />}
                  label="Check-out"
                  value={formatDateTime(booking.endDatetime)}
                />
                <BookingDetailItem
                  icon={<Car className="w-4 h-4" />}
                  label="Vehicle"
                  value={`${booking.vehicleNumber} (${booking.vehicleType.toUpperCase()})`}
                />
                <BookingDetailItem
                  icon={<Clock className="w-4 h-4" />}
                  label="Duration"
                  value={`${booking.durationHours.toFixed(1)} hrs`}
                />
                <BookingDetailItem
                  icon={paymentIcons[booking.paymentMethod]}
                  label="Paid via"
                  value={paymentLabels[booking.paymentMethod]}
                />
                <BookingDetailItem
                  icon={<CreditCard className="w-4 h-4" />}
                  label="Total Paid"
                  value={
                    <span className="font-extrabold text-blue-900 text-base tabular-nums">
                      {formatCurrency(booking.totalPrice)}
                    </span>
                  }
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Link href="/bookings" className="flex-1">
              <Button variant="secondary" fullWidth>
                <ArrowLeft className="w-4 h-4 mr-1.5" /> My Bookings
              </Button>
            </Link>
            <Link href="/search" className="flex-1">
              <Button fullWidth>Find More Parking</Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

function BookingDetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100">
      <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <div className="font-semibold text-slate-900 text-xs sm:text-sm tabular-nums">{value}</div>
    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent mx-auto" />
            <p className="mt-4 text-sm text-slate-500">Loading booking...</p>
          </div>
        </div>
      }
    >
      <BookingConfirmationPageContent />
    </Suspense>
  );
}
