import type { SensorData } from '../types';

/**
 * Safely parses raw serial data from Arduino (HC-05) into a SensorData object.
 *
 * Supported formats:
 *   1. JSON:  {"temp":28.5,"moisture":45,"fan":1,"pump":0}
 *   2. CSV:   28.5,45,1,0   (temp,moisture,fan,pump)
 *
 * Handles partial frames, garbage bytes, and malformed data gracefully.
 */
export function parseSensorData(raw: string): SensorData | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // --- Attempt 1: JSON parsing ---
  try {
    const jsonMatch = trimmed.match(/\{[^{}]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);

      // Support both "temp" and "temperature" field names (DS18B20 libraries vary)
      const temp = data.temp ?? data.temperature ?? null;
      // Support both "moisture" and "soil" field names
      const moisture = data.moisture ?? data.soil ?? null;
      // Support both "pump" and "motor" field names
      const pump = data.pump ?? data.motor ?? null;
      const fan = data.fan ?? null;

      if (
        typeof temp !== 'number' ||
        typeof moisture !== 'number' ||
        typeof fan !== 'number' ||
        typeof pump !== 'number'
      ) {
        return null;
      }

      return {
        temp: Number(temp.toFixed(1)),
        moisture: Math.min(100, Math.max(0, Number(moisture.toFixed(1)))),
        fan: fan ? 1 : 0,
        pump: pump ? 1 : 0,
      };
    }
  } catch {
    // Fall through to CSV attempt
  }

  // --- Attempt 2: CSV parsing (temp,moisture,fan,pump) ---
  try {
    const parts = trimmed.split(',').map(s => s.trim());
    if (parts.length >= 4) {
      const temp = parseFloat(parts[0]);
      const moisture = parseFloat(parts[1]);
      const fan = parseInt(parts[2], 10);
      const pump = parseInt(parts[3], 10);

      if (
        isNaN(temp) || isNaN(moisture) || isNaN(fan) || isNaN(pump) ||
        temp < -50 || temp > 150 ||
        moisture < 0 || moisture > 100
      ) {
        return null;
      }

      return {
        temp: Number(temp.toFixed(1)),
        moisture: Math.min(100, Math.max(0, Number(moisture.toFixed(1)))),
        fan: fan ? 1 : 0,
        pump: pump ? 1 : 0,
      };
    }
  } catch {
    return null;
  }

  return null;
}

/** Generate a random simulated sensor reading */
export function generateSimulatedData(prev?: SensorData): SensorData {
  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  const jitter = (v: number, range: number) => v + (Math.random() - 0.5) * range;

  const temp = prev
    ? clamp(jitter(prev.temp, 1.5), 18, 45)
    : 26 + Math.random() * 8;

  const moisture = prev
    ? clamp(jitter(prev.moisture, 3), 15, 95)
    : 40 + Math.random() * 30;

  return {
    temp: Number(temp.toFixed(1)),
    moisture: Number(moisture.toFixed(1)),
    fan: prev?.fan ?? 0,
    pump: prev?.pump ?? 0,
  };
}
