import { MLPrediction, ParkingSpace } from '@/types';
import { MOCK_PARKING_SPACES } from './mockData';
import { calculateDistance, toDate } from './utils';

const predictionCache = new Map<string, MLPrediction>();

function deterministicUnit(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 1000) / 1000;
}

export function getMLPrediction(
  parkingId: string,
  targetTime: Date | string,
  spaceOverride?: ParkingSpace,
  allSpaces?: ParkingSpace[]
): MLPrediction {
  const dateObj = toDate(targetTime);
  const hour = dateObj.getHours();
  const day = dateObj.getDay();
  const cacheKey = `${parkingId}_${hour}_${day}_${spaceOverride?.availabilityPct ?? ''}`;

  if (predictionCache.has(cacheKey)) {
    return predictionCache.get(cacheKey)!;
  }

  const spacePool = allSpaces && allSpaces.length > 0 ? allSpaces : MOCK_PARKING_SPACES;
  const space = spaceOverride || spacePool.find((p) => p.id === parkingId);
  const baseAvailability = space?.availabilityPct ?? 55;

  let hourFactor = 1.0;
  if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)) {
    hourFactor = 0.62;
  } else if (hour >= 11 && hour <= 16) {
    hourFactor = 0.85;
  } else if (hour >= 22 || hour <= 5) {
    hourFactor = 1.25;
  }

  const isWeekend = day === 0 || day === 6;
  const weekdayFactor = isWeekend ? 0.88 : 1.0;
  const jitter = 0.9 + deterministicUnit(`${parkingId}_${hour}_${day}`) * 0.2;

  const predicted = Math.min(
    100,
    Math.max(5, baseAvailability * hourFactor * weekdayFactor * jitter)
  );

  const confidenceRoll = deterministicUnit(`conf_${parkingId}_${hour}`);
  let confidence: 'High' | 'Medium' | 'Low' = 'Medium';
  if (confidenceRoll < 0.55) confidence = 'High';
  else if (confidenceRoll < 0.88) confidence = 'Medium';
  else confidence = 'Low';

  const peakHours = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20);

  let alternatives: { id: string; name: string; predictedAvailability: number }[] = [];
  if (predicted < 45 && space) {
    const nearby = [...spacePool]
      .filter((p) => p.id !== parkingId && p.isActive)
      .sort(
        (a, b) =>
          calculateDistance(space.lat, space.lng, a.lat, a.lng) -
          calculateDistance(space.lat, space.lng, b.lat, b.lng)
      )
      .slice(0, 3);

    alternatives = nearby.map((a) => ({
      id: a.id,
      name: a.name,
      predictedAvailability: Math.round(
        Math.min(98, Math.max(predicted + 10, a.availabilityPct * (peakHours ? 0.85 : 1.0))) * 10
      ) / 10,
    }));
  }

  const result: MLPrediction = {
    predictedAvailability: Math.round(predicted * 10) / 10,
    confidence,
    alternatives,
    peakHours,
  };

  predictionCache.set(cacheKey, result);
  return result;
}

export function clearPredictionCache(): void {
  predictionCache.clear();
}
