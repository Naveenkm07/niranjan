'use client';

import { useState } from 'react';
import { User, Car, CreditCard, Bell, Shield, LogOut, Plus, Trash2, Edit, Check, Mail, Phone, Building2, Smartphone, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { MainLayout } from '@/components/layout/MainLayout';
import { useAppStore } from '@/lib/store';
import { showToast } from '@/components/ui/Toast';
import { VehicleType } from '@/types';
import Link from 'next/link';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'vehicles', label: 'Vehicles', icon: Car },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function ProfilePage() {
  const { user, logout, savedVehicles, addSavedVehicle, removeSavedVehicle, paymentMethods, addPaymentMethod, removePaymentMethod, userType, setUserType } = useAppStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<{ number: string; type: VehicleType } | null>(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [vehicleForm, setVehicleForm] = useState({
    number: '',
    type: 'car' as VehicleType,
  });

  const [paymentForm, setPaymentForm] = useState({
    type: 'upi' as 'upi' | 'card' | 'wallet',
    details: '',
  });

  const [notifications, setNotifications] = useState({
    emailBookings: true,
    smsBookings: false,
    push: true,
    promotions: false,
    weeklyDigest: true,
  });

  if (!user) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h1>
              <p className="text-gray-500 mb-6">Please login to access your profile.</p>
              <Link href="/login">
                <Button>Login</Button>
              </Link>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const handleProfileSave = () => {
    showToast('Profile updated successfully', 'success');
  };

  const handleAddVehicle = () => {
    if (!vehicleForm.number.trim()) return;
    addSavedVehicle({ number: vehicleForm.number.toUpperCase(), type: vehicleForm.type });
    setVehicleForm({ number: '', type: 'car' });
    setShowAddVehicle(false);
    showToast('Vehicle added successfully', 'success');
  };

  const handleAddPayment = () => {
    if (!paymentForm.details.trim()) return;
    const last4 = paymentForm.details.replace(/\D/g, '').slice(-4) || '****';
    addPaymentMethod({ type: paymentForm.type, details: paymentForm.details, last4 });
    setPaymentForm({ type: 'upi', details: '' });
    setShowAddPayment(false);
    showToast('Payment method added', 'success');
  };

  const handleRemoveVehicle = (number: string) => {
    removeSavedVehicle(number);
    showToast('Vehicle removed', 'success');
  };

  const handleRemovePayment = (last4: string) => {
    removePaymentMethod(last4);
    showToast('Payment method removed', 'success');
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
            <p className="text-gray-600 mt-1">Manage your account settings and preferences</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-900 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="text-left hidden sm:block">
              <p className="font-medium text-gray-900">{user.name}</p>
              <p className="text-sm text-gray-500 capitalize">{userType}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 overflow-x-auto">
            <nav className="flex gap-1 p-1" aria-label="Profile tabs">
              {tabs.map(tab => {
                const Icon = tab.icon;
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
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'profile' && (
              <div className="max-w-2xl space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-900 to-blue-600 flex items-center justify-center text-white font-bold text-3xl">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                    <p className="text-gray-500">{user.email}</p>
                    <Badge variant="outline" size="sm" className="mt-2">{userType}</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-100">
                  <Input
                    label="Full Name"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                    leftIcon={<User className="w-5 h-5 text-gray-400" />}
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                    leftIcon={<Mail className="w-5 h-5 text-gray-400" />}
                  />
                  <Input
                    label="Phone"
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                    leftIcon={<Phone className="w-5 h-5 text-gray-400" />}
                  />
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-100">
                  <Button onClick={handleProfileSave}>Save Changes</Button>
                </div>

                <div className="pt-8 border-t border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Type</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <label className={cn(
                      'p-4 rounded-xl border-2 cursor-pointer transition-all text-center',
                      userType === 'user'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}>
                      <input
                        type="radio"
                        name="accountType"
                        value="user"
                        checked={userType === 'user'}
                        onChange={() => setUserType('user')}
                        className="sr-only"
                      />
                      <User className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="font-medium">Personal Account</p>
                      <p className="text-sm text-gray-500">Find & book parking</p>
                    </label>
                    <label className={cn(
                      'p-4 rounded-xl border-2 cursor-pointer transition-all text-center',
                      userType === 'owner'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}>
                      <input
                        type="radio"
                        name="accountType"
                        value="owner"
                        checked={userType === 'owner'}
                        onChange={() => setUserType('owner')}
                        className="sr-only"
                      />
                      <Building2 className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="font-medium">Owner Account</p>
                      <p className="text-sm text-gray-500">List & manage parking spaces</p>
                    </label>
                  </div>
                </div>

                <div className="pt-8 border-t border-gray-100">
                  <Button variant="danger" onClick={() => setShowDeleteAccount(true)} className="w-full">
                    <Trash2 className="w-4 h-4 mr-2" /> Delete Account
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'vehicles' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Saved Vehicles</h2>
                  <Button onClick={() => setShowAddVehicle(true)} leftIcon={<Plus className="w-4 h-4" />}>
                    Add Vehicle
                  </Button>
                </div>

                {savedVehicles.length === 0 ? (
                  <div className="text-center py-12">
                    <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No saved vehicles</h3>
                    <p className="text-gray-500 mb-6">Add a vehicle for faster booking</p>
                    <Button onClick={() => setShowAddVehicle(true)} leftIcon={<Plus className="w-4 h-4" />}>
                      Add Your First Vehicle
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedVehicles.map((vehicle, index) => (
                      <div key={vehicle.number} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center text-2xl">
                            {vehicle.type === 'car' && '🚗'}
                            {vehicle.type === 'bike' && '🏍️'}
                            {vehicle.type === 'ev' && '🔋'}
                            {vehicle.type === 'truck' && '🚛'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{vehicle.number}</p>
                            <p className="text-sm text-gray-500 capitalize">{vehicle.type}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {index === 0 && <Badge variant="success" size="sm">Default</Badge>}
                          <Button variant="ghost" size="sm" onClick={() => setEditingVehicle(vehicle)} leftIcon={<Edit className="w-4 h-4" />}>
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleRemoveVehicle(vehicle.number)} leftIcon={<Trash2 className="w-4 h-4" />} className="text-red-600">
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Payment Methods</h2>
                  <Button onClick={() => setShowAddPayment(true)} leftIcon={<Plus className="w-4 h-4" />}>
                    Add Payment Method
                  </Button>
                </div>

                {paymentMethods.length === 0 ? (
                  <div className="text-center py-12">
                    <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No payment methods</h3>
                    <p className="text-gray-500 mb-6">Add a payment method for faster checkout</p>
                    <Button onClick={() => setShowAddPayment(true)} leftIcon={<Plus className="w-4 h-4" />}>
                      Add Payment Method
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {paymentMethods.map(method => (
                      <div key={method.last4} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center">
                            {method.type === 'upi' && <Smartphone className="w-6 h-6 text-gray-600" />}
                            {method.type === 'card' && <CreditCard className="w-6 h-6 text-gray-600" />}
                            {method.type === 'wallet' && <Wallet className="w-6 h-6 text-gray-600" />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 capitalize">{method.type}</p>
                            <p className="text-sm text-gray-500">Ending in {method.last4}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => handleRemovePayment(method.last4)} leftIcon={<Trash2 className="w-4 h-4" />} className="text-red-600">
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6 max-w-2xl">
                <h2 className="text-xl font-bold text-gray-900">Notification Preferences</h2>
                <div className="space-y-4">
                  {[
                    { key: 'emailBookings', label: 'Email notifications for bookings', description: 'Receive booking confirmations and reminders via email' },
                    { key: 'smsBookings', label: 'SMS notifications for bookings', description: 'Receive booking updates via text message' },
                    { key: 'push', label: 'Push notifications', description: 'Get real-time updates on your device' },
                    { key: 'promotions', label: 'Promotional offers', description: 'Receive special offers and discounts' },
                    { key: 'weeklyDigest', label: 'Weekly digest', description: 'Weekly summary of your parking activity' },
                  ].map(item => (
                    <label key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <p className="font-medium text-gray-900">{item.label}</p>
                        <p className="text-sm text-gray-500">{item.description}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications[item.key as keyof typeof notifications]}
                        onChange={(e) => setNotifications(prev => ({ ...prev, [item.key]: e.target.checked }))}
                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6 max-w-2xl">
                <h2 className="text-xl font-bold text-gray-900">Security Settings</h2>
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Change Password</p>
                        <p className="text-sm text-gray-500">Update your account password</p>
                      </div>
                      <Button variant="outline">Change</Button>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                        <p className="text-sm text-gray-500">Add an extra layer of security</p>
                      </div>
                      <Button variant="outline">Enable</Button>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Active Sessions</p>
                        <p className="text-sm text-gray-500">Manage your logged-in devices</p>
                      </div>
                      <Button variant="outline">View</Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <Modal
          isOpen={showAddVehicle}
          onClose={() => { setShowAddVehicle(false); setVehicleForm({ number: '', type: 'car' }); }}
          title="Add Vehicle"
          size="sm"
        >
          <div className="space-y-4">
            <Input
              label="Vehicle Number *"
              placeholder="KA 01 AB 1234"
              value={vehicleForm.number}
              onChange={(e) => setVehicleForm(prev => ({ ...prev, number: e.target.value.toUpperCase() }))}
              leftIcon={<Car className="w-5 h-5 text-gray-400" />}
            />
            <Select
              label="Vehicle Type *"
              value={vehicleForm.type}
              onChange={(e) => setVehicleForm(prev => ({ ...prev, type: e.target.value as VehicleType }))}
              options={[
                { value: 'car', label: '🚗 Car' },
                { value: 'bike', label: '🏍️ Bike' },
                { value: 'ev', label: '🔋 EV' },
                { value: 'truck', label: '🚛 Truck' },
              ]}
            />
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="secondary" onClick={() => setShowAddVehicle(false)}>Cancel</Button>
              <Button onClick={handleAddVehicle}>Add Vehicle</Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={showAddPayment}
          onClose={() => { setShowAddPayment(false); setPaymentForm({ type: 'upi', details: '' }); }}
          title="Add Payment Method"
          size="sm"
        >
          <div className="space-y-4">
            <Select
              label="Payment Type *"
              value={paymentForm.type}
              onChange={(e) => setPaymentForm(prev => ({ ...prev, type: e.target.value as 'upi' | 'card' | 'wallet' }))}
              options={[
                { value: 'upi', label: 'UPI' },
                { value: 'card', label: 'Credit/Debit Card' },
                { value: 'wallet', label: 'Wallet Balance' },
              ]}
            />
            {paymentForm.type !== 'wallet' && (
              <Input
                label={paymentForm.type === 'upi' ? 'UPI ID' : 'Card Number'}
                placeholder={paymentForm.type === 'upi' ? 'yourname@upi' : '1234 5678 9012 3456'}
                value={paymentForm.details}
                onChange={(e) => setPaymentForm(prev => ({ ...prev, details: e.target.value }))}
                leftIcon={paymentForm.type === 'upi' ? <Smartphone className="w-5 h-5 text-gray-400" /> : <CreditCard className="w-5 h-5 text-gray-400" />}
              />
            )}
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="secondary" onClick={() => setShowAddPayment(false)}>Cancel</Button>
              <Button onClick={handleAddPayment}>Add Payment Method</Button>
            </div>
          </div>
        </Modal>

        <ConfirmDialog
          isOpen={showDeleteAccount}
          onClose={() => setShowDeleteAccount(false)}
          onConfirm={() => { logout(); showToast('Account deleted', 'success'); }}
          title="Delete Account"
          message="Are you sure you want to delete your account? This action is irreversible and all your data will be permanently removed."
          confirmText="Delete Account"
          cancelText="Cancel"
          variant="danger"
        />
      </div>
    </MainLayout>
  );
}