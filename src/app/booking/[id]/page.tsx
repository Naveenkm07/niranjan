'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { CheckCircle, QrCode, Download, Share2, MapPin, Clock, Car, Calendar, CreditCard, Smartphone, Wallet, ArrowLeft, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Booking, PaymentMethod } from '@/types';
import { MOCK_PARKING_SPACES } from '@/lib/mockData';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useAppStore } from '@/lib/store';

const paymentLabels: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Credit/Debit Card',
  wallet: 'Wallet Balance',
};

const paymentIcons: Record<PaymentMethod, React.ReactNode> = {
  upi: <Smartphone className="w-5 h-5" />,
  card: <CreditCard className="w-5 h-5" />,
  wallet: <Wallet className="w-5 h-5" />,
};

function BookingConfirmationPageContent() {
  const params = useParams();
  const router = useRouter();
  const { lastBooking, setLastBooking, setCurrentPage, user, bookings } = useAppStore();
  const bookingId = params.id as string;
  
  const [showQr, setShowQr] = useState(false);
  const booking = lastBooking || (bookingId ? bookings?.find(b => b.id === bookingId) : null);
  const space = booking ? MOCK_PARKING_SPACES.find(s => s.id === booking.spaceId) : null;

  useEffect(() => {
    const timer = setTimeout(() => setShowQr(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleDownload = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx || !booking || !space) return;

    canvas.width = 400;
    canvas.height = 400;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 400, 400);
    
    ctx.fillStyle = '#000';
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(booking.id, 200, 180);
    ctx.font = '14px monospace';
    ctx.fillText('Parking QR Code', 200, 220);
    ctx.fillText(`${space.name}`, 200, 250);
    ctx.fillText(`${formatDateTime(booking.startDatetime)}`, 200, 280);

    const link = document.createElement('a');
    link.download = `parking-qr-${booking.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleShare = async () => {
    if (!booking || !space) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Parking Booking Confirmation',
          text: `My parking booking at ${space.name}: ${booking.id}`,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(`Booking ID: ${booking.id}\nLocation: ${space.name}\nTime: ${formatDateTime(booking.startDatetime)} - ${formatDateTime(booking.endDatetime)}`);
      alert('Booking details copied to clipboard!');
    }
  };

  if (!booking || !space) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Not Found</h1>
          <p className="text-gray-500 mb-6">The booking confirmation you're looking for doesn't exist.</p>
          <Link href="/bookings">
            <Button>View My Bookings</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className={cn(
            'inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-600 mx-auto mb-4',
            showQr ? 'animate-in zoom-in-95 duration-500' : 'opacity-0 scale-90'
          )}>
            <CheckCircle className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-gray-600">Your parking spot has been reserved successfully</p>
          <Badge variant="success" size="lg" className="mt-4 inline-flex" icon={<Check className="w-4 h-4" />}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Badge>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-blue-900 to-blue-600 p-6">
            <h2 className="text-white font-semibold text-lg">Booking Details</h2>
            <p className="text-blue-100 text-sm mt-1">Booking ID: {booking.id}</p>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-center mb-6">
              <div className="relative w-64 h-64 bg-white rounded-xl p-4 border border-gray-200 shadow-inner flex items-center justify-center font-mono text-lg font-bold text-gray-900 border-2 border-dashed border-gray-300">
                {booking.id}
              </div>
            </div>

            <div className="flex justify-center gap-3 mb-6">
              <Button variant="outline" onClick={handleDownload} leftIcon={<Download className="w-4 h-4" />}>
                Download QR
              </Button>
              <Button variant="outline" onClick={handleShare} leftIcon={<Share2 className="w-4 h-4" />}>
                Share
              </Button>
            </div>

            <p className="text-center text-sm text-gray-500">
              Show this QR code at the parking entrance for verification
            </p>

            <div className="border-t border-gray-100 pt-6 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                  <Image src={space.images[0]} alt={space.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{space.name}</h3>
                  <p className="text-sm text-gray-500">{space.area}, Bangalore</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                <BookingDetailItem icon={<MapPin className="w-5 h-5" />} label="Location" value={space.name} />
                <BookingDetailItem icon={<Calendar className="w-5 h-5" />} label="Date" value={formatDateTime(booking.startDatetime).split(' at ')[0]} />
                <BookingDetailItem icon={<Clock className="w-5 h-5" />} label="Time" value={`${formatDateTime(booking.startDatetime).split(' at ')[1]} - ${formatDateTime(booking.endDatetime).split(' at ')[1]}`} />
                <BookingDetailItem icon={<Car className="w-5 h-5" />} label="Vehicle" value={booking.vehicleNumber} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                <BookingDetailItem icon={<Clock className="w-5 h-5" />} label="Duration" value={`${booking.durationHours.toFixed(1)} hrs`} />
                <BookingDetailItem icon={paymentIcons[booking.paymentMethod as PaymentMethod]} label="Payment" value={paymentLabels[booking.paymentMethod as PaymentMethod]} />
                <BookingDetailItem icon={<Smartphone className="w-5 h-5" />} label="Rate" value={`${formatCurrency(space.hourlyRate)}/hr`} />
                <BookingDetailItem icon={<CreditCard className="w-5 h-5" />} label="Total" value={<span className="font-bold text-blue-900 text-lg">{formatCurrency(booking.totalPrice)}</span>} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link href="/bookings">
            <Button variant="secondary" className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Bookings
            </Button>
          </Link>
          <Link href="/search">
            <Button className="flex-1">
              Find More Parking <ArrowLeft className="w-4 h-4 ml-2 -rotate-180" />
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="flex-1">
              Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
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
    <div className="text-center">
      <div className="text-gray-400 mb-1">{icon}</div>
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="font-medium text-gray-900">{value}</p>
    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div><p className="mt-4 text-gray-500">Loading booking...</p></div></div>}>
      <BookingConfirmationPageContent />
    </Suspense>
  );
}

import { Suspense } from 'react';