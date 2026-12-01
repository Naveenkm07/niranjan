'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  Clock,
  Car,
  MapPin,
  QrCode,
  Edit,
  Trash2,
  X,
  Download,
  AlertCircle,
} from 'lucide-react';
import {
  cn,
  formatCurrency,
  formatDateTime,
  parseLocalDate,
  parseLocalTime,
  toDate,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { MainLayout } from '@/components/layout/MainLayout';
import { QRCodeDisplay, downloadBookingQrPng } from '@/components/ui/QRCodeDisplay';
import { showToast } from '@/components/ui/Toast';
import { Booking, BookingStatus, ParkingSpace } from '@/types';
import { useAppStore } from '@/lib/store';
import {
  getBookingsFromSql,
  getSpacesFromSql,
  cancelBookingInSql,
  updateBookingInSql,
} from '@/app/actions';

type CategorizedBooking = Booking & {
  space?: ParkingSpace;
  effectiveStatus: BookingStatus;
};

export default function MyBookingsPage() {
  const {
    user,
    bookings,
    setBookings,
    updateBooking,
    cancelBooking,
    setLastBooking,
    creditWallet,
  } = useAppStore();

  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'active' | 'past' | 'cancelled'>('upcoming');
  const [showCancelDialog, setShowCancelDialog] = useState<CategorizedBooking | null>(null);
  const [showQrModal, setShowQrModal] = useState<CategorizedBooking | null>(null);
  const [editingBooking, setEditingBooking] = useState<CategorizedBooking | null>(null);
  const [editForm, setEditForm] = useState({
    vehicleNumber: '',
    startDateStr: '',
    startTimeStr: '',
    endDateStr: '',
    endTimeStr: '',
  });
  const [editError, setEditError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    Promise.all([getBookingsFromSql(user.id), getSpacesFromSql()])
      .then(([dbBookings, dbSpaces]) => {
        if (!active) return;
        setSpaces(dbSpaces);
        if (dbBookings.length > 0) {
          setBookings(dbBookings);
        }
      })
      .catch((err) => {
        console.error('Failed to load bookings:', err);
      });
    return () => {
      active = false;
    };
  }, [user?.id, setBookings]);

  if (!user) {
    return (
      <MainLayout>
        <div className="min-h-[70vh] flex items-center justify-center px-4">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Login to View Bookings</h1>
              <p className="text-gray-500 mb-6">
                Please login to access your booking history and manage reservations.
              </p>
              <div className="flex flex-col gap-3">
                <Link href="/login?callbackUrl=/bookings">
                  <Button className="w-full">Login</Button>
                </Link>
                <Link href="/signup">
                  <Button variant="outline" className="w-full">
                    Sign Up
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const now = new Date();
  const userBookings = bookings.filter((b) => !b.userId || b.userId === user.id);

  const categorizedBookings = userBookings.reduce(
    (acc, booking) => {
      const start = toDate(booking.startDatetime);
      const end = toDate(booking.endDatetime);
      const space = spaces.find((s) => s.id === booking.spaceId);

      if (booking.status === 'cancelled') {
        acc.cancelled.push({ ...booking, space, effectiveStatus: 'cancelled' });
      } else if (booking.status === 'completed' || now > end) {
        acc.past.push({ ...booking, space, effectiveStatus: 'completed' });
      } else if (booking.status === 'active' || (now >= start && now <= end)) {
        acc.active.push({ ...booking, space, effectiveStatus: 'active' });
      } else {
        acc.upcoming.push({ ...booking, space, effectiveStatus: 'confirmed' });
      }
      return acc;
    },
    {
      upcoming: [] as CategorizedBooking[],
      active: [] as CategorizedBooking[],
      past: [] as CategorizedBooking[],
      cancelled: [] as CategorizedBooking[],
    }
  );

  const tabs: { id: 'upcoming' | 'active' | 'past' | 'cancelled'; label: string; icon: typeof Calendar; count: number }[] = [
    { id: 'upcoming', label: 'Upcoming', icon: Calendar, count: categorizedBookings.upcoming.length },
    { id: 'active', label: 'Active', icon: Clock, count: categorizedBookings.active.length },
    { id: 'past', label: 'Past', icon: Calendar, count: categorizedBookings.past.length },
    { id: 'cancelled', label: 'Cancelled', icon: X, count: categorizedBookings.cancelled.length },
  ];

  const currentBookings = categorizedBookings[activeTab];

  const handleViewQr = (booking: CategorizedBooking) => {
    setLastBooking(booking);
    setShowQrModal(booking);
  };

  const handleDownloadQr = async (booking: CategorizedBooking) => {
    try {
      await downloadBookingQrPng(booking, booking.space?.name || booking.spaceName);
      showToast('QR pass downloaded!', 'success');
    } catch {
      showToast('Failed to download QR pass', 'error');
    }
  };

  const confirmCancel = async (booking: CategorizedBooking) => {
    setIsSaving(true);
    try {
      await cancelBookingInSql(booking.id);
      cancelBooking(booking.id);
      const hoursUntilStart = (toDate(booking.startDatetime).getTime() - Date.now()) / (1000 * 60 * 60);
      if (hoursUntilStart >= 1) {
        creditWallet(booking.totalPrice);
        showToast(
          `Booking cancelled. ${formatCurrency(booking.totalPrice)} refunded to wallet.`,
          'success'
        );
      } else {
        showToast('Booking cancelled (within 1 hr of start, no refund).', 'info');
      }
      setShowCancelDialog(null);
    } catch {
      showToast('Failed to cancel booking', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const openModifyModal = (booking: CategorizedBooking) => {
    const start = toDate(booking.startDatetime);
    const end = toDate(booking.endDatetime);
    setEditingBooking(booking);
    setEditForm({
      vehicleNumber: booking.vehicleNumber,
      startDateStr: toLocalDateInputValue(start),
      startTimeStr: toLocalTimeInputValue(start),
      endDateStr: toLocalDateInputValue(end),
      endTimeStr: toLocalTimeInputValue(end),
    });
    setEditError('');
  };

  const handleSaveModify = async () => {
    if (!editingBooking) return;
    const start = parseLocalTime(editForm.startTimeStr, parseLocalDate(editForm.startDateStr));
    const end = parseLocalTime(editForm.endTimeStr, parseLocalDate(editForm.endDateStr));

    if (!editForm.vehicleNumber.trim()) {
      setEditError('Vehicle number is required');
      return;
    }
    if (start.getTime() < Date.now() - 5 * 60 * 1000) {
      setEditError('Start time cannot be in the past');
      return;
    }
    if (end <= start) {
      setEditError('End time must be after start time');
      return;
    }
    const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    if (diffHours < 0.5) {
      setEditError('Minimum booking duration is 30 minutes');
      return;
    }

    const hourlyRate = editingBooking.space?.hourlyRate ?? editingBooking.hourlyRate;
    const dailyRate = editingBooking.space?.dailyRate ?? hourlyRate * 8;
    const rawTotal = Math.round(diffHours * hourlyRate);
    const nextPrice =
      diffHours >= 8
        ? Math.min(rawTotal, dailyRate * Math.ceil(diffHours / 24))
        : rawTotal;

    setIsSaving(true);
    try {
      const updated = await updateBookingInSql(editingBooking.id, {
        vehicleNumber: editForm.vehicleNumber.trim().toUpperCase(),
        startDatetime: start.toISOString(),
        endDatetime: end.toISOString(),
        durationHours: Math.round(diffHours * 10) / 10,
        totalPrice: nextPrice,
      });

      updateBooking(editingBooking.id, {
        vehicleNumber: updated?.vehicleNumber ?? editForm.vehicleNumber.trim().toUpperCase(),
        startDatetime: start,
        endDatetime: end,
        durationHours: Math.round(diffHours * 10) / 10,
        totalPrice: nextPrice,
      });
      setEditingBooking(null);
      showToast('Booking updated successfully!', 'success');
    } catch {
      setEditError('Failed to update booking');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
            <p className="text-gray-600 mt-1">Manage your parking reservations</p>
          </div>
          <Link href="/search">
            <Button leftIcon={<MapPin className="w-4 h-4" />}>Find Parking</Button>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 overflow-x-auto">
            <nav className="flex gap-1 p-2" aria-label="Booking tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    <span
                      className={cn(
                        'px-2 py-0.5 text-xs font-medium rounded-full',
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600'
                      )}
                    >
                      {tab.count}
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
                  {activeTab === 'upcoming'
                    ? 'No upcoming bookings'
                    : activeTab === 'active'
                    ? 'No active bookings'
                    : activeTab === 'past'
                    ? 'No past bookings'
                    : 'No cancelled bookings'}
                </h3>
                <p className="text-gray-500 mb-6">
                  {activeTab === 'upcoming'
                    ? 'Book your first parking spot!'
                    : activeTab === 'active'
                    ? 'Your active bookings will appear here'
                    : activeTab === 'past'
                    ? 'Your booking history will appear here'
                    : 'Cancelled bookings will appear here'}
                </p>
                {activeTab === 'upcoming' && (
                  <Link href="/search">
                    <Button leftIcon={<MapPin className="w-4 h-4" />}>Find Parking</Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {currentBookings.map((booking) => {
                  const space = booking.space;
                  const displayName = space?.name || booking.spaceName;
                  const displayArea = space?.area ? `${space.area}, Bangalore` : 'Bangalore';
                  const isActive = booking.effectiveStatus === 'active';
                  const isUpcoming = booking.effectiveStatus === 'confirmed';

                  return (
                    <div
                      key={booking.id}
                      className={cn(
                        'rounded-xl border p-4 transition-all',
                        isActive ? 'border-blue-200 bg-blue-50/40' : 'border-gray-100 hover:border-gray-200'
                      )}
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className="relative w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                            <Image
                              src={space?.images?.[0] || '/placeholder.svg'}
                              alt={displayName}
                              fill
                              className="object-cover"
                              sizes="64px"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-3 flex-wrap">
                              <Link
                                href={`/booking/${booking.id}`}
                                className="font-semibold text-gray-900 hover:text-blue-700 truncate"
                              >
                                {displayName}
                              </Link>
                              <StatusBadge status={booking.effectiveStatus} size="sm" />
                            </div>
                            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {displayArea}
                            </p>
                            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDateTime(booking.startDatetime).split(' at ')[0]}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {formatDateTime(booking.startDatetime).split(' at ')[1]} -{' '}
                                {formatDateTime(booking.endDatetime).split(' at ')[1]}
                              </span>
                              <span className="flex items-center gap-1">
                                <Car className="w-3.5 h-3.5" />
                                {booking.vehicleNumber}
                              </span>
                              <span>⏱️ {booking.durationHours.toFixed(1)} hrs</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-start md:items-end gap-3">
                          <div className="md:text-right">
                            <p className="text-2xl font-bold text-blue-900">
                              {formatCurrency(booking.totalPrice)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {booking.durationHours.toFixed(1)} hrs ×{' '}
                              {formatCurrency(space?.hourlyRate ?? booking.hourlyRate)}/hr
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {(isUpcoming || isActive) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewQr(booking)}
                                leftIcon={<QrCode className="w-4 h-4" />}
                              >
                                {isActive ? 'Show QR' : 'View QR'}
                              </Button>
                            )}
                            {isUpcoming && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openModifyModal(booking)}
                                  leftIcon={<Edit className="w-4 h-4" />}
                                >
                                  Modify
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setShowCancelDialog(booking)}
                                  leftIcon={<Trash2 className="w-4 h-4" />}
                                  className="text-red-600 border-red-200 hover:bg-red-50"
                                >
                                  Cancel
                                </Button>
                              </>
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
        message="Are you sure you want to cancel this booking? You'll receive a full wallet refund if cancelled at least 1 hour before the start time."
        confirmText="Yes, Cancel"
        cancelText="Keep Booking"
        variant="danger"
        isLoading={isSaving}
      />

      <Modal
        isOpen={!!showQrModal}
        onClose={() => setShowQrModal(null)}
        title="Booking QR Code"
        size="md"
      >
        {showQrModal && (
          <div className="text-center space-y-4">
            <QRCodeDisplay
              value={
                showQrModal.qrCode ||
                `PARKING|${showQrModal.id}|${showQrModal.spaceId}|${showQrModal.vehicleNumber}`
              }
              size={220}
              label={showQrModal.id}
            />
            <p className="text-gray-600 text-sm">
              Show this QR code at <strong>{showQrModal.space?.name || showQrModal.spaceName}</strong>
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => handleDownloadQr(showQrModal)}
                leftIcon={<Download className="w-4 h-4" />}
              >
                Download
              </Button>
              <Button onClick={() => setShowQrModal(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!editingBooking}
        onClose={() => setEditingBooking(null)}
        title="Modify Booking"
        size="md"
      >
        {editingBooking && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vehicle Number
              </label>
              <input
                type="text"
                value={editForm.vehicleNumber}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    vehicleNumber: e.target.value.toUpperCase(),
                  }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={editForm.startDateStr}
                  min={toLocalDateInputValue(new Date())}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, startDateStr: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                <input
                  type="time"
                  value={editForm.startTimeStr}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, startTimeStr: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={editForm.endDateStr}
                  min={editForm.startDateStr}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, endDateStr: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                <input
                  type="time"
                  value={editForm.endTimeStr}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, endTimeStr: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl"
                />
              </div>
            </div>
            {editError && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> {editError}
              </p>
            )}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <Button variant="secondary" onClick={() => setEditingBooking(null)}>
                Cancel
              </Button>
              <Button onClick={handleSaveModify} isLoading={isSaving}>
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </MainLayout>
  );
}
