'use client';

import { useState, useRef, useEffect } from 'react';
import { X, ChevronDown, ChevronUp, Filter, Sliders } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Filters, VehicleType } from '@/types';
import { VEHICLE_TYPES, AMENITIES } from '@/lib/mockData';

interface FilterSidebarProps {
  filters: Filters;
  onFiltersChange: (filters: Partial<Filters>) => void;
  onReset: () => void;
  resultCount: number;
  className?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export function FilterSidebar({
  filters,
  onFiltersChange,
  onReset,
  resultCount,
  className,
  isOpen = true,
  onClose,
}: FilterSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    price: true,
    distance: true,
    availability: true,
    vehicle: true,
    amenities: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const hasActiveFilters = 
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 100 ||
    filters.distance < 20 ||
    filters.minAvailability > 0 ||
    filters.vehicleType !== 'all' ||
    filters.evCharging ||
    filters.covered ||
    filters.security;

  return (
    <aside
      className={cn(
        'bg-white rounded-2xl border border-gray-100 shadow-sm p-6',
        'h-full sticky top-24',
        className
      )}
      aria-label="Filters"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-gray-900">Filters</h2>
          {hasActiveFilters && (
            <span className="px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 rounded-full">
              Active
            </span>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            aria-label="Close filters"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-6">
        <FilterSection
          title="Price Range"
          icon="💰"
          expanded={expandedSections.price}
          onToggle={() => toggleSection('price')}
        >
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Min</span>
              <span className="font-medium text-gray-900">₹{filters.priceRange[0]}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Max</span>
              <span className="font-medium text-gray-900">₹{filters.priceRange[1]}</span>
            </div>
            <RangeSlider
              min={0}
              max={100}
              values={filters.priceRange}
              onChange={(values) => onFiltersChange({ priceRange: values })}
              step={5}
              unit="₹"
            />
          </div>
        </FilterSection>

        <FilterSection
          title="Max Distance"
          icon="📍"
          expanded={expandedSections.distance}
          onToggle={() => toggleSection('distance')}
        >
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Distance</span>
              <span className="font-medium text-gray-900">{filters.distance} km</span>
            </div>
            <SliderInput
              min={1}
              max={20}
              value={filters.distance}
              onChange={(value) => onFiltersChange({ distance: value })}
              step={1}
              unit="km"
            />
          </div>
        </FilterSection>

        <FilterSection
          title="Minimum Availability"
          icon="🟢"
          expanded={expandedSections.availability}
          onToggle={() => toggleSection('availability')}
        >
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Availability</span>
              <span className="font-medium text-gray-900">{filters.minAvailability}%</span>
            </div>
            <SliderInput
              min={0}
              max={100}
              value={filters.minAvailability}
              onChange={(value) => onFiltersChange({ minAvailability: value })}
              step={5}
              unit="%"
            />
          </div>
        </FilterSection>

        <FilterSection
          title="Vehicle Type"
          icon="🚗"
          expanded={expandedSections.vehicle}
          onToggle={() => toggleSection('vehicle')}
        >
          <div className="space-y-2">
            {['all', ...VEHICLE_TYPES.map(v => v.value)].map((type) => (
              <label
                key={type}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all',
                  filters.vehicleType === type
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-gray-50'
                )}
              >
                <input
                  type="radio"
                  name="vehicle-type"
                  value={type}
                  checked={filters.vehicleType === type}
                  onChange={() => onFiltersChange({ vehicleType: type as VehicleType | 'all' })}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="flex items-center gap-2">
                  {type !== 'all' && VEHICLE_TYPES.find(v => v.value === type)?.icon}
                  <span className="font-medium capitalize">{type === 'all' ? 'All Types' : type}</span>
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="Amenities"
          icon="✨"
          expanded={expandedSections.amenities}
          onToggle={() => toggleSection('amenities')}
        >
          <div className="grid grid-cols-2 gap-2">
            {AMENITIES.map((amenity) => (
              <label
                key={amenity.value}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all',
                  filters[amenity.value as keyof Filters]
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-gray-50'
                )}
              >
                <input
                  type="checkbox"
                  checked={filters[amenity.value as keyof Filters] as boolean}
                  onChange={(e) => onFiltersChange({ [amenity.value]: e.target.checked } as Partial<Filters>)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="flex items-center gap-1.5">
                  {amenity.icon}
                  <span className="font-medium">{amenity.label}</span>
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col gap-3">
        <Button
          variant={hasActiveFilters ? 'secondary' : 'outline'}
          fullWidth
          onClick={onReset}
          leftIcon={<X className="w-4 h-4" />}
        >
          Clear All Filters
        </Button>
        <Button
          variant="primary"
          fullWidth
          className="mt-2"
        >
          <span className="flex items-center justify-center gap-2">
            Show Results
            <span className="px-2 py-0.5 text-xs font-medium bg-white/20 rounded-full">
              {resultCount}
            </span>
          </span>
        </Button>
      </div>
    </aside>
  );
}

interface FilterSectionProps {
  title: string;
  icon: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function FilterSection({ title, icon, expanded, onToggle, children }: FilterSectionProps) {
  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{icon}</span>
          <h3 className="font-semibold text-gray-900">{title}</h3>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>
      {expanded && (
        <div className="p-4 animate-in slide-in-from-top-2 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}

interface RangeSliderProps {
  min: number;
  max: number;
  values: [number, number];
  onChange: (values: [number, number]) => void;
  step?: number;
  unit?: string;
}

function RangeSlider({ min, max, values, onChange, step = 1, unit = '' }: RangeSliderProps) {
  const [localValues, setLocalValues] = useState(values);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([null, null]);
  const activeThumb = useRef<-1 | 0 | 1>(-1);

  useEffect(() => {
    setLocalValues(values);
    updateThumbPositions();
  }, [values]);

  const updateThumbPositions = () => {
    if (!trackRef.current) return;
    const trackWidth = trackRef.current.offsetWidth;
    const leftPercent = ((localValues[0] - min) / (max - min)) * 100;
    const rightPercent = ((localValues[1] - min) / (max - min)) * 100;
    
    thumbRefs.current[0]?.style.setProperty('--left', `${leftPercent}%`);
    thumbRefs.current[1]?.style.setProperty('--left', `${rightPercent}%`);
    
    trackRef.current.style.setProperty('--range-start', `${leftPercent}%`);
    trackRef.current.style.setProperty('--range-end', `${rightPercent}%`);
  };

  const handleMouseDown = (index: 0 | 1, e: React.MouseEvent) => {
    e.preventDefault();
    activeThumb.current = index;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      let percent = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      percent = Math.max(0, Math.min(100, percent));
      
      const value = Math.round(min + (percent / 100) * (max - min));
      const steppedValue = Math.round(value / step) * step;
      const clampedValue = Math.max(min, Math.min(max, steppedValue));
      
      const newValues = [...localValues] as [number, number];
      newValues[index] = clampedValue;
      newValues.sort((a, b) => a - b);
      
      setLocalValues(newValues);
      updateThumbPositions();
    };
    
    const handleMouseUp = () => {
      activeThumb.current = -1;
      onChange(localValues);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="relative" ref={trackRef}>
      <div
        className="absolute inset-0 h-1.5 bg-gray-200 rounded-full"
        style={{
          background: `
            linear-gradient(to right,
              transparent var(--range-start, 0%),
              #3b82f6 var(--range-start, 0%),
              #3b82f6 var(--range-end, 100%),
              transparent var(--range-end, 100%)
            )
          `
        }}
      />
      {[0, 1].map((index) => (
        <button
          key={index}
          ref={(el) => { thumbRefs.current[index] = el; }}
          onMouseDown={(e) => handleMouseDown(index as 0 | 1, e)}
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border-2 border-blue-600 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-transform hover:scale-110 z-10"
          style={{
            left: `var(--left, ${index === 0 ? 0 : 100}%)`,
            transform: 'translate(-50%, -50%)',
          }}
          aria-label={index === 0 ? 'Minimum value' : 'Maximum value'}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={localValues[index]}
        />
      ))}
    </div>
  );
}

interface SliderInputProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  unit?: string;
}

function SliderInput({ min, max, value, onChange, step = 1, unit = '' }: SliderInputProps) {
  return (
    <div className="relative">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        aria-label={`${unit} slider`}
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}