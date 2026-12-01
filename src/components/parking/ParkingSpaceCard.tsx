'use client';

import Image from 'next/image';
import { MapPin, Star, Clock, Shield, Zap, Home, Droplets, Car, Bike, Truck } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { ParkingSpace, VehicleType, Amenity } from '@/types';
import { Card } from '@/components/ui/Card';
import { Badge, AvailabilityBadge } from '@/components/ui/Badge';

const vehicleIcons: Record<VehicleType, React.ReactNode> = {
  car: <Car className="w-3 h-3" />,
  bike: <Bike className="w-3 h-3" />,
  ev: <Zap className="w-3 h-3" />,
  truck: <Truck className="w-3 h-3" />,
};

const amenityIcons: Record<Amenity, React.ReactNode> = {
  ev_charging: <Zap className="w-3 h-3" />,
  covered: <Home className="w-3 h-3" />,
  security: <Shield className="w-3 h-3" />,
  washroom: <Droplets className="w-3 h-3" />,
};

const amenityLabels: Record<Amenity, string> = {
  ev_charging: 'EV Charging',
  covered: 'Covered',
  security: '24/7 Security',
  washroom: 'Washroom',
};

interface ParkingSpaceCardProps {
  space: ParkingSpace;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  selected?: boolean;
  showDistance?: boolean;
  variant?: 'default' | 'compact' | 'list';
  priority?: boolean;
}

export function ParkingSpaceCard({
  space,
  onClick,
  onMouseEnter,
  onMouseLeave,
  selected = false,
  showDistance = true,
  variant = 'default',
  priority = false,
}: ParkingSpaceCardProps) {
  const handleClick = () => {
    if (onClick) onClick();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && onClick) {
      e.preventDefault();
      onClick();
    }
  };

  const slotBarColor =
    space.availabilityPct > 50
      ? 'bg-emerald-500'
      : space.availabilityPct > 20
      ? 'bg-amber-500'
      : 'bg-rose-500';

  if (variant === 'compact') {
    return (
      <Card
        padding="sm"
        hover
        selected={selected}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="cursor-pointer border-slate-200/80"
      >
        <div
          className="flex items-start gap-3"
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <div className="relative h-20 w-24 flex-shrink-0 rounded-xl overflow-hidden bg-slate-900">
            <Image
              src={space.images?.[0] || '/placeholder.svg'}
              alt={space.name}
              fill
              className="object-cover"
              sizes="96px"
              priority={priority}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 truncate text-sm">{space.name}</h3>
            <p className="text-xs text-slate-500 truncate">{space.area}</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
              {showDistance && space.distance !== undefined && (
                <Badge variant="outline" size="sm" icon={<MapPin className="w-3 h-3" />}>
                  {space.distance} km
                </Badge>
              )}
            </div>
            <div className="flex items-baseline gap-1 mt-1.5 tabular-nums">
              <span className="text-base font-bold text-blue-900">
                {formatCurrency(space.hourlyRate)}
              </span>
              <span className="text-xs text-slate-500">/hr</span>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} className="h-full">
      <Card
        padding="none"
        hover
        selected={selected}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          'cursor-pointer h-full flex flex-col overflow-hidden border-slate-200/80 group',
          selected && 'ring-2 ring-blue-500 border-blue-500'
        )}
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
          <Image
            src={space.images?.[0] || '/placeholder.svg'}
            alt={space.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={priority}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
          <div className="absolute top-3 right-3">
            <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-900/75 text-white backdrop-blur-sm truncate">
              {space.area}
            </span>
            {showDistance && space.distance !== undefined && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/95 text-slate-800 shadow-2xs tabular-nums flex-shrink-0">
                <MapPin className="w-3 h-3 text-blue-600" />
                {space.distance} km
              </span>
            )}
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-1">
              {space.name}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 tabular-nums flex-shrink-0 mt-0.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {space.rating}
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-3 line-clamp-1">{space.address}</p>

          <div className="mb-3">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1 tabular-nums">
              <span>Live Bay Availability</span>
              <span className="font-medium text-slate-700">
                {space.availableSlots} / {space.totalSlots} open
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all duration-500', slotBarColor)}
                style={{ width: `${space.availabilityPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-2">
            {space.vehicleTypes.map((type) => (
              <Badge key={type} variant="default" size="sm" icon={vehicleIcons[type]}>
                {type.toUpperCase()}
              </Badge>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {space.amenities.slice(0, 3).map((amenity) => (
              <Badge key={amenity} variant="outline" size="sm" icon={amenityIcons[amenity]}>
                {amenityLabels[amenity]}
              </Badge>
            ))}
            {space.amenities.length > 3 && (
              <Badge variant="outline" size="sm">
                +{space.amenities.length - 3}
              </Badge>
            )}
          </div>

          <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="tabular-nums">
              <span className="text-xl font-extrabold text-blue-900">
                {formatCurrency(space.hourlyRate)}
              </span>
              <span className="text-xs text-slate-500 font-medium"> /hr</span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              {space.hours}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
