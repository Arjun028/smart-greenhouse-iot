import React, { useMemo } from 'react';
import { Colors } from '../theme/colors';

interface CircularGaugeProps {
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  label?: string;
  size?: number;
  strokeWidth?: number;
  alertThreshold?: number;
}

export const CircularGauge: React.FC<CircularGaugeProps> = ({
  value,
  min = 0,
  max = 50,
  unit = '°C',
  label = 'Temperature',
  size = 160,
  strokeWidth = 12,
  alertThreshold,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedValue = Math.min(max, Math.max(min, value));
  const percent = (clampedValue - min) / (max - min);

  const isAlert = alertThreshold !== undefined && value > alertThreshold;
  const arcColor = isAlert ? Colors.alert : Colors.primary;
  const glowColor = isAlert ? '#EF535055' : '#4CAF5055';

  const cx = size / 2;
  const cy = size / 2;

  // Tick marks
  const ticks = useMemo(() => {
    const arr = [];
    const numTicks = 10;
    for (let i = 0; i <= numTicks; i++) {
      const angle = -220 + (i / numTicks) * 260; // sweep 260 degrees
      const rad = (angle * Math.PI) / 180;
      const innerR = radius - (i % 5 === 0 ? 10 : 5);
      const x1 = cx + radius * Math.cos(rad);
      const y1 = cy + radius * Math.sin(rad);
      const x2 = cx + innerR * Math.cos(rad);
      const y2 = cy + innerR * Math.sin(rad);
      arr.push({ x1, y1, x2, y2, major: i % 5 === 0 });
    }
    return arr;
  }, [cx, cy, radius]);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}>
          <defs>
            <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={arcColor} stopOpacity="0.6" />
              <stop offset="100%" stopColor={arcColor} />
            </linearGradient>
          </defs>

          {/* Background track */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={Colors.border}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * 0.28}
            strokeLinecap="round"
            transform={`rotate(126, ${cx}, ${cy})`}
          />

          {/* Value arc */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke="url(#arcGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (0.28 + (1 - percent) * 0.72)}
            strokeLinecap="round"
            transform={`rotate(126, ${cx}, ${cy})`}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />

          {/* Tick marks */}
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
              stroke={Colors.border}
              strokeWidth={t.major ? 1.5 : 1}
            />
          ))}

          {/* Center value text */}
          <text
            x={cx} y={cy - 6}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={size * 0.22}
            fontWeight="700"
            fontFamily="Inter, sans-serif"
            fill={isAlert ? Colors.alert : Colors.text}
            style={{ transition: 'fill 0.3s ease' }}
          >
            {value.toFixed(1)}
          </text>
          <text
            x={cx} y={cy + size * 0.14}
            textAnchor="middle"
            fontSize={size * 0.11}
            fontFamily="Inter, sans-serif"
            fill={Colors.subtext}
          >
            {unit}
          </text>

          {/* Min/Max labels */}
          <text x={strokeWidth + 4} y={size - 4} fontSize={9} fill={Colors.subtext} fontFamily="Inter, sans-serif">{min}</text>
          <text x={size - strokeWidth - 4} y={size - 4} fontSize={9} fill={Colors.subtext} fontFamily="Inter, sans-serif" textAnchor="end">{max}</text>
        </svg>
      </div>
      <span className="text-xs font-medium tracking-widest uppercase" style={{ color: Colors.subtext }}>
        {label}
      </span>
    </div>
  );
};
