'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  dot?: boolean;
  icon?: ReactNode;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className,
  dot = false,
  icon,
}: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-green-50 text-green-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
    info: 'bg-blue-50 text-blue-700',
    outline: 'bg-transparent border border-gray-300 text-gray-700',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-sm gap-1.5',
    lg: 'px-3 py-1.5 text-base gap-2',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            variant === 'success' && 'bg-green-500',
            variant === 'warning' && 'bg-amber-500',
            variant === 'danger' && 'bg-red-500',
            variant === 'info' && 'bg-blue-500',
            variant === 'default' && 'bg-gray-500',
            variant === 'outline' && 'bg-gray-500'
          )}
        />
      )}
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
}

interface StatusBadgeProps {
  status: 'confirmed' | 'active' | 'completed' | 'cancelled' | 'pending';
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const configs = {
    confirmed: { label: 'Confirmed', variant: 'success' as const, icon: '✅' },
    active: { label: 'Active', variant: 'info' as const, icon: '🟢' },
    completed: { label: 'Completed', variant: 'default' as const, icon: '✅' },
    cancelled: { label: 'Cancelled', variant: 'danger' as const, icon: '❌' },
    pending: { label: 'Pending', variant: 'warning' as const, icon: '⏳' },
  };

  const config = configs[status];
  return (
    <Badge variant={config.variant} size={size} dot icon={config.icon}>
      {config.label}
    </Badge>
  );
}

interface AvailabilityBadgeProps {
  percentage: number;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export function AvailabilityBadge({
  percentage,
  size = 'md',
  showIcon = true,
}: AvailabilityBadgeProps) {
  let variant: 'success' | 'warning' | 'danger' = 'success';
  let icon = '🟢';
  let label = 'Available';

  if (percentage > 50) {
    variant = 'success';
    icon = '🟢';
    label = 'High Availability';
  } else if (percentage > 20) {
    variant = 'warning';
    icon = '🟡';
    label = 'Medium Availability';
  } else {
    variant = 'danger';
    icon = '🔴';
    label = 'Low Availability';
  }

  return (
    <Badge variant={variant} size={size} dot={!showIcon} icon={showIcon ? icon : undefined}>
      {showIcon ? `${icon} ${percentage}%` : `${percentage}% ${label}`}
    </Badge>
  );
}