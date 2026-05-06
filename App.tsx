import { useState, useCallback } from 'react';
import type { AppScreen, ConnectionStatus } from './types';
import { ConnectionScreen } from './screens/ConnectionScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { useSerial } from './hooks/useSerial';
import { useSensorData } from './hooks/useSensorData';

function App() {
  const [screen, setScreen] = useState<AppScreen>('connection');
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [connectedPort, setConnectedPort] = useState<string | undefined>();

  const {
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
  } = useSensorData();

  const { ports, error, listPorts, connect, disconnect, sendCommand } = useSerial(handleRawData);

  const handleConnect = useCallback(async (port: string, baudRate: number) => {
    setStatus('connecting');
    await connect(port, baudRate); // throws on failure
    setConnectedPort(port);
    setStatus('connected');
    setScreen('dashboard');
  }, [connect]);

  const handleSimulate = useCallback(() => {
    setStatus('simulating');
    setConnectedPort(undefined);
    startSimulation();
    setScreen('dashboard');
  }, [startSimulation]);

  const handleDisconnect = useCallback(async () => {
    if (isSimulating) {
      stopSimulation();
    } else {
      await disconnect();
    }
    setStatus('disconnected');
    setConnectedPort(undefined);
    setScreen('connection');
  }, [isSimulating, stopSimulation, disconnect]);

  const handleFanToggle = useCallback(() => {
    fanToggle(sendCommand);
  }, [fanToggle, sendCommand]);

  const handlePumpToggle = useCallback(() => {
    pumpToggle(sendCommand);
  }, [pumpToggle, sendCommand]);

  if (screen === 'connection') {
    return (
      <ConnectionScreen
        ports={ports}
        status={status}
        error={error}
        onListPorts={listPorts}
        onConnect={handleConnect}
        onSimulate={handleSimulate}
      />
    );
  }

  return (
    <DashboardScreen
      currentData={currentData}
      readingLog={readingLog}
      rawLines={rawLines}
      status={status}
      connectedPort={connectedPort}
      onFanToggle={handleFanToggle}
      onPumpToggle={handlePumpToggle}
      onDisconnect={handleDisconnect}
      onClearLog={clearLog}
      onClearRawLog={clearRawLog}
    />
  );
}

export default App;
