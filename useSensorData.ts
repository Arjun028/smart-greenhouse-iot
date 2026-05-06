import { useState, useCallback, useRef, useEffect } from 'react';
import type { SensorData, SensorReading } from '../types';
import { parseSensorData, generateSimulatedData } from '../utils/parser';
import { saveReadings, loadReadings } from '../utils/storage';

const MAX_LOG = 10;
const MAX_RAW_LOG = 100;
let readingIdCounter = Date.now();

export interface RawLine {
  id: number;
  timestamp: string;
  text: string;
  parsed: boolean; // true if it was successfully parsed as sensor JSON
}

export interface UseSensorDataReturn {
  currentData: SensorData | null;
  readingLog: SensorReading[];
  rawLines: RawLine[];
  isSimulating: boolean;
  startSimulation: () => void;
  stopSimulation: () => void;
  handleRawData: (raw: string) => void;
  fanToggle: (sendCmd: (c: string) => void) => void;
  pumpToggle: (sendCmd: (c: string) => void) => void;
  clearLog: () => void;
  clearRawLog: () => void;
}

export function useSensorData(): UseSensorDataReturn {
  const [currentData, setCurrentData] = useState<SensorData | null>(null);
  const [readingLog, setReadingLog] = useState<SensorReading[]>(loadReadings);
  const [rawLines, setRawLines] = useState<RawLine[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentDataRef = useRef<SensorData | null>(null);
  currentDataRef.current = currentData;
  let rawIdCounter = useRef(Date.now());

  const addReading = useCallback((data: SensorData) => {
    const reading: SensorReading = {
      ...data,
      id: ++readingIdCounter,
      timestamp: new Date().toLocaleTimeString(),
    };
    setReadingLog(prev => {
      const next = [...prev, reading].slice(-MAX_LOG);
      saveReadings(next);
      return next;
    });
    setCurrentData(data);
  }, []);

  const handleRawData = useCallback((raw: string) => {
    // ── Always log raw line to browser console (renderer side) ──
    console.log(`[Renderer ← IPC] Raw: "${raw}"`);

    // ── Attempt to parse as sensor data ──
    const parsed = parseSensorData(raw);
    const didParse = parsed !== null;

    if (didParse) {
      console.log('[Renderer] Parsed sensor data:', parsed);
      addReading(parsed);
    } else {
      console.log('[Renderer] Not sensor JSON — displaying as raw text');
    }

    // ── Always add to raw log regardless of parse success ──
    setRawLines(prev => {
      const line: RawLine = {
        id: ++rawIdCounter.current,
        timestamp: new Date().toLocaleTimeString(),
        text: raw,
        parsed: didParse,
      };
      return [...prev, line].slice(-MAX_RAW_LOG);
    });
  }, [addReading]);

  const startSimulation = useCallback(() => {
    setIsSimulating(true);
    const firstData = generateSimulatedData(currentDataRef.current ?? undefined);
    addReading(firstData);

    simIntervalRef.current = setInterval(() => {
      const next = generateSimulatedData(currentDataRef.current ?? undefined);
      addReading(next);
    }, 2000);
  }, [addReading]);

  const stopSimulation = useCallback(() => {
    setIsSimulating(false);
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
  }, []);

  const fanToggle = useCallback((sendCmd: (c: string) => void) => {
    setCurrentData(prev => {
      if (!prev) return prev;
      const next = { ...prev, fan: (prev.fan === 1 ? 0 : 1) as 0 | 1 };
      sendCmd(next.fan === 1 ? 'FAN_ON\n' : 'FAN_OFF\n');
      return next;
    });
  }, []);

  const pumpToggle = useCallback((sendCmd: (c: string) => void) => {
    setCurrentData(prev => {
      if (!prev) return prev;
      const next = { ...prev, pump: (prev.pump === 1 ? 0 : 1) as 0 | 1 };
      sendCmd(next.pump === 1 ? 'PUMP_ON\n' : 'PUMP_OFF\n');
      return next;
    });
  }, []);

  const clearLog = useCallback(() => {
    setReadingLog([]);
    saveReadings([]);
  }, []);

  const clearRawLog = useCallback(() => {
    setRawLines([]);
  }, []);

  // Cleanup simulation on unmount
  useEffect(() => () => {
    if (simIntervalRef.current) clearInterval(simIntervalRef.current);
  }, []);

  return {
    currentData,
    readingLog,
    rawLines,
    isSimulating,
    startSimulation,
    stopSimulation,
    handleRawData,
    fanToggle,
    pumpToggle,
    clearLog,
    clearRawLog,
  };
}
