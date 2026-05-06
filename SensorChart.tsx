import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { SensorReading } from '../types';
import { Colors } from '../theme/colors';

interface SensorChartProps {
  readings: SensorReading[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl px-3 py-2 text-xs"
      style={{ backgroundColor: '#1E1E1E', border: `1px solid ${Colors.border}`, color: Colors.text }}
    >
      <p className="font-semibold mb-1" style={{ color: Colors.subtext }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <strong>{p.value.toFixed(1)}{p.dataKey === 'temp' ? '°C' : '%'}</strong>
        </p>
      ))}
    </div>
  );
};

const chartStyle = {
  background: Colors.card,
  border: `1px solid ${Colors.border}`,
  borderRadius: 16,
  padding: '16px 8px 8px 0',
};

export const SensorChart: React.FC<SensorChartProps> = ({ readings }) => {
  const last10 = readings.slice(-10);

  if (last10.length < 2) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {['Temperature Trend', 'Moisture Trend'].map(title => (
          <div key={title} className="rounded-2xl p-6 flex items-center justify-center" style={chartStyle}>
            <p className="text-sm" style={{ color: Colors.muted }}>Waiting for data…</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Temperature Chart */}
      <div style={chartStyle}>
        <p className="text-xs font-semibold tracking-widest uppercase text-center mb-3" style={{ color: Colors.subtext }}>
          🌡️ Temperature Trend
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={last10} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={Colors.border} strokeDasharray="3 3" />
            <XAxis
              dataKey="timestamp"
              tick={{ fill: Colors.subtext, fontSize: 9 }}
              interval="preserveStartEnd"
              tickLine={false}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: Colors.subtext, fontSize: 9 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={35} stroke={Colors.alert} strokeDasharray="4 4" strokeWidth={1} label={{ value: '35°C', fill: Colors.alert, fontSize: 9, position: 'insideTopRight' }} />
            <Line
              type="monotone"
              dataKey="temp"
              name="Temp"
              stroke={Colors.primary}
              strokeWidth={2.5}
              dot={{ fill: Colors.primary, r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: Colors.active }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Moisture Chart */}
      <div style={chartStyle}>
        <p className="text-xs font-semibold tracking-widest uppercase text-center mb-3" style={{ color: Colors.subtext }}>
          💧 Moisture Trend
        </p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={last10} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={Colors.border} strokeDasharray="3 3" />
            <XAxis
              dataKey="timestamp"
              tick={{ fill: Colors.subtext, fontSize: 9 }}
              interval="preserveStartEnd"
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: Colors.subtext, fontSize: 9 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={30} stroke={Colors.alert} strokeDasharray="4 4" strokeWidth={1} label={{ value: '30%', fill: Colors.alert, fontSize: 9, position: 'insideTopRight' }} />
            <Line
              type="monotone"
              dataKey="moisture"
              name="Moisture"
              stroke="#26C6DA"
              strokeWidth={2.5}
              dot={{ fill: '#26C6DA', r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#4DD0E1' }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
