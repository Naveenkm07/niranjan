'use client';

import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ParkingSpace, VehicleType, Amenity } from '@/types';
import { VEHICLE_TYPES, AMENITIES } from '@/lib/mockData';
import { formatCurrency } from '@/lib/utils';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface OwnerAddSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (space: Omit<ParkingSpace, 'id' | 'ownerId' | 'ownerName' | 'ownerPhone' | 'images' | 'rating' | 'reviews' | 'availableSlots' | 'availabilityPct' | 'dailyRate' | 'monthlyRate'>) => void;
  existingSpaces?: ParkingSpace[];
  initialData?: ParkingSpace | null;
}

export function OwnerAddSpaceModal({
  isOpen,
  onClose,
  onSubmit,
  existingSpaces = [],
  initialData = null,
}: OwnerAddSpaceModalProps) {
  const isEditing = !!initialData;
  const [formData, setFormData] = useState<Partial<ParkingSpace>>({
    name: '',
    area: '',
    address: '',
    lat: 12.9716,
    lng: 77.5946,
    totalSlots: 50,
    hourlyRate: 20,
    hours: '24/7',
    vehicleTypes: ['car', 'bike'],
    amenities: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [markerPosition, setMarkerPosition] = useState<[number, number]>([12.9716, 77.5946]);

  useEffect(() => {
    if (initialData) {
      setFormData({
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
      });
      setMarkerPosition([initialData.lat, initialData.lng]);
    } else {
      setFormData({
        name: '',
        area: '',
        address: '',
        lat: 12.9716,
        lng: 77.5946,
        totalSlots: 50,
        hourlyRate: 20,
        hours: '24/7',
        vehicleTypes: ['car', 'bike'],
        amenities: [],
      });
      setMarkerPosition([12.9716, 77.5946]);
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleVehicleTypeChange = (type: VehicleType) => {
    setFormData(prev => ({
      ...prev,
      vehicleTypes: prev.vehicleTypes?.includes(type)
        ? prev.vehicleTypes!.filter(t => t !== type)
        : [...(prev.vehicleTypes || []), type]
    }));
  };

  const handleAmenityChange = (amenity: Amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities?.includes(amenity)
        ? prev.amenities!.filter(a => a !== amenity)
        : [...(prev.amenities || []), amenity]
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Parking name is required';
    if (!formData.area?.trim()) newErrors.area = 'Area is required';
    if (!formData.address?.trim()) newErrors.address = 'Address is required';
    if (!formData.totalSlots || formData.totalSlots < 1) newErrors.totalSlots = 'Minimum 1 slot required';
    if (!formData.hourlyRate || formData.hourlyRate < 5) newErrors.hourlyRate = 'Minimum ₹5/hour required';
    if (!formData.vehicleTypes?.length) newErrors.vehicleTypes = 'Select at least one vehicle type';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      onSubmit({
        name: formData.name!,
        area: formData.area!,
        address: formData.address!,
        lat: markerPosition[0],
        lng: markerPosition[1],
        totalSlots: formData.totalSlots!,
        hourlyRate: formData.hourlyRate!,
        hours: formData.hours!,
        vehicleTypes: formData.vehicleTypes!,
        amenities: formData.amenities!,
        isActive: true,
      });
      onClose();
    } catch (error) {
      console.error('Submit failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const MapComponent = () => {
    const map = useMapEvents({
      click: (e) => {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        setMarkerPosition([lat, lng]);
        setFormData(prev => ({ ...prev, lat, lng }));
      },
      load: () => setMapReady(true),
    });
    return null;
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
          <div className="space-y-6">
            <Input
              label="Parking Name *"
              placeholder="e.g., Tech Park Parking"
              value={formData.name || ''}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name}
            />
            <Input
              label="Area/Neighborhood *"
              placeholder="e.g., Whitefield"
              value={formData.area || ''}
              onChange={(e) => handleChange('area', e.target.value)}
              error={errors.area}
            />
            <Textarea
              label="Full Address *"
              placeholder="Complete address with landmarks"
              value={formData.address || ''}
              onChange={(e) => handleChange('address', e.target.value)}
              error={errors.address}
              rows={3}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Total Slots *"
                type="number"
                min="1"
                max="1000"
                value={formData.totalSlots || 50}
                onChange={(e) => handleChange('totalSlots', parseInt(e.target.value) || 0)}
                error={errors.totalSlots}
              />
              <Input
                label="Hourly Rate (₹) *"
                type="number"
                min="5"
                max="500"
                value={formData.hourlyRate || 20}
                onChange={(e) => handleChange('hourlyRate', parseInt(e.target.value) || 0)}
                error={errors.hourlyRate}
              />
            </div>
            <Select
              label="Operating Hours"
              value={formData.hours || '24/7'}
              onChange={(e) => handleChange('hours', e.target.value)}
              options={[
                { value: '24/7', label: '24/7' },
                { value: '6:00 AM - 11:00 PM', label: '6:00 AM - 11:00 PM' },
                { value: '7:00 AM - 10:00 PM', label: '7:00 AM - 10:00 PM' },
                { value: 'Custom', label: 'Custom Hours' },
              ]}
            />
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Location on Map *</label>
              <p className="text-sm text-gray-500 mb-3">Click on the map to set the exact location</p>
              <div className="relative rounded-xl overflow-hidden border border-gray-200">
                {!mapReady ? (
                  <div className="w-full h-80 flex items-center justify-center bg-gray-50">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                    <p className="text-gray-500 mt-2">Loading map...</p>
                  </div>
                ) : (
                  <MapContainer
                    center={markerPosition}
                    zoom={15}
                    scrollWheelZoom={true}
                    className="w-full h-80"
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <MapComponent />
                    <Marker position={markerPosition}>
                      <MarkerIcon />
                    </Marker>
                  </MapContainer>
                )}
              </div>
              <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                <span className="font-medium">Selected: </span>
                {markerPosition[0].toFixed(6)}, {markerPosition[1].toFixed(6)}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Vehicle Types *</label>
              <div className="grid grid-cols-2 gap-3">
                {VEHICLE_TYPES.map(v => (
                  <label
                    key={v.value}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                      formData.vehicleTypes?.includes(v.value)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={formData.vehicleTypes?.includes(v.value) || false}
                      onChange={() => handleVehicleTypeChange(v.value)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="flex items-center gap-2 font-medium">
                      {v.icon} {v.label}
                    </span>
                  </label>
                ))}
              </div>
              {errors.vehicleTypes && <p className="mt-1 text-sm text-red-600">{errors.vehicleTypes}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Amenities</label>
              <div className="grid grid-cols-2 gap-3">
                {AMENITIES.map(a => (
                  <label
                    key={a.value}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                      formData.amenities?.includes(a.value)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenities?.includes(a.value) || false}
                      onChange={() => handleAmenityChange(a.value)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="flex items-center gap-2 font-medium">
                      {a.icon} {a.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Estimated Revenue</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-white rounded-lg border border-gray-100">
              <p className="text-2xl font-bold text-blue-900">{formatCurrency((formData.hourlyRate || 20) * (formData.totalSlots || 50) * 0.3)}</p>
              <p className="text-sm text-gray-500">Hourly (30% occupancy)</p>
            </div>
            <div className="p-4 bg-white rounded-lg border border-gray-100">
              <p className="text-2xl font-bold text-green-900">{formatCurrency((formData.hourlyRate || 20) * 8 * (formData.totalSlots || 50) * 0.5)}</p>
              <p className="text-sm text-gray-500">Daily (50% occupancy)</p>
            </div>
            <div className="p-4 bg-white rounded-lg border border-gray-100">
              <p className="text-2xl font-bold text-purple-900">{formatCurrency((formData.hourlyRate || 20) * 180 * (formData.totalSlots || 50) * 0.4)}</p>
              <p className="text-sm text-gray-500">Monthly (40% occupancy)</p>
            </div>
            <div className="p-4 bg-white rounded-lg border border-gray-100">
              <p className="text-2xl font-bold text-orange-900">{formatCurrency((formData.hourlyRate || 20) * 180 * 12 * (formData.totalSlots || 50) * 0.35)}</p>
              <p className="text-sm text-gray-500">Yearly (35% occupancy)</p>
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

function MarkerIcon() {
  return (
    <div className="w-8 h-8 bg-blue-600 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
      <MapPin className="w-4 h-4 text-white" />
    </div>
  );
}