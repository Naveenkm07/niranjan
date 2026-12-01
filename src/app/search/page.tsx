'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import {
  MapPin,
  Filter,
  Grid,
  Map as MapIcon,
  Columns2,
  X,
  Brain,
  Navigation,
  ArrowUpDown,
} from 'lucide-react';
import {
  cn,
  calculateDistance,
  combineLocalDateAndTime,
  parseLocalDate,
  parseLocalTime,
  resolveLocationCoords,
  toDate,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { MainLayout } from '@/components/layout/MainLayout';
import { SearchForm } from '@/components/parking/SearchForm';
import { ParkingSpaceCard } from '@/components/parking/ParkingSpaceCard';
import { FilterSidebar } from '@/components/parking/FilterSidebar';
import { PredictionCard } from '@/components/parking/MLPredictionDisplay';
import { LoadingCard } from '@/components/ui/Loading';
import { ParkingSpace, VehicleType, MLPrediction } from '@/types';
import { KORAMANGALA_CENTER } from '@/lib/mockData';
import { getMLPrediction } from '@/lib/mlPrediction';
import { useAppStore } from '@/lib/store';
import { getSpacesFromSql } from '@/app/actions';

const ParkingMap = dynamic(
  () => import('@/components/parking/ParkingMap').then((mod) => mod.ParkingMap),
  { ssr: false }
);

type SortOption = 'distance' | 'price_asc' | 'availability_desc' | 'rating_desc';

function isGenericLocation(loc: string): boolean {
  const normalized = loc.trim().toLowerCase();
  return (
    !normalized ||
    normalized === 'near me' ||
    normalized === 'current location' ||
    normalized === 'bangalore' ||
    normalized === 'bengaluru'
  );
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    setSearchResults,
    searchParams: storeSearchParams,
    setSearchParams,
    filters,
    setFilters,
    resetFilters,
    mapCenter,
    setMapCenter,
    mapZoom,
    selectedSpace,
    setSelectedSpace,
  } = useAppStore();

  const [rawSpaces, setRawSpaces] = useState<ParkingSpace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'split' | 'list' | 'map'>('split');
  const [sortBy, setSortBy] = useState<SortOption>('distance');
  const [hoveredSpace, setHoveredSpace] = useState<ParkingSpace | null>(null);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [detectedLocation, setDetectedLocation] = useState<string>('');
  const [dbError, setDbError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const urlLocation = searchParams.get('location') || 'Koramangala, Bangalore';
  const urlVehicleType = (searchParams.get('vehicleType') as VehicleType | 'all' | null) || null;
  const urlDate = searchParams.get('date');
  const urlTime = searchParams.get('time');

  useEffect(() => {
    const date = urlDate ? parseLocalDate(urlDate) : new Date();
    const time = urlTime ? parseLocalTime(urlTime, date) : new Date();
    const vehicleType = urlVehicleType || 'all';

    setSearchParams({ location: urlLocation, vehicleType, date, time });
    if (urlVehicleType) {
      setFilters({ vehicleType: urlVehicleType });
    }
    document.title = `Search Parking in ${urlLocation} | Parking Finder`;
  }, [urlLocation, urlVehicleType, urlDate, urlTime, setSearchParams, setFilters]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        document.getElementById('location')?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    getSpacesFromSql()
      .then((spaces) => {
        if (!active) return;
        setRawSpaces(spaces);
        setDbError(null);
      })
      .catch((err) => {
        if (!active) return;
        console.error('SQL search failed:', err);
        setDbError(err instanceof Error ? err.message : 'Database search failed');
        setRawSpaces([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadNonce]);

  const handleRetry = () => {
    setDbError(null);
    setIsLoading(true);
    setReloadNonce((n) => n + 1);
  };

  const formattedDateTime = useMemo(() => {
    const d = toDate(storeSearchParams.date);
    const t = toDate(storeSearchParams.time);
    return `${d.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })} at ${t.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })}`;
  }, [storeSearchParams.date, storeSearchParams.time]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserCoords(coords);
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords[0]}&lon=${coords[1]}`,
            { headers: { 'User-Agent': 'parking-finder/1.0' } }
          );
          const data = await res.json();
          const addr = data.address;
          const name =
            addr?.suburb ||
            addr?.city ||
            addr?.town ||
            addr?.village ||
            addr?.county ||
            'Your Location';
          setDetectedLocation(name);
        } catch {
          // Ignore reverse geocoding failure
        }
      },
      () => {
        // Geolocation unavailable or denied
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, []);

  const searchReferenceCoords = useMemo<[number, number]>(() => {
    const loc = storeSearchParams.location.trim().toLowerCase();
    if ((loc === 'near me' || loc === 'current location') && userCoords) {
      return userCoords;
    }
    const resolved = resolveLocationCoords(storeSearchParams.location);
    if (resolved) return resolved;
    return userCoords ?? KORAMANGALA_CENTER;
  }, [storeSearchParams.location, userCoords]);

  useEffect(() => {
    setMapCenter(searchReferenceCoords);
  }, [searchReferenceCoords, setMapCenter]);

  const filteredSpaces = useMemo(() => {
    const spacesWithDistance = rawSpaces.map((space) => ({
      ...space,
      distance: calculateDistance(
        searchReferenceCoords[0],
        searchReferenceCoords[1],
        space.lat,
        space.lng
      ),
    }));

    const query = storeSearchParams.location.trim().toLowerCase();
    const knownCoords = resolveLocationCoords(storeSearchParams.location);
    const generic = isGenericLocation(storeSearchParams.location);

    const filtered = spacesWithDistance.filter((space) => {
      if (!space.isActive) return false;

      if (!generic && !knownCoords) {
        const textMatch =
          space.name.toLowerCase().includes(query) ||
          space.area.toLowerCase().includes(query) ||
          space.address.toLowerCase().includes(query);
        if (!textMatch && (space.distance ?? 0) > filters.distance) return false;
      } else if ((space.distance ?? 0) > filters.distance) {
        return false;
      }

      if (space.hourlyRate < filters.priceRange[0] || space.hourlyRate > filters.priceRange[1]) {
        return false;
      }
      if (space.availabilityPct < filters.minAvailability) {
        return false;
      }
      if (filters.vehicleType !== 'all' && !space.vehicleTypes.includes(filters.vehicleType)) {
        return false;
      }
      if (filters.evCharging && !space.amenities.includes('ev_charging')) return false;
      if (filters.covered && !space.amenities.includes('covered')) return false;
      if (filters.security && !space.amenities.includes('security')) return false;
      if (filters.washroom && !space.amenities.includes('washroom')) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'price_asc') return a.hourlyRate - b.hourlyRate;
      if (sortBy === 'availability_desc') return b.availabilityPct - a.availabilityPct;
      if (sortBy === 'rating_desc') return b.rating - a.rating;
      return (a.distance ?? 0) - (b.distance ?? 0);
    });
    return filtered;
  }, [rawSpaces, searchReferenceCoords, storeSearchParams.location, filters, sortBy]);

  useEffect(() => {
    setSearchResults(filteredSpaces);
  }, [filteredSpaces, setSearchResults]);

  const handleSpaceClick = (space: ParkingSpace) => {
    setSelectedSpace(space);
    router.push(`/parking/${space.id}`);
  };

  const targetTime = useMemo(
    () => combineLocalDateAndTime(storeSearchParams.date, storeSearchParams.time),
    [storeSearchParams.date, storeSearchParams.time]
  );

  const predictions = useMemo(() => {
    const map: Record<string, MLPrediction> = {};
    filteredSpaces.forEach((space) => {
      map[space.id] = getMLPrediction(space.id, targetTime, space, rawSpaces);
    });
    return map;
  }, [filteredSpaces, targetTime, rawSpaces]);

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (filters.priceRange[0] > 0 || filters.priceRange[1] < 150) {
    activeChips.push({
      label: `₹${filters.priceRange[0]}–₹${filters.priceRange[1]}/hr`,
      onClear: () => setFilters({ priceRange: [0, 150] }),
    });
  }
  if (filters.distance < 20) {
    activeChips.push({
      label: `Within ${filters.distance} km`,
      onClear: () => setFilters({ distance: 20 }),
    });
  }
  if (filters.minAvailability > 0) {
    activeChips.push({
      label: `≥ ${filters.minAvailability}% free`,
      onClear: () => setFilters({ minAvailability: 0 }),
    });
  }
  if (filters.vehicleType !== 'all') {
    activeChips.push({
      label: filters.vehicleType.toUpperCase(),
      onClear: () => setFilters({ vehicleType: 'all' }),
    });
  }
  if (filters.evCharging) {
    activeChips.push({ label: 'EV Charging', onClear: () => setFilters({ evCharging: false }) });
  }
  if (filters.covered) {
    activeChips.push({ label: 'Covered', onClear: () => setFilters({ covered: false }) });
  }
  if (filters.security) {
    activeChips.push({ label: '24/7 Security', onClear: () => setFilters({ security: false }) });
  }
  if (filters.washroom) {
    activeChips.push({ label: 'Washroom', onClear: () => setFilters({ washroom: false }) });
  }

  return (
    <MainLayout>
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-16 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5">
          <SearchForm
            key={`${urlLocation}-${urlVehicleType || 'all'}-${urlDate || ''}-${urlTime || ''}`}
            initialLocation={urlLocation}
            initialVehicleType={filters.vehicleType}
            initialDate={urlDate ? parseLocalDate(urlDate) : undefined}
            initialTime={urlTime ? parseLocalTime(urlTime) : undefined}
            onSearch={(params) => {
              setFilters({ vehicleType: params.vehicleType });
              const d = toLocalDateInputValue(params.date);
              const t = toLocalTimeInputValue(params.time);
              router.push(
                `/search?location=${encodeURIComponent(params.location)}&vehicleType=${params.vehicleType}&date=${d}&time=${t}`
              );
            }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Parking near {storeSearchParams.location}
            </h1>
            <p className="text-sm text-slate-600 mt-1 flex flex-wrap items-center gap-2" suppressHydrationWarning>
              <span className="font-medium text-slate-800 tabular-nums">
                {filteredSpaces.length} {filteredSpaces.length === 1 ? 'hub' : 'hubs'} found
              </span>
              <span>•</span>
              <span>{formattedDateTime}</span>
              {detectedLocation && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                    <Navigation className="w-3.5 h-3.5" /> GPS: {detectedLocation}
                  </span>
                </>
              )}
              <span className="hidden lg:inline text-xs text-slate-400 ml-2">
                Press <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px]">/</kbd> to search
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
                aria-label="Sort parking spaces"
              >
                <option value="distance">Nearest first</option>
                <option value="price_asc">Lowest price</option>
                <option value="availability_desc">Most available</option>
                <option value="rating_desc">Top rated</option>
              </select>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className={layoutMode === 'split' ? 'xl:hidden' : 'lg:hidden'}
            >
              <Filter className="w-4 h-4 mr-1.5" /> Filters
              {activeChips.length > 0 && ` (${activeChips.length})`}
            </Button>

            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setLayoutMode('split')}
                className={cn(
                  'hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
                  layoutMode === 'split'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:text-slate-800'
                )}
                aria-label="Split view"
              >
                <Columns2 className="w-4 h-4" />
                Split
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('list')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
                  layoutMode === 'list'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:text-slate-800'
                )}
                aria-label="List view"
              >
                <Grid className="w-4 h-4" />
                List
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('map')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer',
                  layoutMode === 'map'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:text-slate-800'
                )}
                aria-label="Map view"
              >
                <MapIcon className="w-4 h-4" />
                Map
              </button>
            </div>
          </div>
        </div>

        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 px-2 py-1"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          <aside
            className={cn(
              'flex-shrink-0 hidden',
              layoutMode === 'split' ? 'xl:block xl:w-64' : 'lg:block lg:w-68'
            )}
          >
            <FilterSidebar
              filters={filters}
              onFiltersChange={setFilters}
              onReset={resetFilters}
              resultCount={filteredSpaces.length}
            />
          </aside>

          <div className="flex-1 min-w-0">
            {layoutMode === 'map' ? (
              <div className="h-[640px] rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-xs">
                <ParkingMap
                  spaces={filteredSpaces}
                  center={mapCenter}
                  zoom={mapZoom}
                  selectedSpace={hoveredSpace || selectedSpace}
                  onSpaceClick={handleSpaceClick}
                  height={640}
                  scrollWheelZoom={true}
                />
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <LoadingCard key={i} />
                ))}
              </div>
            ) : dbError ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <MapPin className="w-16 h-16 text-rose-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">Search unavailable</h3>
                <p className="text-slate-500 mb-6">{dbError}</p>
                <Button variant="secondary" onClick={handleRetry}>
                  Retry
                </Button>
              </div>
            ) : filteredSpaces.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                <MapPin className="w-14 h-14 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  No parking hubs match these filters
                </h3>
                <p className="text-slate-500 mb-6 text-sm">
                  Try widening your search radius or resetting active filters.
                </p>
                <Button variant="secondary" onClick={resetFilters} leftIcon={<X className="w-4 h-4" />}>
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div
                className={cn(
                  'gap-6',
                  layoutMode === 'split' ? 'grid grid-cols-1 lg:grid-cols-12' : 'space-y-8'
                )}
              >
                <div className={cn(layoutMode === 'split' ? 'lg:col-span-7 space-y-6' : 'space-y-8')}>
                  <div
                    className={cn(
                      'grid gap-5',
                      layoutMode === 'split'
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                    )}
                  >
                    {filteredSpaces.map((space, index) => (
                      <ParkingSpaceCard
                        key={space.id}
                        space={space}
                        onClick={() => handleSpaceClick(space)}
                        onMouseEnter={() => setHoveredSpace(space)}
                        onMouseLeave={() => setHoveredSpace(null)}
                        selected={(hoveredSpace || selectedSpace)?.id === space.id}
                        priority={index < 4}
                      />
                    ))}
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50/70 border border-blue-200/80 rounded-2xl p-5">
                    <h3 className="font-bold text-blue-950 mb-4 flex items-center gap-2 text-sm">
                      <Brain className="w-4 h-4 text-blue-600" />
                      AI Availability Forecasts for Selected Arrival Time
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredSpaces.slice(0, 4).map((space) => (
                        <PredictionCard
                          key={space.id}
                          spaceId={space.id}
                          spaceName={space.name}
                          prediction={
                            predictions[space.id] ||
                            getMLPrediction(space.id, targetTime, space, rawSpaces)
                          }
                          targetTime={targetTime}
                          onClick={() => handleSpaceClick(space)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {layoutMode === 'split' && (
                  <div className="hidden lg:block lg:col-span-5">
                    <div className="sticky top-36 h-[calc(100vh-10.5rem)] rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-xs">
                      <ParkingMap
                        spaces={filteredSpaces}
                        center={mapCenter}
                        zoom={mapZoom}
                        selectedSpace={hoveredSpace || selectedSpace}
                        onSpaceClick={handleSpaceClick}
                        height={680}
                        className="h-full border-none rounded-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {sidebarOpen && (
        <div className={cn('fixed inset-0 z-50', layoutMode === 'split' ? 'xl:hidden' : 'lg:hidden')}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl overflow-y-auto">
            <FilterSidebar
              filters={filters}
              onFiltersChange={setFilters}
              onReset={resetFilters}
              resultCount={filteredSpaces.length}
              onClose={() => setSidebarOpen(false)}
              className="static rounded-none border-none shadow-none"
            />
          </div>
        </div>
      )}
    </MainLayout>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent mx-auto" />
            <p className="mt-4 text-sm text-slate-500">Loading parking search...</p>
          </div>
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
