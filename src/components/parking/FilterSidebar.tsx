'use client';

import { useState } from 'react';
import {
  X,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  IndianRupee,
  MapPin,
  Activity,
  Car,
  Sparkles,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Amenity, Filters, VehicleType } from '@/types';
import { VEHICLE_TYPES, AMENITIES } from '@/lib/mockData';

interface FilterSidebarProps {
  filters: Filters;
  onFiltersChange: (filters: Partial<Filters>) => void;
  onReset: () => void;
  resultCount: number;
  className?: string;
  onClose?: () => void;
}

const AMENITY_TO_FILTER_KEY: Record<
  Amenity,
  keyof Pick<Filters, 'evCharging' | 'covered' | 'security' | 'washroom'>
> = {
  ev_charging: 'evCharging',
  covered: 'covered',
  security: 'security',
  washroom: 'washroom',
};

export function FilterSidebar({
  filters,
  onFiltersChange,
  onReset,
  resultCount,
  className,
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

  const activeFilterCount =
    (filters.priceRange[0] > 0 || filters.priceRange[1] < 150 ? 1 : 0) +
    (filters.distance < 20 ? 1 : 0) +
    (filters.minAvailability > 0 ? 1 : 0) +
    (filters.vehicleType !== 'all' ? 1 : 0) +
    (filters.evCharging ? 1 : 0) +
    (filters.covered ? 1 : 0) +
    (filters.security ? 1 : 0) +
    (filters.washroom ? 1 : 0);

  return (
    <aside
      className={cn(
        'bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5',
        'sticky top-36',
        className
      )}
      aria-label="Filters"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-blue-50 text-blue-700 rounded-full tabular-nums">
              {activeFilterCount} active
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Reset
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              aria-label="Close filters"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <FilterSection
          title="Hourly Rate"
          icon={<IndianRupee className="w-4 h-4 text-slate-500" />}
          expanded={expandedSections.price}
          onToggle={() => toggleSection('price')}
        >
          <div className="space-y-3">
            <div className="flex justify-between text-xs tabular-nums">
              <span className="text-slate-500">
                Min: <strong className="text-slate-900">₹{filters.priceRange[0]}/hr</strong>
              </span>
              <span className="text-slate-500">
                Max: <strong className="text-slate-900">₹{filters.priceRange[1]}/hr</strong>
              </span>
            </div>
            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={150}
                step={5}
                value={filters.priceRange[0]}
                onChange={(e) => {
                  const nextMin = Math.min(Number(e.target.value), filters.priceRange[1]);
                  onFiltersChange({ priceRange: [nextMin, filters.priceRange[1]] });
                }}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                aria-label="Minimum hourly price"
              />
              <input
                type="range"
                min={0}
                max={150}
                step={5}
                value={filters.priceRange[1]}
                onChange={(e) => {
                  const nextMax = Math.max(Number(e.target.value), filters.priceRange[0]);
                  onFiltersChange({ priceRange: [filters.priceRange[0], nextMax] });
                }}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                aria-label="Maximum hourly price"
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>₹0</span>
              <span>₹150</span>
            </div>
          </div>
        </FilterSection>

        <FilterSection
          title="Max Distance"
          icon={<MapPin className="w-4 h-4 text-slate-500" />}
          expanded={expandedSections.distance}
          onToggle={() => toggleSection('distance')}
        >
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs tabular-nums">
              <span className="text-slate-500">Search radius</span>
              <span className="font-semibold text-slate-900">{filters.distance} km</span>
            </div>
            <SliderInput
              min={1}
              max={20}
              value={filters.distance}
              onChange={(value) => onFiltersChange({ distance: value })}
              step={1}
              unit=" km"
            />
          </div>
        </FilterSection>

        <FilterSection
          title="Min Availability"
          icon={<Activity className="w-4 h-4 text-slate-500" />}
          expanded={expandedSections.availability}
          onToggle={() => toggleSection('availability')}
        >
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs tabular-nums">
              <span className="text-slate-500">Minimum open bays</span>
              <span className="font-semibold text-slate-900">{filters.minAvailability}%</span>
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
          icon={<Car className="w-4 h-4 text-slate-500" />}
          expanded={expandedSections.vehicle}
          onToggle={() => toggleSection('vehicle')}
        >
          <div className="flex flex-wrap gap-1.5">
            {['all', ...VEHICLE_TYPES.map((v) => v.value)].map((type) => {
              const active = filters.vehicleType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onFiltersChange({ vehicleType: type as VehicleType | 'all' })}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer capitalize',
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  )}
                >
                  {type === 'all' ? 'All' : type}
                </button>
              );
            })}
          </div>
        </FilterSection>

        <FilterSection
          title="Amenities"
          icon={<Sparkles className="w-4 h-4 text-slate-500" />}
          expanded={expandedSections.amenities}
          onToggle={() => toggleSection('amenities')}
        >
          <div className="grid grid-cols-1 gap-1.5">
            {AMENITIES.map((amenity) => {
              const filterKey = AMENITY_TO_FILTER_KEY[amenity.value];
              const isChecked = filters[filterKey];
              return (
                <button
                  key={amenity.value}
                  type="button"
                  onClick={() => onFiltersChange({ [filterKey]: !isChecked })}
                  className={cn(
                    'flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-all cursor-pointer',
                    isChecked
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
                  )}
                >
                  <span className="text-xs font-medium">{amenity.label}</span>
                  <span
                    className={cn(
                      'w-4 h-4 rounded-md flex items-center justify-center border transition-colors',
                      isChecked
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-300 bg-white'
                    )}
                  >
                    {isChecked && <Check className="w-3 h-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        </FilterSection>
      </div>

      {onClose && (
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
          <Button variant="primary" fullWidth onClick={onClose}>
            Show {resultCount} Results
          </Button>
          {activeFilterCount > 0 && (
            <Button variant="outline" fullWidth onClick={onReset}>
              Clear All Filters
            </Button>
          )}
        </div>
      )}
    </aside>
  );
}

interface FilterSectionProps {
  title: string;
  icon: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function FilterSection({ title, icon, expanded, onToggle, children }: FilterSectionProps) {
  return (
    <div className="border border-slate-200/70 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3.5 py-3 bg-slate-50/80 hover:bg-slate-100/80 transition-colors cursor-pointer"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">{title}</h3>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {expanded && <div className="p-3.5 bg-white">{children}</div>}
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
    <div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        aria-label={`${unit} slider`}
      />
      <div className="flex justify-between text-[11px] text-slate-400 mt-1 tabular-nums">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}
