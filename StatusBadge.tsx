import React from 'react';
import { Colors } from '../theme/colors';
import type { ConnectionStatus } from '../types';

interface StatusBadgeProps {
  status: ConnectionStatus;
  port?: string;
}

const STATUS_CONFIG: Record<ConnectionStatus, { label: string; color: string; dot: string }> = {
  disconnected: { label: 'Disconnected', color: Colors.muted, dot: Colors.muted },
  connecting:   { label: 'Connecting…',  color: '#FFA726',  dot: '#FFA726' },
  connected:    { label: 'Connected',    color: Colors.active, dot: Colors.active },
  simulating:   { label: 'Simulating',   color: '#26C6DA',  dot: '#26C6DA' },
  error:        { label: 'Error',        color: Colors.alert, dot: Colors.alert },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, port }) => {
  const cfg = STATUS_CONFIG[status];
  const isPulsing = status === 'connected' || status === 'simulating' || status === 'connecting';

  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
      style={{
        backgroundColor: `${cfg.color}18`,
        border: `1px solid ${cfg.color}44`,
        color: cfg.color,
      }}
    >
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{
          backgroundColor: cfg.dot,
          animation: isPulsing ? 'pulse-dot 1.5s ease-in-out infinite' : 'none',
          boxShadow: isPulsing ? `0 0 6px ${cfg.dot}` : 'none',
        }}
      />
      {cfg.label}
      {port && status === 'connected' && (
        <span className="opacity-60 font-normal">• {port}</span>
      )}
    </div>
  );
};
