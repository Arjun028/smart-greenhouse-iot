import React from 'react';
import { Colors } from '../theme/colors';

interface ControlToggleProps {
  label: string;
  icon: string;
  isOn: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export const ControlToggle: React.FC<ControlToggleProps> = ({
  label,
  icon,
  isOn,
  onToggle,
  disabled = false,
}) => {
  return (
    <div className="flex flex-col items-center gap-3">
      {/* Icon bubble */}
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
        style={{
          backgroundColor: isOn ? `${Colors.active}22` : `${Colors.muted}22`,
          border: `2px solid ${isOn ? Colors.active : Colors.muted}`,
          boxShadow: isOn ? `0 0 16px ${Colors.active}44` : 'none',
          transition: 'all 0.3s ease',
        }}
      >
        {icon}
      </div>

      {/* Label + status */}
      <div className="text-center">
        <p className="text-xs font-medium tracking-widest uppercase" style={{ color: Colors.subtext }}>
          {label}
        </p>
        <p
          className="text-sm font-bold"
          style={{ color: isOn ? Colors.active : Colors.muted, transition: 'color 0.3s' }}
        >
          {isOn ? 'ON' : 'OFF'}
        </p>
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        disabled={disabled}
        className="px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-200"
        style={{
          backgroundColor: isOn ? Colors.active : Colors.muted,
          color: '#fff',
          border: 'none',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
          boxShadow: isOn ? `0 4px 14px ${Colors.active}55` : 'none',
          transform: 'scale(1)',
        }}
        onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.95)')}
        onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        {isOn ? 'Turn OFF' : 'Turn ON'}
      </button>
    </div>
  );
};
