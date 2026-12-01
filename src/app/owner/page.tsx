'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  List,
  BarChart3,
  Plus,
  TrendingUp,
  DollarSign,
  Clock,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  MapPin,
  CheckCircle,
} from 'lucide-react';
import { cn, formatCurrency, formatDateTime, toDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge, AvailabilityBadge } from '@/components/ui/Badge';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { MainLayout } from '@/components/layout/MainLayout';
import { showToast } from '@/components/ui/Toast';
import { ParkingSpace, Booking, BookingStatus } from '@/types';
import { useAppStore } from '@/lib/store';
import { OwnerAnalytics } from '@/components/owner/OwnerAnalytics';
import type { OwnerSpaceFormValues } from '@/components/owner/OwnerAddSpaceModal';
import {
  getOwnerSpacesFromSql,
  getOwnerBookingsFromSql,
  createOwnerSpaceInSql,
  updateOwnerSpaceInSql,
  deleteOwnerSpaceInSql,
  updateBookingInSql,
} from '@/app/actions';

const OwnerAddSpaceModal = dynamic(
  () => import('@/components/owner/OwnerAddSpaceModal').then((mod) => mod.OwnerAddSpaceModal),
  { ssr: false }
);

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'spaces', label: 'My Spaces', icon: Building2 },
  { id: 'bookings', label: 'Bookings', icon: List },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
] as const;

type OwnerTab = (typeof navItems)[number]['id'];

function OwnerDashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    user,
    userType,
    ownerSpaces,
    setOwnerSpaces,
    addOwnerSpace,
    updateOwnerSpace,
    deleteOwnerSpace,
    ownerBookings,
    setOwnerBookings,
  } = useAppStore();

  const tabParam = searchParams.get('tab') as OwnerTab | null;
  const activeTab: OwnerTab =
    tabParam && navItems.some((n) => n.id === tabParam) ? tabParam : 'overview';
  const setActiveTab = (tab: OwnerTab) => {
    router.replace(tab === 'overview' ? '/owner' : `/owner?tab=${tab}`);
  };
  const [showAddSpace, setShowAddSpace] = useState(false);
  const [showEditSpace, setShowEditSpace] = useState<ParkingSpace | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<ParkingSpace | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!user?.id || userType !== 'owner') return;
    let active = true;
    Promise.all([
      getOwnerSpacesFromSql(user.id),
      getOwnerBookingsFromSql(user.id),
    ])
      .then(([spaces, bookings]) => {
        if (!active) return;
        setOwnerSpaces(spaces);
        setOwnerBookings(bookings);
      })
      .catch((err) => {
        console.error('Failed to load owner dashboard data:', err);
      });
    return () => {
      active = false;
    };
  }, [user?.id, userType, setOwnerSpaces, setOwnerBookings]);

  if (!user || userType !== 'owner') {
    return (
      <MainLayout>
        <div className="min-h-[70vh] flex items-center justify-center px-4">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Owner Access Required</h1>
              <p className="text-gray-500 mb-6">
                Please login as a parking owner to access the dashboard.
              </p>
              <Link href="/login?callbackUrl=/owner">
                <Button>Login as Owner</Button>
              </Link>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const activeBookings = ownerBookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'active'
  );
  const paidBookings = ownerBookings.filter((b) => b.status !== 'cancelled');
  const totalRevenue = paidBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const nowMonth = new Date().getMonth();
  const nowYear = new Date().getFullYear();
  const monthlyRevenue = paidBookings
    .filter((b) => {
      const d = toDate(b.createdAt);
      return d.getMonth() === nowMonth && d.getFullYear() === nowYear;
    })
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const handleCreateSpace = async (form: OwnerSpaceFormValues) => {
    const created = await createOwnerSpaceInSql({
      ...form,
      ownerId: user.id,
      ownerName: user.name,
      ownerPhone: user.phone,
    });
    addOwnerSpace(created);
    showToast('Parking space published!', 'success');
  };

  const handleUpdateSpace = async (spaceId: string, form: OwnerSpaceFormValues) => {
    const updated = await updateOwnerSpaceInSql(spaceId, form);
    if (updated) {
      updateOwnerSpace(spaceId, updated);
      showToast('Parking space updated!', 'success');
    }
  };

  const handleToggleSpaceActive = async (space: ParkingSpace) => {
    const nextActive = !space.isActive;
    const updated = await updateOwnerSpaceInSql(space.id, { isActive: nextActive });
    if (updated) {
      updateOwnerSpace(space.id, updated);
      showToast(
        nextActive ? `${space.name} is now active` : `${space.name} deactivated`,
        'info'
      );
    }
  };

  const confirmDelete = async (space: ParkingSpace) => {
    await deleteOwnerSpaceInSql(space.id);
    deleteOwnerSpace(space.id);
    setOwnerBookings(ownerBookings.filter((b) => b.spaceId !== space.id));
    setShowDeleteConfirm(null);
    showToast('Parking space deleted', 'success');
  };

  const handleBookingStatusChange = async (booking: Booking, nextStatus: BookingStatus) => {
    const updated = await updateBookingInSql(booking.id, { status: nextStatus });
    if (updated) {
      setOwnerBookings(
        ownerBookings.map((b) => (b.id === booking.id ? updated : b))
      );
      setSelectedBooking(updated);
      const refreshedSpaces = await getOwnerSpacesFromSql(user.id);
      setOwnerSpaces(refreshedSpaces);
      showToast(`Booking marked as ${nextStatus}`, 'success');
    }
  };

  return (
    <MainLayout>
      <div className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex h-16 items-center justify-between gap-4" aria-label="Owner navigation">
            <div className="flex items-center gap-6 overflow-x-auto">
              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-blue-600">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg text-gray-900">Owner Portal</span>
              </div>
              <div className="flex gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={cn(
                        'flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
                        activeTab === item.id
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-50'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setShowAddSpace(true)}
              className="flex-shrink-0"
            >
              Add Space
            </Button>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Spaces"
                value={ownerSpaces.length}
                icon={Building2}
                color="blue"
                trend={`${ownerSpaces.filter((s) => s.isActive).length} active`}
              />
              <StatCard
                title="Active & Upcoming"
                value={activeBookings.length}
                icon={Clock}
                color="green"
                trend={`${ownerBookings.length} total bookings`}
              />
              <StatCard
                title="Total Revenue"
                value={formatCurrency(totalRevenue)}
                icon={DollarSign}
                color="purple"
                trend="All non-cancelled"
              />
              <StatCard
                title="This Month"
                value={formatCurrency(monthlyRevenue)}
                icon={TrendingUp}
                color="orange"
                trend="Current month"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Bookings</h3>
                {ownerBookings.length === 0 ? (
                  <p className="text-gray-500 text-sm py-8 text-center">
                    No bookings for your spaces yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {ownerBookings.slice(0, 5).map((booking) => {
                      const space = ownerSpaces.find((s) => s.id === booking.spaceId);
                      return (
                        <div
                          key={booking.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-gray-50"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {space?.name || booking.spaceName}
                            </p>
                            <p className="text-sm text-gray-500">
                              {booking.vehicleNumber} • {formatDateTime(booking.startDatetime)}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0 ml-3">
                            <p className="font-semibold text-blue-900">
                              {formatCurrency(booking.totalPrice)}
                            </p>
                            <StatusBadge status={booking.status} size="sm" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <Button
                  variant="ghost"
                  className="w-full mt-4"
                  onClick={() => setActiveTab('bookings')}
                >
                  View All Bookings
                </Button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Space Availability</h3>
                <div className="space-y-4">
                  {ownerSpaces.map((space) => (
                    <div key={space.id} className="p-3 rounded-xl bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">{space.name}</span>
                        <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all duration-300"
                          style={{ width: `${space.availabilityPct}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {space.availableSlots}/{space.totalSlots} slots available
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'spaces' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">My Parking Spaces</h2>
              <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddSpace(true)}>
                Add New Space
              </Button>
            </div>

            {ownerSpaces.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No parking spaces yet</h3>
                <p className="text-gray-500 mb-6">
                  Add your first parking space to start earning revenue
                </p>
                <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddSpace(true)}>
                  Add Parking Space
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ownerSpaces.map((space) => (
                  <div
                    key={space.id}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="aspect-video relative overflow-hidden bg-gray-100">
                      <Image
                        src={space.images[0] || '/placeholder.svg'}
                        alt={space.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <div className="absolute top-3 right-3 flex gap-2">
                        <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
                        <Badge variant={space.isActive ? 'success' : 'outline'} size="sm">
                          {space.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-5 space-y-4">
                      <div>
                        <h3 className="font-bold text-gray-900">{space.name}</h3>
                        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5" /> {space.area}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 border-t border-gray-100 pt-4">
                        <span>
                          {space.availableSlots}/{space.totalSlots} slots
                        </span>
                        <span>{formatCurrency(space.hourlyRate)}/hr</span>
                        <span>⭐ {space.rating}</span>
                      </div>
                      <div className="flex gap-2 border-t border-gray-100 pt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setShowEditSpace(space)}
                          leftIcon={<Edit className="w-4 h-4" />}
                        >
                          Edit
                        </Button>
                        <Button
                          variant={space.isActive ? 'outline' : 'ghost'}
                          size="sm"
                          className="flex-1"
                          onClick={() => handleToggleSpaceActive(space)}
                          leftIcon={
                            space.isActive ? (
                              <ToggleLeft className="w-4 h-4" />
                            ) : (
                              <ToggleRight className="w-4 h-4" />
                            )
                          }
                        >
                          {space.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setShowDeleteConfirm(space)}
                          leftIcon={<Trash2 className="w-4 h-4" />}
                          aria-label={`Delete ${space.name}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">All Bookings</h2>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Booking ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Space
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Vehicle
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Date &amp; Time
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ownerBookings.map((booking) => {
                    const space = ownerSpaces.find((s) => s.id === booking.spaceId);
                    return (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-mono text-gray-900">{booking.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {space?.name || booking.spaceName}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{booking.vehicleNumber}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {formatDateTime(booking.startDatetime)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {booking.durationHours.toFixed(1)} hrs
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-blue-900">
                          {formatCurrency(booking.totalPrice)}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={booking.status} size="sm" />
                        </td>
                        <td className="px-6 py-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedBooking(booking)}
                          >
                            Manage
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <OwnerAnalytics spaces={ownerSpaces} bookings={ownerBookings} />
        )}
      </div>

      {showAddSpace && (
        <OwnerAddSpaceModal
          isOpen={showAddSpace}
          onClose={() => setShowAddSpace(false)}
          onSubmit={handleCreateSpace}
        />
      )}

      {showEditSpace && (
        <OwnerAddSpaceModal
          isOpen={true}
          onClose={() => setShowEditSpace(null)}
          onSubmit={(space) => handleUpdateSpace(showEditSpace.id, space)}
          initialData={showEditSpace}
        />
      )}

      <ConfirmDialog
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        onConfirm={() => showDeleteConfirm && confirmDelete(showDeleteConfirm)}
        title="Delete Parking Space"
        message="Are you sure you want to delete this parking space? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      <Modal
        isOpen={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
        title="Manage Reservation"
        size="md"
      >
        {selectedBooking && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-xl space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Booking ID</span>
                <span className="font-mono font-semibold">{selectedBooking.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Space</span>
                <span className="font-medium">{selectedBooking.spaceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Vehicle</span>
                <span className="font-medium">
                  {selectedBooking.vehicleNumber} ({selectedBooking.vehicleType.toUpperCase()})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Window</span>
                <span className="font-medium">
                  {formatDateTime(selectedBooking.startDatetime)} -{' '}
                  {formatDateTime(selectedBooking.endDatetime)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount</span>
                <span className="font-bold text-blue-900">
                  {formatCurrency(selectedBooking.totalPrice)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Status</span>
                <StatusBadge status={selectedBooking.status} size="sm" />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-end pt-2">
              {selectedBooking.status === 'confirmed' && (
                <Button
                  size="sm"
                  onClick={() => handleBookingStatusChange(selectedBooking, 'active')}
                  leftIcon={<CheckCircle className="w-4 h-4" />}
                >
                  Check In (Active)
                </Button>
              )}
              {(selectedBooking.status === 'confirmed' || selectedBooking.status === 'active') && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleBookingStatusChange(selectedBooking, 'completed')}
                  >
                    Mark Completed
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleBookingStatusChange(selectedBooking, 'cancelled')}
                  >
                    Cancel Booking
                  </Button>
                </>
              )}
              <Button variant="ghost" size="sm" onClick={() => setSelectedBooking(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </MainLayout>
  );
}

export default function OwnerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      }
    >
      <OwnerDashboardContent />
    </Suspense>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  trend,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  trend: string;
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          <p className="text-sm text-gray-500 mt-2">{trend}</p>
        </div>
        <div
          className={cn(
            'w-14 h-14 rounded-xl flex items-center justify-center',
            colors[color as keyof typeof colors]
          )}
        >
          <Icon className="w-7 h-7" />
        </div>
      </div>
    </div>
  );
}
