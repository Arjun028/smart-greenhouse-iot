import type { SensorReading } from '../types';

const STORAGE_KEY = 'greenhouse_readings';
const MAX_STORED = 10;

export function saveReadings(readings: SensorReading[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readings.slice(-MAX_STORED)));
  } catch (e) {
    console.error('[Storage] Failed to save readings:', e);
  }
}

export function loadReadings(): SensorReading[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearReadings(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
