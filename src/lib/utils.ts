import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { BANGALORE_AREAS } from '@/lib/mockData';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toDate(date: Date | string | null | undefined): Date {
  if (!date) return new Date();
  if (date instanceof Date) {
    return Number.isNaN(date.getTime()) ? new Date() : date;
  }
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function toLocalDateInputValue(date: Date | string | null | undefined): string {
  const d = toDate(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toLocalTimeInputValue(date: Date | string | null | undefined): string {
  const d = toDate(date);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function parseLocalDate(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return toDate(dateStr);
  const [, y, m, d] = match;
  return new Date(Number(y), Number(m) - 1, Number(d), 0, 0, 0, 0);
}

export function parseLocalTime(timeStr: string, baseDate?: Date | string): Date {
  const base = baseDate ? toDate(baseDate) : new Date();
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr);
  if (!match) return base;
  const [, h, m] = match;
  const result = new Date(base);
  result.setHours(Number(h), Number(m), 0, 0);
  return result;
}

export function combineLocalDateAndTime(date: Date | string, time: Date | string): Date {
  const d = toDate(date);
  const t = toDate(time);
  return new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
    t.getHours(),
    t.getMinutes(),
    0,
    0
  );
}

export function resolveLocationCoords(locationQuery: string): [number, number] | null {
  const normalized = locationQuery.trim().toLowerCase();
  if (!normalized) return null;
  for (const [area, coords] of Object.entries(BANGALORE_AREAS)) {
    if (normalized.includes(area) || area.includes(normalized)) {
      return coords;
    }
  }
  return null;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  const d = toDate(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(date: Date | string): string {
  const d = toDate(date);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} at ${formatTime(date)}`;
}

export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function getAvailabilityClass(pct: number): string {
  if (pct > 50) return 'availability-high';
  if (pct > 20) return 'availability-medium';
  return 'availability-low';
}

export function getAvailabilityIcon(pct: number): string {
  if (pct > 50) return '🟢';
  if (pct > 20) return '🟡';
  return '🔴';
}

export function getVehicleTypeBadgeClass(type: string): string {
  const classes: Record<string, string> = {
    car: 'vehicle-car',
    bike: 'vehicle-bike',
    ev: 'vehicle-ev',
    truck: 'vehicle-truck',
  };
  return classes[type] || '';
}

export function generateId(prefix: string = ''): string {
  return `${prefix}${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function getTimeSlots(): { value: string; label: string }[] {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hour = h.toString().padStart(2, '0');
      const minute = m.toString().padStart(2, '0');
      const value = `${hour}:${minute}`;
      const label = new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      slots.push({ value, label });
    }
  }
  return slots;
}
