import React, { useEffect, useState } from 'react';
import { Colors } from '../theme/colors';

interface AlertBannerProps {
  tempAlert: boolean;
  moistureAlert: boolean;
  temp?: number;
  moisture?: number;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tempAlert,
  moistureAlert,
  temp,
  moisture,
}) => {
  const [visible, setVisible] = useState(false);
  const isActive = tempAlert || moistureAlert;

  useEffect(() => {
    if (isActive) {
      setVisible(true);
    } else {
      const timeout = setTimeout(() => setVisible(false), 400);
      return () => clearTimeout(timeout);
    }
  }, [isActive]);

  if (!visible) return null;

  const messages: string[] = [];
  if (tempAlert && temp !== undefined) messages.push(`🌡️ High Temperature: ${temp.toFixed(1)}°C (> 35°C)`);
  if (moistureAlert && moisture !== undefined) messages.push(`💧 Low Moisture: ${moisture.toFixed(1)}% (< 30%)`);

  return (
    <div
      className="rounded-xl px-4 py-3 flex items-start gap-3 mb-4"
      style={{
        backgroundColor: `${Colors.alert}18`,
        border: `1px solid ${Colors.alert}66`,
        opacity: isActive ? 1 : 0,
        transform: isActive ? 'translateY(0)' : 'translateY(-8px)',
        transition: 'opacity 0.35s ease, transform 0.35s ease',
      }}
    >
      {/* Pulsing alert icon */}
      <div className="flex-shrink-0 mt-0.5">
        <span
          className="inline-block text-lg"
          style={{
            animation: 'pulse-alert 1.2s ease-in-out infinite',
          }}
        >
          ⚠️
        </span>
      </div>

      <div className="flex-1">
        <p className="text-sm font-bold mb-1" style={{ color: Colors.alert }}>
          Greenhouse Alert
        </p>
        {messages.map((msg, i) => (
          <p key={i} className="text-xs" style={{ color: Colors.subtext }}>
            {msg}
          </p>
        ))}
      </div>

      <div
        className="flex-shrink-0 text-xs font-bold px-2 py-1 rounded-full"
        style={{ backgroundColor: Colors.alert, color: '#fff' }}
      >
        ACTION NEEDED
      </div>
    </div>
  );
};
