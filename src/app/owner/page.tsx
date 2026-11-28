'use client';

import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { LayoutDashboard, Building2, List, BarChart3, Plus, Settings, TrendingUp, DollarSign, Car, Users, Clock, MoreVertical, Edit, Trash2, ToggleLeft, ToggleRight, Filter, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge, AvailabilityBadge } from '@/components/ui/Badge';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { ParkingSpace, Booking } from '@/types';
import { MOCK_PARKING_SPACES } from '@/lib/mockData';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import { OwnerAnalytics } from '@/components/owner/OwnerAnalytics';

const OwnerAddSpaceModal = dynamic(() => import('@/components/owner/OwnerAddSpaceModal').then(mod => mod.OwnerAddSpaceModal), { ssr: false });

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'spaces', label: 'My Spaces', icon: Building2 },
  { id: 'bookings', label: 'Bookings', icon: List },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function OwnerDashboardPage() {
  const { user, userType, ownerSpaces, ownerBookings, addOwnerSpace, updateOwnerSpace, deleteOwnerSpace, setCurrentPage } = useAppStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddSpace, setShowAddSpace] = useState(false);
  const [showEditSpace, setShowEditSpace] = useState<ParkingSpace | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<ParkingSpace | null>(null);

  if (!user || userType !== 'owner') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Owner Access Required</h1>
            <p className="text-gray-500 mb-6">Please login as an owner to access the dashboard.</p>
            <Link href="/login">
              <Button>Login as Owner</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeBookings = ownerBookings.filter(b => b.status === 'confirmed' || b.status === 'active');
  const completedBookings = ownerBookings.filter(b => b.status === 'completed');
  const totalRevenue = completedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const monthlyRevenue = completedBookings
    .filter(b => new Date(b.createdAt).getMonth() === new Date().getMonth())
    .reduce((sum, b) => sum + b.totalPrice, 0);
  const totalSlots = ownerSpaces.reduce((sum, s) => sum + s.totalSlots, 0);
  const availableSlots = ownerSpaces.reduce((sum, s) => sum + s.availableSlots, 0);

  const confirmDelete = (space: ParkingSpace) => {
    deleteOwnerSpace(space.id);
    setShowDeleteConfirm(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex h-16 items-center justify-between" aria-label="Owner navigation">
            <div className="flex items-center gap-8">
              <Link href="/owner" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-blue-600">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-gray-900">Owner Dashboard</span>
              </Link>
              <div className="hidden md:flex md:gap-1">
                {navItems.map(item => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.id}
                      href="#"
                      onClick={(e) => { e.preventDefault(); setActiveTab(item.id); }}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                        activeTab === item.id
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-50'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddSpace(true)}>
                Add Space
              </Button>
              <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-gray-50">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-900 to-blue-600 text-white font-medium">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">Owner</p>
                </div>
              </div>
            </div>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total Spaces" value={ownerSpaces.length} icon={Building2} color="blue" trend="+2 this month" />
              <StatCard title="Active Bookings" value={activeBookings.length} icon={Clock} color="green" trend={`${activeBookings.length} current`} />
              <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} color="purple" trend="All time" />
              <StatCard title="This Month" value={formatCurrency(monthlyRevenue)} icon={TrendingUp} color="orange" trend="Current month" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Bookings</h3>
                <div className="space-y-3">
                  {ownerBookings.slice(0, 5).map(booking => {
                    const space = ownerSpaces.find(s => s.id === booking.spaceId);
                    return (
                      <div key={booking.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0" />
                          <div>
                            <p className="font-medium text-gray-900">{space?.name}</p>
                            <p className="text-sm text-gray-500">{booking.vehicleNumber} • {formatDateTime(booking.startDatetime)}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-blue-900">{formatCurrency(booking.totalPrice)}</p>
                          <StatusBadge status={booking.status} size="sm" />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Link href="#bookings" onClick={(e) => { e.preventDefault(); setActiveTab('bookings'); }}>
                  <Button variant="ghost" className="w-full mt-4">View All Bookings</Button>
                </Link>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Space Occupancy</h3>
                <div className="space-y-4">
                  {ownerSpaces.map(space => (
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
                      <p className="text-xs text-gray-500 mt-1">{space.availableSlots}/{space.totalSlots} slots available</p>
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
                <p className="text-gray-500 mb-6">Add your first parking space to start earning revenue</p>
                <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddSpace(true)}>
                  Add Parking Space
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ownerSpaces.map(space => (
                  <div key={space.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-video relative overflow-hidden">
                      <img src={space.images[0]} alt={space.name} className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 flex gap-2">
                        <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
                        <Badge variant={space.isActive ? 'success' : 'outline'} size="sm">
                          {space.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-5 space-y-4">
                      <h3 className="font-bold text-gray-900">{space.name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {space.area}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-500 border-t border-gray-100 pt-4">
                        <span>{space.totalSlots} slots</span>
                        <span>{formatCurrency(space.hourlyRate)}/hr</span>
                        <span>⭐ {space.rating}</span>
                      </div>
                      <div className="flex gap-2 border-t border-gray-100 pt-4">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setShowEditSpace(space)} leftIcon={<Edit className="w-4 h-4" />}>
                          Edit
                        </Button>
                        <Button
                          variant={space.isActive ? 'outline' : 'ghost'}
                          size="sm"
                          className="flex-1"
                          onClick={() => updateOwnerSpace(space.id, { isActive: !space.isActive })}
                          leftIcon={space.isActive ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
                        >
                          {space.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setShowDeleteConfirm(space)}
                          leftIcon={<Trash2 className="w-4 h-4" />}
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
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Booking ID</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Space</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date & Time</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ownerBookings.map(booking => {
                    const space = ownerSpaces.find(s => s.id === booking.spaceId);
                    return (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-mono text-gray-900">{booking.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{space?.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{booking.vehicleNumber}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{formatDateTime(booking.startDatetime)}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{booking.durationHours.toFixed(1)} hrs</td>
                        <td className="px-6 py-4 text-sm font-semibold text-blue-900">{formatCurrency(booking.totalPrice)}</td>
                        <td className="px-6 py-4">
                          <StatusBadge status={booking.status} size="sm" />
                        </td>
                        <td className="px-6 py-4">
                          <Button variant="ghost" size="sm">View</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && <OwnerAnalytics spaces={ownerSpaces} bookings={ownerBookings} />}
      </div>

      <OwnerAddSpaceModal
        isOpen={showAddSpace}
        onClose={() => setShowAddSpace(false)}
        onSubmit={(space) => addOwnerSpace(space)}
        existingSpaces={ownerSpaces}
      />

      {showEditSpace && (
        <OwnerAddSpaceModal
          isOpen={true}
          onClose={() => setShowEditSpace(null)}
          onSubmit={(space) => updateOwnerSpace(showEditSpace!.id, space)}
          existingSpaces={ownerSpaces}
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
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, trend }: { title: string; value: string | number; icon: React.ComponentType<{ className?: string }>; color: string; trend: string }) {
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
        <div className={cn('w-14 h-14 rounded-xl flex items-center justify-center', colors[color as keyof typeof colors])}>
          <Icon className="w-7 h-7" />
        </div>
      </div>
    </div>
  );
}

import { MapPin } from 'lucide-react';