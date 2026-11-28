'use client';

import { cn } from '@/lib/utils';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  color?: 'primary' | 'white' | 'gray';
}

export function Spinner({ size = 'md', className, color = 'primary' }: SpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
    xl: 'w-12 h-12 border-4',
  };

  const colors = {
    primary: 'border-blue-600 border-t-transparent',
    white: 'border-white border-t-transparent',
    gray: 'border-gray-400 border-t-transparent',
  };

  return (
    <svg
      className={cn('animate-spin', sizes[size], colors[color], className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" strokeWidth="3" />
    </svg>
  );
}

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export function Skeleton({
  className,
  variant = 'rectangular',
  width,
  height,
  lines = 1,
}: SkeletonProps) {
  const baseStyle = {
    background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
    borderRadius: variant === 'circular' ? '50%' : variant === 'text' ? '4px' : '8px',
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  } as React.CSSProperties;

  if (variant === 'text' && lines > 1) {
    return (
      <div className={cn('space-y-3', className)} style={{ width: '100%' }}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            style={{
              ...baseStyle,
              height: '16px',
              width: i === lines - 1 ? '60%' : '100%',
              borderRadius: '4px',
            }}
          />
        ))}
      </div>
    );
  }

  return <div className={cn(className)} style={baseStyle} />;
}

interface LoadingCardProps {
  className?: string;
  showImage?: boolean;
  lines?: number;
}

export function LoadingCard({ className, showImage = true, lines = 3 }: LoadingCardProps) {
  return (
    <div className={cn('bg-white rounded-2xl border border-gray-100 p-6', className)}>
      {showImage && (
        <Skeleton
          variant="rectangular"
          width="100%"
          height={160}
          className="mb-4 rounded-xl"
        />
      )}
      <Skeleton variant="text" width="70%" height={24} className="mb-2" />
      <Skeleton variant="text" width="50%" height={16} className="mb-4" />
      <div className="flex gap-2 mb-4">
        <Skeleton variant="text" width={80} height={24} />
        <Skeleton variant="text" width={80} height={24} />
      </div>
      <div className="flex items-center justify-between">
        <Skeleton variant="text" width="40%" height={28} />
        <Skeleton variant="text" width={80} height={16} />
      </div>
    </div>
  );
}

interface LoadingMapProps {
  className?: string;
  height?: number;
}

export function LoadingMap({ className, height = 400 }: LoadingMapProps) {
  return (
    <div
      className={cn('rounded-xl overflow-hidden border border-gray-200', className)}
      style={{ height }}
    >
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <Spinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-500">Loading map...</p>
        </div>
      </div>
    </div>
  );
}

interface PageLoaderProps {
  message?: string;
}

export function PageLoader({ message = 'Loading...' }: PageLoaderProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Spinner size="xl" className="mx-auto mb-6" />
        <p className="text-gray-600 text-lg">{message}</p>
      </div>
    </div>
  );
}