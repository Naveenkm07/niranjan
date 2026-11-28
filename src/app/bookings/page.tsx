'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Car, MapPin, QrCode, Edit, Trash2, ChevronRight, Filter, X, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Booking, BookingStatus } from '@/types';
import { MOCK_PARKING_SPACES } from '@/lib/mockData';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useAppStore } from '@/lib/store';

const tabs = [
  { id: 'upcoming', label: 'Upcoming', icon: Calendar, count: 0 },
  { id: 'active', label: 'Active', icon: Clock, count: 0 },
  { id: 'past', label: 'Past', icon: Calendar, count: 0 },
  { id: 'cancelled', label: 'Cancelled', icon: X, count: 0 },
];

export default function MyBookingsPage() {
  const { user, bookings, updateBooking, cancelBooking, setCurrentPage, setLastBooking } = useAppStore();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [showCancelDialog, setShowCancelDialog] = useState<Booking | null>(null);
  const [showQrModal, setShowQrModal] = useState<Booking | null>(null);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Login to View Bookings</h1>
            <p className="text-gray-500 mb-6">Please login to access your booking history and manage reservations.</p>
            <div className="flex flex-col gap-3">
              <Link href="/login">
                <Button className="w-full">Login</Button>
              </Link>
              <Link href="/signup">
                <Button variant="outline" className="w-full">Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const now = new Date();
  const categorizedBookings = bookings.reduce((acc, booking) => {
    const start = new Date(booking.startDatetime);
    const end = new Date(booking.endDatetime);
    const space = MOCK_PARKING_SPACES.find(s => s.id === booking.spaceId);

    if (booking.status === 'cancelled') {
      acc.cancelled.push({ ...booking, space });
    } else if (booking.status === 'completed') {
      acc.past.push({ ...booking, space });
    } else if (now >= start && now <= end) {
      acc.active.push({ ...booking, space });
    } else if (now < start) {
      acc.upcoming.push({ ...booking, space });
    } else {
      acc.past.push({ ...booking, space });
    }
    return acc;
  }, {
    upcoming: [] as (Booking & { space?: any })[],
    active: [] as (Booking & { space?: any })[],
    past: [] as (Booking & { space?: any })[],
    cancelled: [] as (Booking & { space?: any })[],
  });

  tabs[0].count = categorizedBookings.upcoming.length;
  tabs[1].count = categorizedBookings.active.length;
  tabs[2].count = categorizedBookings.past.length;
  tabs[3].count = categorizedBookings.cancelled.length;

  const currentBookings = categorizedBookings[activeTab as keyof typeof categorizedBookings];

  const handleViewQr = (booking: Booking) => {
    setLastBooking(booking);
    setShowQrModal(booking);
  };

  const handleCancel = (booking: Booking) => {
    setShowCancelDialog(booking);
  };

  const confirmCancel = (booking: Booking) => {
    cancelBooking(booking.id);
    setShowCancelDialog(null);
  };

  const getStatusConfig = (status: BookingStatus) => {
    const configs = {
      confirmed: { label: 'Upcoming', variant: 'info' as const },
      active: { label: 'Active', variant: 'success' as const },
      completed: { label: 'Completed', variant: 'default' as const },
      cancelled: { label: 'Cancelled', variant: 'danger' as const },
    };
    return configs[status];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
            <p className="text-gray-600 mt-1">Manage your parking reservations</p>
          </div>
          <Link href="/search">
            <Button leftIcon={<MapPin className="w-4 h-4" />}>
              Find Parking
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 overflow-x-auto">
            <nav className="flex gap-1 p-1" aria-label="Booking tabs">
              {tabs.map(tab => {
                const Icon = tab.icon;
                const bookingsArray = categorizedBookings[tab.id as keyof typeof categorizedBookings];
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    <span className={cn(
                      'px-2 py-0.5 text-xs font-medium rounded-full',
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-600'
                    )}>
                      {bookingsArray.length}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {currentBookings.length === 0 ? (
              <div className="text-center py-16">
                {activeTab === 'upcoming' && <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />}
                {activeTab === 'active' && <Clock className="w-16 h-16 text-blue-300 mx-auto mb-4" />}
                {activeTab === 'past' && <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />}
                {activeTab === 'cancelled' && <X className="w-16 h-16 text-gray-300 mx-auto mb-4" />}
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {activeTab === 'upcoming' ? 'No upcoming bookings' :
                   activeTab === 'active' ? 'No active bookings' :
                   activeTab === 'past' ? 'No past bookings' :
                   'No cancelled bookings'}
                </h3>
                <p className="text-gray-500 mb-6">
                  {activeTab === 'upcoming' ? 'Book your first parking spot!' :
                   activeTab === 'active' ? 'Your active bookings will appear here' :
                   activeTab === 'past' ? 'Your booking history will appear here' :
                   'Cancelled bookings will appear here'}
                </p>
                {activeTab === 'upcoming' && (
                  <Link href="/search">
                    <Button leftIcon={<MapPin className="w-4 h-4" />}>Find Parking</Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {currentBookings.map(booking => {
                  const space = booking.space;
                  const config = getStatusConfig(booking.status);
                  const isActive = booking.status === 'active';
                  const isUpcoming = booking.status === 'confirmed';
                  const canCancel = isUpcoming || isActive;

                  return (
                    <div
                      key={booking.id}
                      className={cn(
                        'rounded-xl border p-4 transition-all',
                        isActive ? 'border-blue-200 bg-blue-50' : 'border-gray-100 hover:border-gray-200'
                      )}
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                            <img src={space?.images[0] || 'https://picsum.photos/seed/parking/100/100.jpg'} alt={space?.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="font-semibold text-gray-900 truncate">{space?.name}</h3>
                              <StatusBadge status={booking.status} size="sm" />
                            </div>
                            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {space?.area}, Bangalore
                            </p>
                            <div className="flex flex-wrap gap-2 mt-2 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDateTime(booking.startDatetime).split(' at ')[0]}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDateTime(booking.startDatetime).split(' at ')[1]} - {formatDateTime(booking.endDatetime).split(' at ')[1]}
                              </span>
                              <span className="flex items-center gap-1">
                                <Car className="w-3 h-3" />
                                {booking.vehicleNumber}
                              </span>
                              <span className="flex items-center gap-1">
                                <span>⏱️</span>
                                {booking.durationHours.toFixed(1)} hrs
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3 md:flex-row md:items-center">
                          <div className="text-right">
                            <p className="text-2xl font-bold text-blue-900">{formatCurrency(booking.totalPrice)}</p>
                            <p className="text-sm text-gray-500">{booking.durationHours.toFixed(1)} hrs × {formatCurrency(space?.hourlyRate)}/hr</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {isUpcoming && (
                              <Button variant="outline" size="sm" onClick={() => handleViewQr(booking)} leftIcon={<QrCode className="w-4 h-4" />}>
                                View QR
                              </Button>
                            )}
                            {isActive && (
                              <Button variant="outline" size="sm" onClick={() => handleViewQr(booking)} leftIcon={<QrCode className="w-4 h-4" />}>
                                Show QR
                              </Button>
                            )}
                            {isUpcoming && (
                              <Button variant="outline" size="sm" onClick={() => handleCancel(booking)} leftIcon={<Trash2 className="w-4 h-4" />} className="text-red-600 border-red-200 hover:bg-red-50">
                                Cancel
                              </Button>
                            )}
                            {isUpcoming && (
                              <Button variant="ghost" size="sm" leftIcon={<Edit className="w-4 h-4" />}>
                                Modify
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!showCancelDialog}
        onClose={() => setShowCancelDialog(null)}
        onConfirm={() => showCancelDialog && confirmCancel(showCancelDialog)}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? You'll receive a full refund if cancelled at least 1 hour before the start time."
        confirmText="Yes, Cancel"
        cancelText="Keep Booking"
        variant="danger"
      />

      <Modal
        isOpen={!!showQrModal}
        onClose={() => setShowQrModal(null)}
        title="Booking QR Code"
        size="md"
      >
        {showQrModal && (
          <div className="text-center space-y-4">
            <div className="w-64 h-64 mx-auto bg-white rounded-xl p-4 border border-gray-200 shadow-inner flex items-center justify-center font-mono text-lg font-bold text-gray-900 border-2 border-dashed border-gray-300">
              {showQrModal.id}
            </div>
            <p className="text-gray-600">Show this QR code at the parking entrance</p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>Download</Button>
              <Button onClick={() => setShowQrModal(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}