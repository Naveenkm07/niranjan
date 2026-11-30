'use client';

import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Star, Clock, Shield, Zap, Home, Droplets } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ParkingSpace, VehicleType, Amenity } from '@/types';
import { Card } from '@/components/ui/Card';
import { Badge, AvailabilityBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils';

const vehicleIcons: Record<VehicleType, string> = {
  car: '🚗',
  bike: '🏍️',
  ev: '🔋',
  truck: '🚛',
};

const amenityIcons: Record<Amenity, React.ReactNode> = {
  ev_charging: <Zap className="w-4 h-4" />,
  covered: <Home className="w-4 h-4" />,
  security: <Shield className="w-4 h-4" />,
  washroom: <Droplets className="w-4 h-4" />,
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
  selected?: boolean;
  showDistance?: boolean;
  variant?: 'default' | 'compact' | 'list';
  priority?: boolean;
}

export function ParkingSpaceCard({
  space,
  onClick,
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

  if (variant === 'compact') {
    return (
      <Card
        padding="sm"
        hover
        selected={selected}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="cursor-pointer"
      >
        <div className="flex items-start gap-3">
          <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
            <Image
              src={space.images[0]}
              alt={space.name}
              fill
              className="object-cover"
              sizes="112px"
              priority={priority}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{space.name}</h3>
            <p className="text-sm text-gray-500 truncate">{space.area}</p>
            <div className="flex items-center gap-2 mt-2">
              <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
              {showDistance && space.distance && (
                <Badge variant="outline" size="sm" icon={<MapPin className="w-3 h-3" />}>
                  {space.distance} km
                </Badge>
              )}
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-lg font-bold text-blue-900">
                {formatCurrency(space.hourlyRate)}
              </span>
              <span className="text-sm text-gray-500">/hr</span>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (variant === 'list') {
    return (
      <Card
        padding="md"
        hover
        selected={selected}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="cursor-pointer"
      >
        <div className="flex gap-4">
          <div className="relative h-32 w-40 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
            <Image
              src={space.images[0]}
              alt={space.name}
              fill
              className="object-cover"
              sizes="160px"
              priority={priority}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{space.name}</h3>
                <p className="text-sm text-gray-500">{space.area}, Bangalore</p>
                <p className="text-xs text-gray-400 truncate max-w-xs">{space.address}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
                {showDistance && space.distance && (
                  <Badge variant="outline" size="sm" icon={<MapPin className="w-3 h-3" />}>
                    {space.distance} km
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {space.vehicleTypes.map((type) => (
                <Badge
                  key={type}
                  variant="outline"
                  size="sm"
                  className={cn('vehicle-badge', vehicleIcons[type] && '')}
                >
                  {vehicleIcons[type]} {type.toUpperCase()}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {space.amenities.map((amenity) => (
                <Badge key={amenity} variant="outline" size="sm" icon={amenityIcons[amenity]}>
                  {amenityLabels[amenity]}
                </Badge>
              ))}
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-blue-900">
                  {formatCurrency(space.hourlyRate)}
                </span>
                <span className="text-sm text-gray-500">/hour</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-500" />
                  {space.rating} ({space.reviews})
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {space.hours}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      hover
      selected={selected}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className="cursor-pointer h-full flex flex-col"
    >
      <div className="relative aspect-video overflow-hidden rounded-t-xl">
        <Image
          src={space.images?.[0] || '/placeholder.svg'}
          alt={space.name}
          fill
          className="object-cover transition-transform duration-300 hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
        />
        <div className="absolute top-3 right-3">
          <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
        </div>
        {showDistance && space.distance && (
          <div className="absolute bottom-3 left-3">
            <Badge variant="outline" size="sm" icon={<MapPin className="w-3 h-3" />}>
              {space.distance} km
            </Badge>
          </div>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{space.name}</h3>
        <p className="text-sm text-gray-500 mb-3 line-clamp-1">{space.area}, Bangalore</p>
        
        <div className="flex flex-wrap gap-1.5 mb-3">
          {space.vehicleTypes.map((type) => (
            <Badge
              key={type}
              variant="outline"
              size="sm"
              className="vehicle-badge"
            >
              {vehicleIcons[type]} {type.toUpperCase()}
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
              +{space.amenities.length - 3} more
            </Badge>
          )}
        </div>
        
        <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-xl font-bold text-blue-900">
              {formatCurrency(space.hourlyRate)}
            </span>
            <span className="text-sm text-gray-500">/hour</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-500" />
              {space.rating}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}