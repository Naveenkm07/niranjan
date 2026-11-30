'use client';

import { useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { MapPin, Filter, Grid, Map, ChevronLeft, ChevronRight, X, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { SearchForm } from '@/components/parking/SearchForm';
import { ParkingSpaceCard } from '@/components/parking/ParkingSpaceCard';
import { FilterSidebar } from '@/components/parking/FilterSidebar';
import { MLPredictionDisplay, PredictionCard } from '@/components/parking/MLPredictionDisplay';
import { LoadingCard, Spinner } from '@/components/ui/Loading';
import { ParkingSpace, Filters, VehicleType } from '@/types';
import { DEFAULT_FILTERS, KORAMANGALA_CENTER } from '@/lib/mockData';
import { calculateDistance, formatCurrency } from '@/lib/utils';
import { getMLPrediction } from '@/lib/mlPrediction';
import { useAppStore } from '@/lib/store';
import { getSpacesFromSql } from './actions';

const ParkingMap = dynamic(() => import('@/components/parking/ParkingMap').then(mod => mod.ParkingMap), { ssr: false });

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setSearchResults, setSelectedSpace, searchParams: storeSearchParams, setSearchParams, filters, setFilters, resetFilters, mapCenter, setMapCenter, mapZoom, setMapZoom, viewMode, setViewMode, selectedSpace, setSelectedSpace: storeSetSelectedSpace } = useAppStore();

  const [localSpaces, setLocalSpaces] = useState<ParkingSpace[]>([]);
  const [filteredSpaces, setFilteredSpaces] = useState<ParkingSpace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [predictions, setPredictions] = useState<Record<string, any>>({});
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [detectedLocation, setDetectedLocation] = useState<string>('');
  const [dbError, setDbError] = useState<string | null>(null);
  const [formattedDateTime, setFormattedDateTime] = useState('');

  useEffect(() => {
    const location = searchParams.get('location') || 'Koramangala, Bangalore';
    const vehicleType = (searchParams.get('vehicleType') as VehicleType) || 'car';
    const date = searchParams.get('date') ? new Date(searchParams.get('date')!) : new Date();
    const time = searchParams.get('time') ? new Date(`2000-01-01T${searchParams.get('time')}`) : new Date();

    setSearchParams({ location, vehicleType, date, time });
    document.title = `Search Parking in ${location} | Parking Finder`;
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const loadSpaces = async () => {
      setIsLoading(true);
      setDbError(null);

      try {
        const spaces = await getSpacesFromSql();
        const userLocation = userCoords ?? KORAMANGALA_CENTER;
        const spacesWithDistance = spaces.map(space => ({
          ...space,
          distance: calculateDistance(userLocation[0], userLocation[1], space.lat, space.lng),
        }));

        setLocalSpaces(spacesWithDistance);
        applyFilters(spacesWithDistance);
      } catch (err) {
        console.error('SQL search failed:', err);
        setDbError(err instanceof Error ? err.message : 'Database search failed');
        setLocalSpaces([]);
        applyFilters([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadSpaces();
  }, []);

  useEffect(() => {
    const formatted = `${storeSearchParams.date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} at ${storeSearchParams.time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
    setFormattedDateTime(formatted);
  }, [storeSearchParams.date, storeSearchParams.time]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const coords: [number, number] = [latitude, longitude];
        setUserCoords(coords);
        setMapCenter(coords);
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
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
          document.title = `Search Parking in ${name} | Parking Finder`;
        } catch {}
      },
      (err) => {
        console.warn('Geolocation unavailable:', err.message);
      },
      { enableHighAccuracy: true }
    );
  }, [setMapCenter]);

  const applyFilters = useCallback((spaces: ParkingSpace[]) => {
    let result = [...spaces];

    if (!filters.evCharging && !filters.covered && !filters.security && 
        filters.priceRange[0] === 0 && filters.priceRange[1] === 100 &&
        filters.distance === 10 && filters.minAvailability === 0 &&
        filters.vehicleType === 'all') {
      setFilteredSpaces(result);
      setSearchResults(result);
      return;
    }

    result = result.filter(space => {
      if (space.distance! > filters.distance) return false;
      if (space.hourlyRate < filters.priceRange[0] || space.hourlyRate > filters.priceRange[1]) return false;
      if (space.availabilityPct < filters.minAvailability) return false;
      if (filters.vehicleType !== 'all' && !space.vehicleTypes.includes(filters.vehicleType)) return false;
      if (filters.evCharging && !space.amenities.includes('ev_charging')) return false;
      if (filters.covered && !space.amenities.includes('covered')) return false;
      if (filters.security && !space.amenities.includes('security')) return false;
      return true;
    });

    result.sort((a, b) => a.distance! - b.distance!);
    setFilteredSpaces(result);
    setSearchResults(result);
  }, [filters, setSearchResults]);

  useEffect(() => {
    if (localSpaces.length > 0) {
      applyFilters(localSpaces);
    }
  }, [filters, localSpaces, applyFilters]);

  const handleSpaceClick = (space: ParkingSpace) => {
    setSelectedSpace(space);
    storeSetSelectedSpace(space);
    router.push(`/parking/${space.id}`);
  };

  const handleMapMove = (center: [number, number], zoom: number) => {
    setMapCenter(center);
    setMapZoom(zoom);
  };

  const targetTime = useMemo(() => {
    const t = new Date(storeSearchParams.date);
    t.setHours(storeSearchParams.time.getHours(), storeSearchParams.time.getMinutes());
    return t;
  }, [storeSearchParams.date, storeSearchParams.time]);

  useEffect(() => {
    const preds: Record<string, any> = {};
    filteredSpaces.forEach(space => {
      preds[space.id] = getMLPrediction(space.id, targetTime);
    });
    setPredictions(preds);
  }, [filteredSpaces, targetTime]);

  const hasActiveFilters = 
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 100 ||
    filters.distance < 10 ||
    filters.minAvailability > 0 ||
    filters.vehicleType !== 'all' ||
    filters.evCharging ||
    filters.covered ||
    filters.security;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <SearchForm
            initialLocation={storeSearchParams.location}
            initialVehicleType={storeSearchParams.vehicleType}
            initialDate={storeSearchParams.date}
            initialTime={storeSearchParams.time}
            onSearch={(params) => {
              router.push(`/search?location=${encodeURIComponent(params.location)}&vehicleType=${params.vehicleType}&date=${params.date.toISOString().split('T')[0]}&time=${params.time.toTimeString().slice(0,5)}`);
            }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Parking in {storeSearchParams.location}
            </h1>
            <p className="text-gray-600 mt-1">
              {storeSearchParams.vehicleType.charAt(0).toUpperCase() + storeSearchParams.vehicleType.slice(1)} • 
              {formattedDateTime}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant={hasActiveFilters ? 'secondary' : 'outline'}
              leftIcon={<X className="w-4 h-4" />}
              onClick={resetFilters}
              className="hidden sm:flex"
            >
              Clear Filters
            </Button>
            <Button
              variant="outline"
              onClick={() => setSidebarOpen(true)}
              className="sm:hidden"
            >
              <Filter className="w-4 h-4 mr-2" /> Filters
            </Button>
            <div className="hidden sm:flex items-center gap-2 bg-gray-50 rounded-xl p-1">
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'
                )}
                aria-label="List view"
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  viewMode === 'map' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'
                )}
                aria-label="Map view"
              >
                <Map className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-72 flex-shrink-0 hidden lg:block">
            <FilterSidebar
              filters={filters}
              onFiltersChange={setFilters}
              onReset={resetFilters}
              resultCount={filteredSpaces.length}
            />
          </aside>

          <main className="flex-1 min-w-0">
            {viewMode === 'list' ? (
              <>
                {isLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                      <LoadingCard key={i} />
                    ))}
                  </div>
                ) : dbError ? (
                  <div className="text-center py-16">
                    <MapPin className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Search unavailable</h3>
                    <p className="text-gray-500 mb-6">{dbError}</p>
                    <Button variant="secondary" onClick={() => { setDbError(null); setIsLoading(true); }} leftIcon={<X className="w-4 h-4" />}>
                      Retry
                    </Button>
                  </div>
                ) : filteredSpaces.length === 0 ? (
                  <div className="text-center py-16">
                    <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No parking spaces found</h3>
                    <p className="text-gray-500 mb-6">Try adjusting your filters or search in a different area</p>
                    <Button variant="secondary" onClick={resetFilters} leftIcon={<X className="w-4 h-4" />}>
                      Clear All Filters
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                      {filteredSpaces.map((space, index) => (
                        <ParkingSpaceCard
                          key={space.id || index}
                          space={space}
                          onClick={() => handleSpaceClick(space)}
                          selected={selectedSpace?.id === space.id}
                          priority={index < 4}
                        />
                      ))}
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                      <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                        <Brain className="w-5 h-5" /> AI Predictions for Selected Time
                      </h3>
                      <div className="space-y-3">
                        {filteredSpaces.slice(0, 5).map((space, index) => (
                          <PredictionCard
                            key={space.id || index}
                            spaceId={space.id}
                            spaceName={space.name}
                            prediction={predictions[space.id] || getMLPrediction(space.id, targetTime)}
                            targetTime={targetTime}
                          />
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="h-[600px] rounded-2xl overflow-hidden">
                <ParkingMap
                  spaces={filteredSpaces}
                  center={mapCenter}
                  zoom={mapZoom}
                  selectedSpace={selectedSpace}
                  onSpaceClick={handleSpaceClick}
                  onMapMove={handleMapMove}
                  height={600}
                />
              </div>
            )}
          </main>
        </div>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-xl overflow-y-auto">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              onFiltersChange={setFilters}
              onReset={resetFilters}
              resultCount={filteredSpaces.length}
              onClose={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div><p className="mt-4 text-gray-500">Loading search...</p></div></div>}>
      <SearchPageContent />
    </Suspense>
  );
}