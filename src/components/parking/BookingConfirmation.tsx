'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { CheckCircle, Download, Share2, MapPin, Clock, Car, Calendar, CreditCard, Smartphone } from 'lucide-react';
import { cn, formatCurrency, formatDateTime } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { QRCodeDisplay, downloadBookingQrPng } from '@/components/ui/QRCodeDisplay';
import { showToast } from '@/components/ui/Toast';
import { Booking, PaymentMethod } from '@/types';

const paymentLabels: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Credit/Debit Card',
  wallet: 'Wallet Balance',
};

interface BookingConfirmationProps {
  booking: Booking;
  spaceName: string;
  spaceArea: string;
  spaceImage: string;
  hourlyRate: number;
  onClose: () => void;
  onViewBookings: () => void;
  onFindMore: () => void;
}

export function BookingConfirmation({
  booking,
  spaceName,
  spaceArea,
  spaceImage,
  hourlyRate,
  onClose,
  onViewBookings,
  onFindMore,
}: BookingConfirmationProps) {
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowQr(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleDownload = async () => {
    try {
      await downloadBookingQrPng(booking, spaceName);
      showToast('QR pass downloaded!', 'success');
    } catch {
      showToast('Failed to download QR pass', 'error');
    }
  };

  const handleShare = async () => {
    const text = `Booking ID: ${booking.id}\nLocation: ${spaceName}\nTime: ${formatDateTime(booking.startDatetime)} - ${formatDateTime(booking.endDatetime)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Parking Booking Confirmation',
          text: `My parking booking at ${spaceName}: ${booking.id}`,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Booking details copied to clipboard!', 'success');
    } catch {
      showToast('Unable to copy details', 'error');
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      closeOnEscape={false}
      closeOnOverlayClick={false}
      showCloseButton={false}
    >
      <div className="space-y-6">
        <div className="text-center">
          <div className={cn(
            'inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-600 mx-auto mb-4',
            showQr ? 'animate-in zoom-in-95 duration-500' : 'opacity-0 scale-90'
          )}>
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-600">Your parking spot has been reserved successfully</p>
        </div>

        <div className={cn(
          'bg-gray-50 rounded-2xl p-6',
          showQr ? 'animate-in slide-in-from-bottom-4 duration-500' : 'opacity-0'
        )}>
          <div className="flex items-center justify-center mb-6">
            <QRCodeDisplay
              value={booking.qrCode || `PARKING|${booking.id}|${booking.spaceId}|${booking.vehicleNumber}`}
              size={200}
              label={booking.id}
            />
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
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-900 to-blue-600 p-4">
            <h3 className="text-white font-semibold">Booking Details</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="relative w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                <Image src={spaceImage || '/placeholder.svg'} alt={spaceName} fill className="object-cover" sizes="80px" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-900">{spaceName}</h4>
                <p className="text-sm text-gray-500">{spaceArea}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
              <BookingDetailItem icon={<MapPin className="w-5 h-5" />} label="Location" value={spaceName} />
              <BookingDetailItem icon={<Calendar className="w-5 h-5" />} label="Date" value={formatDateTime(booking.startDatetime).split(' at ')[0]} />
              <BookingDetailItem icon={<Clock className="w-5 h-5" />} label="Time" value={`${formatDateTime(booking.startDatetime).split(' at ')[1]} - ${formatDateTime(booking.endDatetime).split(' at ')[1]}`} />
              <BookingDetailItem icon={<Car className="w-5 h-5" />} label="Vehicle" value={booking.vehicleNumber} />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
              <BookingDetailItem icon={<Clock className="w-5 h-5" />} label="Duration" value={`${booking.durationHours.toFixed(1)} hrs`} />
              <BookingDetailItem icon={<CreditCard className="w-5 h-5" />} label="Payment" value={paymentLabels[booking.paymentMethod]} />
              <BookingDetailItem icon={<Smartphone className="w-5 h-5" />} label="Rate" value={`${formatCurrency(hourlyRate)}/hr`} />
              <BookingDetailItem icon={<CheckCircle className="w-5 h-5 text-green-500" />} label="Status" value={<Badge variant="success">{booking.status}</Badge>} />
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-between items-baseline">
              <span className="text-lg font-semibold text-gray-900">Total Paid</span>
              <span className="text-2xl font-bold text-blue-900">{formatCurrency(booking.totalPrice)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Done
          </Button>
          <Button onClick={onViewBookings} className="flex-1">
            View My Bookings
          </Button>
          <Button variant="outline" onClick={onFindMore} className="flex-1">
            Find More Parking
          </Button>
        </div>
      </div>
    </Modal>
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

function Badge({ variant, children }: { variant: 'success'; children: React.ReactNode }) {
  const colors = {
    success: 'bg-green-50 text-green-700',
  };
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colors[variant]}`}>
      {children}
    </span>
  );
}