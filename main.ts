import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { SerialManager } from './serialManager';

const isDev = !app.isPackaged;
const serialManager = new SerialManager();

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: '#1A1A1A',
    titleBarStyle: 'hiddenInset',
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Smart Greenhouse',
    icon: path.join(__dirname, '../assets/icon.png'),
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Relay serial data to renderer
  serialManager.on('data', (raw: string) => {
    if (!win.isDestroyed()) win.webContents.send('serial:onData', raw);
  });
  serialManager.on('error', (msg: string) => {
    if (!win.isDestroyed()) win.webContents.send('serial:onError', msg);
  });
  serialManager.on('disconnect', () => {
    if (!win.isDestroyed()) win.webContents.send('serial:onDisconnect');
  });

  win.on('closed', () => {
    serialManager.close();
  });
}

// IPC handlers
ipcMain.handle('serial:listPorts', async () => {
  return await SerialManager.listPorts();
});

ipcMain.handle('serial:connect', async (_event, { port, baudRate }: { port: string; baudRate: number }) => {
  await serialManager.open(port, baudRate);
});

ipcMain.handle('serial:disconnect', async () => {
  await serialManager.close();
});

ipcMain.handle('serial:send', async (_event, data: string) => {
  await serialManager.write(data);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  serialManager.close();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
