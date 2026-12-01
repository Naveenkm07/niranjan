'use client';

import { Brain, TrendingUp, AlertTriangle, Lightbulb, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MLPrediction } from '@/types';
import { Badge } from '@/components/ui/Badge';

interface MLPredictionDisplayProps {
  prediction: MLPrediction;
  targetTime: Date;
  className?: string;
  compact?: boolean;
  onAlternativeClick?: (spaceId: string) => void;
}

export function MLPredictionDisplay({
  prediction,
  targetTime,
  className,
  compact = false,
  onAlternativeClick,
}: MLPredictionDisplayProps) {
  const { predictedAvailability, confidence, alternatives, peakHours } = prediction;

  const getConfidenceBadgeClass = (conf: string) => {
    switch (conf) {
      case 'High':
        return 'bg-green-50 border-green-200 text-green-700';
      case 'Medium':
        return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'Low':
        return 'bg-red-50 border-red-200 text-red-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getAvailabilityTextClass = (pct: number) => {
    if (pct > 60) return 'text-green-600';
    if (pct > 30) return 'text-amber-600';
    return 'text-red-600';
  };

  const getAvailabilityBarClass = (pct: number) => {
    if (pct > 60) return 'bg-green-500';
    if (pct > 30) return 'bg-amber-500';
    return 'bg-red-500';
  };

  if (compact) {
    return (
      <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 border border-blue-100', className)}>
        <Brain className="w-4 h-4 text-blue-600 flex-shrink-0" />
        <span className="text-sm font-medium text-blue-900">
          ML Prediction: {predictedAvailability}% at{' '}
          {targetTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
        </span>
        <Badge variant="outline" size="sm" className={getConfidenceBadgeClass(confidence)}>
          {confidence} Confidence
        </Badge>
      </div>
    );
  }

  return (
    <div className={cn('bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5', className)}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
          <Brain className="w-6 h-6 text-blue-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-bold text-gray-900">ML Availability Prediction</h3>
            {peakHours && (
              <Badge variant="warning" size="sm" icon={<AlertTriangle className="w-3 h-3" />}>
                Peak Hours
              </Badge>
            )}
          </div>

          <p className="text-gray-600 mb-4">
            Predicted availability for{' '}
            <strong>
              {targetTime.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} at{' '}
              {targetTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
            </strong>
          </p>

          <div className="flex flex-wrap items-center gap-6 mb-4">
            <div className="text-center">
              <div className={cn('text-4xl font-bold', getAvailabilityTextClass(predictedAvailability))}>
                {predictedAvailability}%
              </div>
              <p className="text-sm text-gray-500">Predicted Availability</p>
            </div>
            <div className="flex-1 min-w-[140px]">
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-500', getAvailabilityBarClass(predictedAvailability))}
                  style={{ width: `${predictedAvailability}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
            <div className="text-center">
              <Badge variant="outline" size="md" className={getConfidenceBadgeClass(confidence)}>
                <span className="capitalize">{confidence} Confidence</span>
              </Badge>
              <p className="text-xs text-gray-500 mt-1">Model Certainty</p>
            </div>
          </div>

          {alternatives.length > 0 && (
            <div className="bg-white/70 rounded-xl p-4 border border-blue-100">
              <div className="flex items-center gap-2 text-sm font-medium text-blue-900 mb-3">
                <Lightbulb className="w-4 h-4" />
                <span>Alternative Suggestions</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {alternatives.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => onAlternativeClick?.(alt.id)}
                    className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all text-sm cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">{alt.name}</span>
                    <Badge variant="outline" size="sm" className={getAvailabilityTextClass(alt.predictedAvailability)}>
                      {alt.predictedAvailability}%
                    </Badge>
                  </button>
                ))}
              </div>
              <p className="text-xs text-blue-600 mt-2">
                These nearby locations have better predicted availability during peak hours.
              </p>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-blue-100 flex items-center gap-2 text-xs text-gray-500">
            <Brain className="w-3 h-3 text-blue-500" />
            <span>Powered by occupancy pattern model • Based on historical data, time patterns & location</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PredictionCardProps {
  spaceId: string;
  spaceName: string;
  prediction: MLPrediction;
  targetTime: Date;
  onClick?: () => void;
}

export function PredictionCard({
  spaceName,
  prediction,
  targetTime,
  onClick,
}: PredictionCardProps) {
  const { predictedAvailability, confidence, peakHours } = prediction;

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-gray-100 p-4 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer'
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm text-gray-500 mb-1">
            ML Prediction for {targetTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
          </p>
          <h4 className="font-semibold text-gray-900">{spaceName}</h4>
        </div>
        {peakHours && (
          <Badge variant="warning" size="sm" icon={<TrendingUp className="w-3 h-3" />}>
            Peak Hours
          </Badge>
        )}
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div
          className={cn(
            'text-2xl font-bold',
            predictedAvailability > 60 ? 'text-green-600' : predictedAvailability > 30 ? 'text-amber-600' : 'text-red-600'
          )}
        >
          {predictedAvailability}%
        </div>
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full',
              predictedAvailability > 60 ? 'bg-green-500' : predictedAvailability > 30 ? 'bg-amber-500' : 'bg-red-500'
            )}
            style={{ width: `${predictedAvailability}%` }}
          />
        </div>
        <Badge
          variant="outline"
          size="sm"
          className={
            confidence === 'High'
              ? 'border-green-300 text-green-700'
              : confidence === 'Medium'
              ? 'border-amber-300 text-amber-700'
              : 'border-red-300 text-red-700'
          }
        >
          {confidence}
        </Badge>
      </div>
    </div>
  );
}

interface PredictionBadgeProps {
  prediction: MLPrediction;
  targetTime: Date;
  size?: 'sm' | 'md';
}

export function PredictionBadge({
  prediction,
  targetTime,
  size = 'md',
}: PredictionBadgeProps) {
  const { predictedAvailability, confidence, peakHours } = prediction;

  if (size === 'sm') {
    return (
      <Badge
        variant="outline"
        size="sm"
        className={cn(
          'bg-blue-50 border-blue-200 text-blue-700',
          peakHours && 'bg-amber-50 border-amber-200 text-amber-700'
        )}
        icon={<Brain className="w-3 h-3" />}
      >
        {peakHours ? '⚡ Peak: ' : ''}
        {predictedAvailability}% ({confidence})
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      size="md"
      className={cn(
        'bg-blue-50 border-blue-200 text-blue-700',
        peakHours && 'bg-amber-50 border-amber-200 text-amber-700'
      )}
      icon={<Brain className="w-4 h-4" />}
    >
      <span className="font-medium">ML Prediction:</span>{' '}
      {predictedAvailability}% at {targetTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}{' '}
      ({confidence} confidence)
      {peakHours && <span className="ml-2">⚡ Peak Hours</span>}
    </Badge>
  );
}
