import { ParkingSpace, MLPrediction } from '@/types';
import { MOCK_PARKING_SPACES } from './mockData';
import { calculateDistance } from './utils';

const predictionCache = new Map<string, MLPrediction>();

export function getMLPrediction(
  parkingId: string,
  targetTime: Date
): MLPrediction {
  const cacheKey = `${parkingId}_${targetTime.getHours()}_${targetTime.getDay()}`;
  
  if (predictionCache.has(cacheKey)) {
    return predictionCache.get(cacheKey)!;
  }

  const space = MOCK_PARKING_SPACES.find((p) => p.id === parkingId);
  const baseAvailability = space?.availabilityPct ?? 50;

  let hourFactor = 1.0;
  const hour = targetTime.getHours();
  if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19)) {
    hourFactor = 0.6;
  } else if (hour >= 11 && hour <= 16) {
    hourFactor = 0.8;
  } else if (hour >= 22 || hour <= 5) {
    hourFactor = 1.3;
  }

  const weekdayFactor = targetTime.getDay() >= 5 ? 0.9 : 1.0;
  const randomFactor = 0.85 + Math.random() * 0.3;

  const predicted = Math.min(
    100,
    Math.max(0, baseAvailability * hourFactor * weekdayFactor * randomFactor)
  );

  const confidenceRand = Math.random();
  let confidence: 'High' | 'Medium' | 'Low' = 'Medium';
  if (confidenceRand < 0.5) confidence = 'High';
  else if (confidenceRand < 0.85) confidence = 'Medium';
  else confidence = 'Low';

  const peakHours = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);

  let alternatives: { id: string; name: string; predictedAvailability: number }[] = [];
  if (predicted < 30 && space) {
    const nearby = [...MOCK_PARKING_SPACES]
      .filter((p) => p.id !== parkingId)
      .sort((a, b) => 
        calculateDistance(space.lat, space.lng, a.lat, a.lng) -
        calculateDistance(space.lat, space.lng, b.lat, b.lng)
      )
      .slice(0, 3);

    alternatives = nearby.map((a) => ({
      id: a.id,
      name: a.name,
      predictedAvailability: Math.round((40 + Math.random() * 40) * 10) / 10,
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