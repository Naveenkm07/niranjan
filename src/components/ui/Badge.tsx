'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';
import { CheckCircle2, Clock, XCircle, CircleDot } from 'lucide-react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  dot?: boolean;
  pulse?: boolean;
  icon?: ReactNode;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className,
  dot = false,
  pulse = false,
  icon,
}: BadgeProps) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200/70',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    info: 'bg-blue-50 text-blue-700 border border-blue-200/80',
    outline: 'bg-white/95 border border-slate-200 text-slate-700',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full tabular-nums',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            pulse && 'animate-pulse',
            variant === 'success' && 'bg-emerald-500',
            variant === 'warning' && 'bg-amber-500',
            variant === 'danger' && 'bg-rose-500',
            variant === 'info' && 'bg-blue-500',
            variant === 'default' && 'bg-slate-500',
            variant === 'outline' && 'bg-slate-500'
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
    confirmed: {
      label: 'Confirmed',
      variant: 'info' as const,
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    active: {
      label: 'Active Now',
      variant: 'success' as const,
      icon: <CircleDot className="w-3.5 h-3.5 animate-pulse" />,
    },
    completed: {
      label: 'Completed',
      variant: 'default' as const,
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    cancelled: {
      label: 'Cancelled',
      variant: 'danger' as const,
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
    pending: {
      label: 'Pending',
      variant: 'warning' as const,
      icon: <Clock className="w-3.5 h-3.5" />,
    },
  };

  const config = configs[status];
  return (
    <Badge variant={config.variant} size={size} icon={config.icon}>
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
  let label = 'High';

  if (percentage > 50) {
    variant = 'success';
    label = 'Available';
  } else if (percentage > 20) {
    variant = 'warning';
    label = 'Filling Fast';
  } else if (percentage > 0) {
    variant = 'danger';
    label = 'Few Left';
  } else {
    variant = 'danger';
    label = 'Full';
  }

  return (
    <Badge variant={variant} size={size} dot pulse={percentage > 0}>
      {showIcon ? `${percentage}% Free` : `${percentage}% ${label}`}
    </Badge>
  );
}
