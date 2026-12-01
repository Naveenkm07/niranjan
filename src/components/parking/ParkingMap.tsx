'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ParkingSpace } from '@/types';
import { cn, formatCurrency } from '@/lib/utils';

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function getMarkerColor(availability: number): string {
  if (availability > 50) return '#22c55e';
  if (availability > 20) return '#f59e0b';
  return '#ef4444';
}

function createSpaceIcon(space: ParkingSpace, isSelected: boolean): L.DivIcon {
  return L.divIcon({
    className: `custom-marker ${isSelected ? 'selected' : ''}`,
    html: `
      <div class="marker-wrapper" style="--marker-color: ${getMarkerColor(space.availabilityPct)}">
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
}

function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createPopupElement(space: ParkingSpace, onViewDetails: (s: ParkingSpace) => void): HTMLElement {
  const badgeColor =
    space.availabilityPct > 50
      ? 'background:#10b981;color:#fff;'
      : space.availabilityPct > 20
      ? 'background:#f59e0b;color:#fff;'
      : 'background:#ef4444;color:#fff;';
  const badgeLabel =
    space.availabilityPct > 50 ? 'High' : space.availabilityPct > 20 ? 'Medium' : 'Low';

  const container = document.createElement('div');
  container.className = 'p-2.5';
  container.innerHTML = `
    <h4 class="font-bold text-slate-900 mb-0.5 text-sm">${escapeHtml(space.name)}</h4>
    <p class="text-xs text-slate-500 mb-2">${escapeHtml(space.area)}, Bangalore</p>
    <div class="flex items-center gap-1.5 mb-2">
      <span style="${badgeColor}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums">
        ${badgeLabel} (${space.availabilityPct}%)
      </span>
      <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border border-slate-200 text-slate-700 bg-slate-50 tabular-nums">
        ${escapeHtml(formatCurrency(space.hourlyRate))}/hr
      </span>
    </div>
    <div class="flex items-center justify-between text-xs text-slate-600 mb-2.5 tabular-nums">
      <span>★ ${space.rating}</span>
      <span>${space.availableSlots}/${space.totalSlots} slots open</span>
    </div>
  `;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className =
    'w-full py-2 px-3 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors cursor-pointer';
  btn.textContent = 'View Details & Book';
  btn.addEventListener('click', () => onViewDetails(space));
  container.appendChild(btn);

  return container;
}

interface ParkingMapProps {
  spaces: ParkingSpace[];
  center: [number, number];
  zoom: number;
  selectedSpace?: ParkingSpace | null;
  onSpaceClick: (space: ParkingSpace) => void;
  className?: string;
  height?: number;
  showControls?: boolean;
  scrollWheelZoom?: boolean;
}

export function ParkingMap({
  spaces,
  center,
  zoom,
  selectedSpace,
  onSpaceClick,
  className,
  height = 500,
  showControls = true,
  scrollWheelZoom = false,
}: ParkingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSpaceClickRef = useRef(onSpaceClick);
  const lastViewKeyRef = useRef<string>('');

  useEffect(() => {
    onSpaceClickRef.current = onSpaceClick;
  }, [onSpaceClick]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const safeZoom = Math.max(10, Math.min(16, zoom || 12));
    const map = L.map(el, {
      center,
      zoom: safeZoom,
      minZoom: 10,
      maxZoom: 18,
      scrollWheelZoom,
      zoomControl: showControls,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;
    lastViewKeyRef.current = '';

    return () => {
      layerGroup.clearLayers();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
    // Initialize map once per mount; center/zoom/spaces updates handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showControls, scrollWheelZoom]);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    spaces.forEach((space) => {
      const isSelected = selectedSpace?.id === space.id;
      const marker = L.marker([space.lat, space.lng], {
        icon: createSpaceIcon(space, isSelected),
      });
      marker.bindPopup(createPopupElement(space, (s) => onSpaceClickRef.current(s)), {
        className: 'custom-popup',
        minWidth: 240,
        maxWidth: 300,
      });
      marker.addTo(layerGroup);
    });

    const viewKey = `${center[0].toFixed(4)},${center[1].toFixed(4)}|${spaces.map((s) => s.id).join(',')}`;
    if (lastViewKeyRef.current !== viewKey) {
      lastViewKeyRef.current = viewKey;
      if (spaces.length > 1) {
        const bounds = L.latLngBounds(spaces.map((s) => [s.lat, s.lng] as [number, number]));
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
          return;
        }
      }
      const safeZoom = Math.max(11, Math.min(15, zoom || 12));
      map.setView(center, safeZoom, { animate: true });
    }
  }, [spaces, selectedSpace, center, zoom]);

  return (
    <div
      className={cn('relative z-0 isolate rounded-xl overflow-hidden border border-slate-200', className)}
      style={{ height }}
    >
      <div ref={containerRef} className="w-full h-full z-0" />
    </div>
  );
}

interface MiniMapProps {
  space: ParkingSpace;
  height?: number;
  className?: string;
}

export function MiniMap({ space, height = 200, className }: MiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      center: [space.lat, space.lng],
      zoom: 15,
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([space.lat, space.lng]).addTo(map);
    marker.bindPopup(`<div class="p-2 text-center font-medium text-sm">${escapeHtml(space.name)}</div>`);

    return () => {
      map.remove();
    };
  }, [space.lat, space.lng, space.name]);

  return (
    <div
      className={cn('relative z-0 isolate rounded-xl overflow-hidden border border-slate-200', className)}
      style={{ height }}
    >
      <div ref={containerRef} className="w-full h-full z-0" />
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
  initialZoom = 14,
  onLocationSelect,
  className,
  height = 280,
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onLocationSelect);
  const [markerPosition, setMarkerPosition] = useState<[number, number]>(initialCenter);

  useEffect(() => {
    onSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el, {
      center: initialCenter,
      zoom: initialZoom,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(initialCenter).addTo(map);
    markerRef.current = marker;

    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      setMarkerPosition([lat, lng]);
      marker.setLatLng([lat, lng]);
      onSelectRef.current(lat, lng);
    });

    return () => {
      map.remove();
      markerRef.current = null;
    };
    // Initialize picker map once for the initialCenter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={cn('relative z-0 isolate rounded-xl overflow-hidden border border-slate-200', className)}
      style={{ height }}
    >
      <div ref={containerRef} className="w-full h-full z-0" />
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 px-2 z-10">
        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-md text-center text-xs text-slate-600">
          Click on the map to pin location
          <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            {markerPosition[0].toFixed(6)}, {markerPosition[1].toFixed(6)}
          </div>
        </div>
      </div>
    </div>
  );
}
