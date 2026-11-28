'use client';

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ParkingSpace } from '@/types';
import { cn } from '@/lib/utils';
import { LoadingMap } from '@/components/ui/Loading';

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapMarkerProps {
  space: ParkingSpace;
  isSelected?: boolean;
  onClick: (space: ParkingSpace) => void;
}

function MapMarker({ space, isSelected, onClick }: MapMarkerProps) {
  const getMarkerColor = (availability: number) => {
    if (availability > 50) return '#22c55e';
    if (availability > 20) return '#f59e0b';
    return '#ef4444';
  };

  const icon = L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="marker-wrapper ${isSelected ? 'selected' : ''}" style="--marker-color: ${getMarkerColor(space.availabilityPct)}">
        <div class="marker-pin">
          <span class="marker-dot"></span>
        </div>
        <div class="marker-pulse"></div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });

  return (
    <Marker position={[space.lat, space.lng]} icon={icon}>
      <Popup
        className="custom-popup"
        minWidth={240}
        maxWidth={300}
        onOpen={() => onClick(space)}
      >
        <div className="p-2">
          <h4 className="font-bold text-gray-900 mb-1">{space.name}</h4>
          <p className="text-sm text-gray-500 mb-2">{space.area}</p>
          <div className="flex items-center gap-2 mb-2">
            <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
            <Badge variant="outline" size="sm">
              ₹{space.hourlyRate}/hr
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">⭐ {space.rating}</span>
            <span className="flex items-center gap-1">🚗 {space.availableSlots}/{space.totalSlots}</span>
          </div>
          <button
            onClick={() => onClick(space)}
            className="mt-2 w-full py-2 px-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            View Details
          </button>
        </div>
      </Popup>
    </Marker>
  );
}

function AvailabilityBadge({ percentage, size }: { percentage: number; size: 'sm' | 'md' }) {
  const colors = percentage > 50 ? 'bg-green-500' : percentage > 20 ? 'bg-amber-500' : 'bg-red-500';
  const labels = percentage > 50 ? 'High' : percentage > 20 ? 'Medium' : 'Low';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colors} text-white`}>
      <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
      {labels}
    </span>
  );
}

function Badge({ children, variant, size }: { children: React.ReactNode; variant: string; size: string }) {
  const base = 'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium';
  const variants = {
    outline: 'border border-gray-300 text-gray-700 bg-white',
  };
  return <span className={`${base} ${variants[variant as keyof typeof variants] || ''}`}>{children}</span>;
}

interface ParkingMapProps {
  spaces: ParkingSpace[];
  center: [number, number];
  zoom: number;
  selectedSpace?: ParkingSpace | null;
  onSpaceClick: (space: ParkingSpace) => void;
  onMapMove?: (center: [number, number], zoom: number) => void;
  className?: string;
  height?: number;
  showControls?: boolean;
}

export function ParkingMap({
  spaces,
  center,
  zoom,
  selectedSpace,
  onSpaceClick,
  onMapMove,
  className,
  height = 500,
  showControls = true,
}: ParkingMapProps) {
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  const MapEvents = () => {
    const map = useMapEvents({
      moveend: () => {
        if (mapRef.current && onMapMove) {
          const center = mapRef.current.getCenter();
          const zoom = mapRef.current.getZoom();
          onMapMove([center.lat, center.lng], zoom);
        }
      },
      load: () => {
        setMapReady(true);
      },
    });

    useEffect(() => {
      mapRef.current = map;
    }, [map]);

    return null;
  };

  if (!mapReady) {
    return <LoadingMap height={height} className={className} />;
  }

  return (
    <div className={cn('rounded-xl overflow-hidden border border-gray-200', className)} style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        zoomControl={showControls}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <MapEvents />
        {spaces.map((space) => (
          <MapMarker
            key={space.id}
            space={space}
            isSelected={selectedSpace?.id === space.id}
            onClick={onSpaceClick}
          />
        ))}
        {selectedSpace && (
          <Marker position={[selectedSpace.lat, selectedSpace.lng]}>
            <Popup className="custom-popup selected-popup">
              <div className="p-3 text-center">
                <p className="font-bold text-blue-900">Selected Location</p>
                <p className="text-sm text-gray-500">{selectedSpace.name}</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}

interface MiniMapProps {
  space: ParkingSpace;
  height?: number;
  className?: string;
}

export function MiniMap({ space, height = 200, className }: MiniMapProps) {
  return (
    <div className={cn('rounded-xl overflow-hidden border border-gray-200', className)} style={{ height }}>
      <MapContainer
        center={[space.lat, space.lng]}
        zoom={16}
        scrollWheelZoom={false}
        zoomControl={false}
        className="w-full h-full"
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Marker position={[space.lat, space.lng]}>
          <Popup>
            <div className="p-2 text-center font-medium">{space.name}</div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

interface LocationPickerMapProps {
  initialCenter?: [number, number];
  initialZoom?: number;
  onLocationSelect: (lat: number, lng: number) => void;
  className?: string;
  height?: number;
}

export function LocationPickerMap({
  initialCenter = [12.9716, 77.5946],
  initialZoom = 12,
  onLocationSelect,
  className,
  height = 400,
}: LocationPickerMapProps) {
  const [mapReady, setMapReady] = useState(false);
  const [markerPosition, setMarkerPosition] = useState<[number, number] | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const MapEvents = () => {
    const map = useMapEvents({
      click: (e) => {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        setMarkerPosition([lat, lng]);
        onLocationSelect(lat, lng);
        
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng]).addTo(map);
        }
      },
      load: () => setMapReady(true),
    });

    useEffect(() => {
      mapRef.current = map;
    }, [map]);

    return null;
  };

  if (!mapReady) {
    return <LoadingMap height={height} className={className} />;
  }

  return (
    <div className={cn('rounded-xl overflow-hidden border border-gray-200 relative', className)} style={{ height }}>
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        scrollWheelZoom={true}
        zoomControl={true}
        className="w-full h-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <MapEvents />
        {markerPosition && (
          <Marker position={markerPosition} ref={markerRef as any}>
            <Popup>
              <div className="p-2 text-center">
                <p className="font-medium">Selected Location</p>
                <p className="text-sm text-gray-500">
                  {markerPosition[0].toFixed(6)}, {markerPosition[1].toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
      <div className="absolute bottom-4 left-4 right-4 px-4">
        <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg text-center text-sm text-gray-600">
          Click on the map to select a location
          {markerPosition && (
            <div className="mt-2 text-xs text-gray-500">
              Lat: {markerPosition[0].toFixed(6)}, Lng: {markerPosition[1].toFixed(6)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}