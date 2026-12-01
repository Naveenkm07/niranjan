'use client';

import { useState } from 'react';
import { cn, formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { LocationPickerMap } from '@/components/parking/ParkingMap';
import { ParkingSpace, VehicleType, Amenity } from '@/types';
import { VEHICLE_TYPES, AMENITIES } from '@/lib/mockData';

export interface OwnerSpaceFormValues {
  name: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  totalSlots: number;
  hourlyRate: number;
  hours: string;
  vehicleTypes: VehicleType[];
  amenities: Amenity[];
}

interface OwnerAddSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (space: OwnerSpaceFormValues) => Promise<void> | void;
  initialData?: ParkingSpace | null;
}

export function OwnerAddSpaceModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
}: OwnerAddSpaceModalProps) {
  const isEditing = !!initialData;
  const [formData, setFormData] = useState<OwnerSpaceFormValues>(() =>
    initialData
      ? {
          name: initialData.name,
          area: initialData.area,
          address: initialData.address,
          lat: initialData.lat,
          lng: initialData.lng,
          totalSlots: initialData.totalSlots,
          hourlyRate: initialData.hourlyRate,
          hours: initialData.hours,
          vehicleTypes: initialData.vehicleTypes,
          amenities: initialData.amenities,
        }
      : {
          name: '',
          area: '',
          address: '',
          lat: 12.9716,
          lng: 77.5946,
          totalSlots: 50,
          hourlyRate: 25,
          hours: '24/7',
          vehicleTypes: ['car', 'bike'],
          amenities: [],
        }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = <K extends keyof OwnerSpaceFormValues>(
    field: K,
    value: OwnerSpaceFormValues[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleVehicleTypeChange = (type: VehicleType) => {
    setFormData((prev) => ({
      ...prev,
      vehicleTypes: prev.vehicleTypes.includes(type)
        ? prev.vehicleTypes.filter((t) => t !== type)
        : [...prev.vehicleTypes, type],
    }));
    if (errors.vehicleTypes) {
      setErrors((prev) => ({ ...prev, vehicleTypes: '' }));
    }
  };

  const handleAmenityChange = (amenity: Amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Parking name is required';
    if (!formData.area.trim()) newErrors.area = 'Area is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.totalSlots || formData.totalSlots < 1) {
      newErrors.totalSlots = 'Minimum 1 slot required';
    }
    if (!formData.hourlyRate || formData.hourlyRate < 5) {
      newErrors.hourlyRate = 'Minimum ₹5/hour required';
    }
    if (formData.vehicleTypes.length === 0) {
      newErrors.vehicleTypes = 'Select at least one vehicle type';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Submit failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Parking Space' : 'Add New Parking Space'}
      size="xl"
      showCloseButton={!isSubmitting}
      closeOnOverlayClick={!isSubmitting}
      closeOnEscape={!isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-5">
            <Input
              label="Parking Name *"
              placeholder="e.g., Tech Park Parking"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name}
            />
            <Input
              label="Area/Neighborhood *"
              placeholder="e.g., Whitefield"
              value={formData.area}
              onChange={(e) => handleChange('area', e.target.value)}
              error={errors.area}
            />
            <Textarea
              label="Full Address *"
              placeholder="Complete address with landmarks"
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              error={errors.address}
              rows={3}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Total Slots *"
                type="number"
                min={1}
                max={1000}
                value={formData.totalSlots}
                onChange={(e) => handleChange('totalSlots', parseInt(e.target.value, 10) || 0)}
                error={errors.totalSlots}
              />
              <Input
                label="Hourly Rate (₹) *"
                type="number"
                min={5}
                max={500}
                value={formData.hourlyRate}
                onChange={(e) => handleChange('hourlyRate', parseInt(e.target.value, 10) || 0)}
                error={errors.hourlyRate}
              />
            </div>
            <Select
              label="Operating Hours"
              value={formData.hours}
              onChange={(e) => handleChange('hours', e.target.value)}
              options={[
                { value: '24/7', label: '24/7' },
                { value: '6:00 AM - 11:00 PM', label: '6:00 AM - 11:00 PM' },
                { value: '7:00 AM - 10:00 PM', label: '7:00 AM - 10:00 PM' },
                { value: '8:00 AM - 9:00 PM', label: '8:00 AM - 9:00 PM' },
              ]}
            />
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location on Map *
              </label>
              <p className="text-sm text-gray-500 mb-3">
                Click anywhere on the map to pin your parking entrance
              </p>
              {isOpen && (
                <LocationPickerMap
                  key={initialData?.id || 'new'}
                  initialCenter={[formData.lat, formData.lng]}
                  initialZoom={14}
                  height={256}
                  onLocationSelect={(lat, lng) => {
                    setFormData((prev) => ({ ...prev, lat, lng }));
                  }}
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vehicle Types *
              </label>
              <div className="grid grid-cols-2 gap-3">
                {VEHICLE_TYPES.map((v) => (
                  <label
                    key={v.value}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                      formData.vehicleTypes.includes(v.value)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={formData.vehicleTypes.includes(v.value)}
                      onChange={() => handleVehicleTypeChange(v.value)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="flex items-center gap-2 font-medium text-sm">
                      {v.icon} {v.label}
                    </span>
                  </label>
                ))}
              </div>
              {errors.vehicleTypes && (
                <p className="mt-1 text-sm text-red-600">{errors.vehicleTypes}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
              <div className="grid grid-cols-2 gap-3">
                {AMENITIES.map((a) => (
                  <label
                    key={a.value}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                      formData.amenities.includes(a.value)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(a.value)}
                      onChange={() => handleAmenityChange(a.value)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="flex items-center gap-2 font-medium text-sm">
                      {a.icon} {a.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-5">
          <h4 className="font-semibold text-gray-900 mb-3">Estimated Revenue Potential</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-white rounded-lg border border-gray-100">
              <p className="text-xl font-bold text-blue-900">
                {formatCurrency(formData.hourlyRate * formData.totalSlots * 0.3)}
              </p>
              <p className="text-xs text-gray-500">Hourly (30% occ.)</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-gray-100">
              <p className="text-xl font-bold text-green-900">
                {formatCurrency(formData.hourlyRate * 8 * formData.totalSlots * 0.5)}
              </p>
              <p className="text-xs text-gray-500">Daily (50% occ.)</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-gray-100">
              <p className="text-xl font-bold text-purple-900">
                {formatCurrency(formData.hourlyRate * 180 * formData.totalSlots * 0.4)}
              </p>
              <p className="text-xs text-gray-500">Monthly (40% occ.)</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-gray-100">
              <p className="text-xl font-bold text-orange-900">
                {formatCurrency(formData.hourlyRate * 180 * 12 * formData.totalSlots * 0.35)}
              </p>
              <p className="text-xs text-gray-500">Yearly (35% occ.)</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Space' : 'Add Parking Space'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
