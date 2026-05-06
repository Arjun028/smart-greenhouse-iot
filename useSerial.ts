import { useState, useEffect, useCallback, useRef } from 'react';
import type { PortInfo } from '../types';

export interface UseSerialReturn {
  ports: PortInfo[];
  isConnected: boolean;
  lastRawData: string | null;
  error: string | null;
  listPorts: () => Promise<void>;
  connect: (port: string, baudRate: number) => Promise<void>;
  disconnect: () => Promise<void>;
  sendCommand: (cmd: string) => Promise<void>;
}

export function useSerial(onData: (raw: string) => void): UseSerialReturn {
  const [ports, setPorts] = useState<PortInfo[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastRawData, setLastRawData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const onDataRef = useRef(onData);
  onDataRef.current = onData;

  useEffect(() => {
    const api = (window as any).electronAPI;
    if (!api) return;

    const cleanupData = api.onData((raw: string) => {
      setLastRawData(raw);
      onDataRef.current(raw);
    });

    const cleanupError = api.onError((msg: string) => {
      setError(msg);
    });

    const cleanupDisconnect = api.onDisconnect(() => {
      setIsConnected(false);
      setError('Serial port disconnected unexpectedly.');
    });

    return () => {
      cleanupData?.();
      cleanupError?.();
      cleanupDisconnect?.();
    };
  }, []);

  const listPorts = useCallback(async () => {
    try {
      const api = (window as any).electronAPI;
      const result = await api.listPorts();
      setPorts(result);
      setError(null);
    } catch (e: any) {
      setError(e.message ?? 'Failed to list ports');
    }
  }, []);

  const connect = useCallback(async (port: string, baudRate: number) => {
    try {
      const api = (window as any).electronAPI;
      await api.connect({ port, baudRate });
      setIsConnected(true);
      setError(null);
    } catch (e: any) {
      setIsConnected(false);
      setError(e.message ?? 'Connection failed');
      throw e;
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      const api = (window as any).electronAPI;
      await api.disconnect();
    } catch {
      // ignore disconnect errors
    } finally {
      setIsConnected(false);
    }
  }, []);

  const sendCommand = useCallback(async (cmd: string) => {
    try {
      const api = (window as any).electronAPI;
      await api.send(cmd);
    } catch (e: any) {
      setError(e.message ?? 'Send failed');
    }
  }, []);

  return { ports, isConnected, lastRawData, error, listPorts, connect, disconnect, sendCommand };
}
