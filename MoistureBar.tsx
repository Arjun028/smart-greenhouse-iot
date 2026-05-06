import React from 'react';
import { Colors } from '../theme/colors';

interface MoistureBarProps {
  value: number; // 0–100
  alertThreshold?: number; // below this = alert
}

export const MoistureBar: React.FC<MoistureBarProps> = ({ value, alertThreshold = 30 }) => {
  const clamped = Math.min(100, Math.max(0, value));
  const isAlert = clamped < alertThreshold;

  const fillColor = isAlert ? Colors.alert : Colors.primary;
  const segments = 20;

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Main bar */}
      <div
        className="relative w-full rounded-full overflow-hidden"
        style={{ height: 14, backgroundColor: Colors.border }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${clamped}%`,
            background: isAlert
              ? `linear-gradient(90deg, ${Colors.alert}99, ${Colors.alert})`
              : `linear-gradient(90deg, #2E7D32, ${Colors.primary}, ${Colors.active})`,
            transition: 'width 0.6s ease, background 0.4s ease',
            boxShadow: `0 0 8px ${fillColor}66`,
          }}
        />
        {/* Segment lines overlay */}
        <div className="absolute inset-0 flex">
          {Array.from({ length: segments - 1 }).map((_, i) => (
            <div key={i} style={{ flex: 1, borderRight: `1px solid #1A1A1A33` }} />
          ))}
        </div>
      </div>

      {/* Scale labels */}
      <div className="flex justify-between">
        <span className="text-xs" style={{ color: Colors.subtext }}>0%</span>
        <span
          className="text-sm font-bold"
          style={{ color: isAlert ? Colors.alert : Colors.primary, transition: 'color 0.3s' }}
        >
          {clamped.toFixed(1)}%
        </span>
        <span className="text-xs" style={{ color: Colors.subtext }}>100%</span>
      </div>

      {/* Threshold marker */}
      {alertThreshold && (
        <div className="relative w-full" style={{ height: 4 }}>
          <div
            className="absolute top-0 flex flex-col items-center"
            style={{ left: `${alertThreshold}%`, transform: 'translateX(-50%)' }}
          >
            <div style={{ width: 2, height: 8, backgroundColor: Colors.alert, opacity: 0.6 }} />
          </div>
        </div>
      )}

      <span className="text-xs tracking-widest uppercase text-center" style={{ color: Colors.subtext }}>
        Soil Moisture
      </span>
    </div>
  );
};
