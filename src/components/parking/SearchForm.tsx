'use client';

import { useState, useRef, useEffect } from 'react';
import { MapPin, Calendar, Clock, Search, Car, Bike, Zap, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { VehicleType } from '@/types';
import { VEHICLE_TYPES } from '@/lib/mockData';

interface SearchFormProps {
  initialLocation?: string;
  initialVehicleType?: VehicleType | 'all';
  initialDate?: Date;
  initialTime?: Date;
  onSearch: (params: {
    location: string;
    vehicleType: VehicleType;
    date: Date;
    time: Date;
  }) => void;
  isLoading?: boolean;
  className?: string;
  showVehicleType?: boolean;
}

export function SearchForm({
  initialLocation = '',
  initialVehicleType = 'car',
  initialDate,
  initialTime,
  onSearch,
  isLoading = false,
  className,
  showVehicleType = true,
}: SearchFormProps) {
  const [location, setLocation] = useState(initialLocation);
  const [vehicleType, setVehicleType] = useState<VehicleType | 'all'>(initialVehicleType);
  const [date, setDate] = useState(initialDate || new Date());
  const [time, setTime] = useState(initialTime || new Date());
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const popularLocations = [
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
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLocationChange = (value: string) => {
    setLocation(value);
    if (value.length > 1) {
      const filtered = popularLocations.filter((loc) =>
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
    onSearch({
      location: location.trim(),
      vehicleType: vehicleType === 'all' ? 'car' : vehicleType,
      date,
      time,
    });
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minDate = today.toISOString().split('T')[0];

  return (
    <form onSubmit={handleSearch} className={cn('space-y-4 md:space-y-0 md:flex md:items-end md:gap-4', className)} noValidate>
      <div className="relative flex-1 min-w-0">
        <label htmlFor="location" className="sr-only">
          Location
        </label>
        <div className="relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
          <input
            ref={inputRef}
            id="location"
            type="text"
            value={location}
            onChange={(e) => handleLocationChange(e.target.value)}
            onFocus={() => location.length > 1 && setShowSuggestions(true)}
            placeholder="Enter area, landmark, or 'Current Location'"
            className="w-full pl-12 pr-4 py-4 text-base bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            autoComplete="off"
            required
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
              <div className="px-3 py-2 text-xs text-gray-500 border-b border-gray-100">Popular locations</div>
              <ul className="max-h-60 overflow-y-auto">
                {suggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <MapPin className="w-4 h-4 text-gray-400" />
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
        <div className="w-full md:w-48">
          <label htmlFor="vehicle-type" className="sr-only">
            Vehicle Type
          </label>
          <div className="relative">
            <select
              id="vehicle-type"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value as VehicleType | 'all')}
              className="w-full pl-10 pr-4 py-4 text-base bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
            >
              <option value="all">All Vehicles</option>
              {VEHICLE_TYPES.map((v) => (
                <option key={v.value} value={v.value}>
                  {v.icon} {v.label}
                </option>
              ))}
            </select>
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Car className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      <div className="w-full md:w-40">
        <label htmlFor="date" className="sr-only">
          Date
        </label>
        <div className="relative">
          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
          <input
            id="date"
            type="date"
            value={date.toISOString().split('T')[0]}
            onChange={(e) => setDate(new Date(e.target.value))}
            min={minDate}
            className="w-full pl-12 pr-4 py-4 text-base bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      <div className="w-full md:w-40">
        <label htmlFor="time" className="sr-only">
          Time
        </label>
        <div className="relative">
          <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
          <input
            id="time"
            type="time"
            value={time.toTimeString().slice(0, 5)}
            onChange={(e) => setTime(new Date(`2000-01-01T${e.target.value}`))}
            className="w-full pl-12 pr-4 py-4 text-base bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !location.trim()}
        className="w-full md:w-auto px-8 py-4 text-base font-semibold text-white bg-gradient-to-r from-blue-900 to-blue-600 rounded-xl hover:from-blue-800 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/25 flex items-center gap-2"
      >
        <Search className="w-5 h-5" aria-hidden="true" />
        {isLoading ? 'Searching...' : 'Find Parking'}
      </button>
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
            className="w-full pl-14 pr-16 py-5 text-lg bg-white border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-lg"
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
            onClick={() => { setQuery(search); onSearch(search); }}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 hover:border-gray-400 transition-all"
          >
            {search}
          </button>
        ))}
      </div>
    </form>
  );
}