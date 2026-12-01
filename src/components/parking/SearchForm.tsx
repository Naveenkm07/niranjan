'use client';

import { useState, useRef, useEffect } from 'react';
import { MapPin, Calendar, Clock, Search, Car, LocateFixed } from 'lucide-react';
import {
  cn,
  toLocalDateInputValue,
  toLocalTimeInputValue,
  parseLocalDate,
  parseLocalTime,
} from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { VehicleType } from '@/types';
import { VEHICLE_TYPES } from '@/lib/mockData';

interface SearchFormProps {
  initialLocation?: string;
  initialVehicleType?: VehicleType | 'all';
  initialDate?: Date;
  initialTime?: Date;
  onSearch: (params: {
    location: string;
    vehicleType: VehicleType | 'all';
    date: Date;
    time: Date;
  }) => void;
  isLoading?: boolean;
  className?: string;
  showVehicleType?: boolean;
}

const POPULAR_LOCATIONS = [
  'Koramangala, Bangalore',
  'Whitefield, Bangalore',
  'Indiranagar, Bangalore',
  'Electronic City, Bangalore',
  'Hebbal, Bangalore',
  'Jayanagar, Bangalore',
  'Malleswaram, Bangalore',
  'Rajajinagar, Bangalore',
  'Bannerghatta Road, Bangalore',
  'Sarjapur Road, Bangalore',
  'Bellandur, Bangalore',
  'JP Nagar, Bangalore',
];

export function SearchForm({
  initialLocation = '',
  initialVehicleType = 'all',
  initialDate,
  initialTime,
  onSearch,
  isLoading = false,
  className,
  showVehicleType = true,
}: SearchFormProps) {
  const [location, setLocation] = useState(initialLocation);
  const [vehicleType, setVehicleType] = useState<VehicleType | 'all'>(initialVehicleType);
  const [dateStr, setDateStr] = useState(() => toLocalDateInputValue(initialDate || new Date()));
  const [timeStr, setTimeStr] = useState(() => toLocalTimeInputValue(initialTime || new Date()));
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLocationChange = (value: string) => {
    setLocation(value);
    if (value.trim().length > 1) {
      const filtered = POPULAR_LOCATIONS.filter((loc) =>
        loc.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setLocation(suggestion);
    setShowSuggestions(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;
    setShowSuggestions(false);
    const parsedDate = parseLocalDate(dateStr);
    const parsedTime = parseLocalTime(timeStr, parsedDate);
    onSearch({
      location: location.trim(),
      vehicleType,
      date: parsedDate,
      time: parsedTime,
    });
  };

  const minDate = toLocalDateInputValue(new Date());

  return (
    <form
      onSubmit={handleSearch}
      className={cn('grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-center gap-2.5', className)}
      noValidate
    >
      <div className="relative sm:col-span-2 lg:flex-1 min-w-0" ref={containerRef}>
        <label htmlFor="location" className="sr-only">
          Location
        </label>
        <div className="relative">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
          <input
            id="location"
            type="text"
            value={location}
            onChange={(e) => handleLocationChange(e.target.value)}
            onFocus={() => location.trim().length > 1 && setShowSuggestions(true)}
            placeholder="Enter area, landmark, or 'Near Me'"
            className="w-full pl-10 pr-10 py-3 text-sm sm:text-base bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            autoComplete="off"
            required
          />
          <button
            type="button"
            onClick={() => {
              setLocation('Near Me');
              setShowSuggestions(false);
              const parsedDate = parseLocalDate(dateStr);
              const parsedTime = parseLocalTime(timeStr, parsedDate);
              onSearch({
                location: 'Near Me',
                vehicleType,
                date: parsedDate,
                time: parsedTime,
              });
            }}
            title="Use Current Location"
            aria-label="Use Current Location"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
              <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                Popular locations
              </div>
              <ul className="max-h-60 overflow-y-auto">
                {suggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full px-3.5 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {showVehicleType && (
        <div className="w-full md:w-44">
          <label htmlFor="vehicle-type" className="sr-only">
            Vehicle Type
          </label>
          <div className="relative">
            <select
              id="vehicle-type"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value as VehicleType | 'all')}
              className="w-full pl-9 pr-4 py-3 text-sm sm:text-base bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
            >
              <option value="all">All Vehicles</option>
              {VEHICLE_TYPES.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.label}
                </option>
              ))}
            </select>
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <Car className="w-4 h-4" />
            </div>
          </div>
        </div>
      )}

      <div className="w-full md:w-40">
        <label htmlFor="date" className="sr-only">
          Date
        </label>
        <div className="relative">
          <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" aria-hidden="true" />
          <input
            id="date"
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            min={minDate}
            className="w-full pl-10 pr-3 py-3 text-sm sm:text-base bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      <div className="w-full md:w-36">
        <label htmlFor="time" className="sr-only">
          Time
        </label>
        <div className="relative">
          <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" aria-hidden="true" />
          <input
            id="time"
            type="time"
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            className="w-full pl-10 pr-3 py-3 text-sm sm:text-base bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      <Button
        type="submit"
        isLoading={isLoading}
        disabled={isLoading || !location.trim()}
        className="w-full md:w-auto px-6 py-3"
        leftIcon={<Search className="w-4 h-4" />}
      >
        {isLoading ? 'Searching...' : 'Find Parking'}
      </Button>
    </form>
  );
}

interface QuickSearchProps {
  onSearch: (location: string) => void;
  className?: string;
}

export function QuickSearch({ onSearch, className }: QuickSearchProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  const popularSearches = [
    'Koramangala',
    'Whitefield',
    'Indiranagar',
    'Electronic City',
    'Hebbal',
    'Near Me',
  ];

  return (
    <form onSubmit={handleSubmit} className={cn('w-full max-w-2xl mx-auto', className)}>
      <div className="relative">
        <label htmlFor="quick-search" className="sr-only">
          Quick search
        </label>
        <div className="relative">
          <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" aria-hidden="true" />
          <input
            id="quick-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search parking by area, landmark, or 'Near Me'..."
            className="w-full pl-14 pr-36 py-5 text-lg bg-white border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-lg"
            autoComplete="off"
            required
          />
          <Button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 px-6 py-3" size="lg">
            <Search className="w-5 h-5 mr-2" /> Search
          </Button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {popularSearches.map((search) => (
          <button
            key={search}
            type="button"
            onClick={() => {
              setQuery(search);
              onSearch(search);
            }}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-full border transition-all cursor-pointer',
              search === 'Near Me'
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-2xs'
            )}
          >
            {search === 'Near Me' ? (
              <LocateFixed className="w-3.5 h-3.5" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
            )}
            {search}
          </button>
        ))}
      </div>
    </form>
  );
}
