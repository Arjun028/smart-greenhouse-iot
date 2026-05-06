import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  listPorts: () => ipcRenderer.invoke('serial:listPorts'),

  connect: (opts: { port: string; baudRate: number }) =>
    ipcRenderer.invoke('serial:connect', opts),

  disconnect: () => ipcRenderer.invoke('serial:disconnect'),

  send: (data: string) => ipcRenderer.invoke('serial:send', data),

  onData: (callback: (raw: string) => void) => {
    const handler = (_: Electron.IpcRendererEvent, raw: string) => callback(raw);
    ipcRenderer.on('serial:onData', handler);
    return () => ipcRenderer.removeListener('serial:onData', handler);
  },

  onError: (callback: (msg: string) => void) => {
    const handler = (_: Electron.IpcRendererEvent, msg: string) => callback(msg);
    ipcRenderer.on('serial:onError', handler);
    return () => ipcRenderer.removeListener('serial:onError', handler);
  },

  onDisconnect: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on('serial:onDisconnect', handler);
    return () => ipcRenderer.removeListener('serial:onDisconnect', handler);
  },
});
