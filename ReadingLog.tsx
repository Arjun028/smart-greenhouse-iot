import React from 'react';
import type { SensorReading } from '../types';
import { Colors } from '../theme/colors';

interface ReadingLogProps {
  readings: SensorReading[];
}

export const ReadingLog: React.FC<ReadingLogProps> = ({ readings }) => {
  const recent = [...readings].reverse().slice(0, 5);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold tracking-widest uppercase" style={{ color: Colors.subtext }}>
          📋 Recent Readings
        </h3>
        <span className="text-xs" style={{ color: Colors.muted }}>Last 5</span>
      </div>

      {recent.length === 0 ? (
        <div
          className="rounded-xl p-4 text-center text-sm"
          style={{ color: Colors.muted, backgroundColor: Colors.card, border: `1px solid ${Colors.border}` }}
        >
          No readings yet
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {/* Header row */}
          <div
            className="grid text-xs font-semibold px-3 py-2 rounded-lg"
            style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', color: Colors.subtext, backgroundColor: Colors.surface }}
          >
            <span>Time</span>
            <span className="text-center">Temp</span>
            <span className="text-center">Moisture</span>
            <span className="text-center">Fan</span>
            <span className="text-center">Pump</span>
          </div>

          {recent.map((r, i) => (
            <div
              key={r.id}
              className="grid text-xs px-3 py-2.5 rounded-lg"
              style={{
                gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
                backgroundColor: i === 0 ? `${Colors.primary}12` : Colors.card,
                border: `1px solid ${i === 0 ? Colors.primary + '33' : Colors.border}`,
                transition: 'background 0.3s',
              }}
            >
              <span style={{ color: Colors.subtext }}>{r.timestamp}</span>
              <span className="text-center font-semibold" style={{ color: Colors.primary }}>
                {r.temp.toFixed(1)}°C
              </span>
              <span className="text-center font-semibold" style={{ color: '#26C6DA' }}>
                {r.moisture.toFixed(1)}%
              </span>
              <span
                className="text-center font-bold"
                style={{ color: r.fan === 1 ? Colors.active : Colors.muted }}
              >
                {r.fan === 1 ? 'ON' : 'OFF'}
              </span>
              <span
                className="text-center font-bold"
                style={{ color: r.pump === 1 ? Colors.active : Colors.muted }}
              >
                {r.pump === 1 ? 'ON' : 'OFF'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
