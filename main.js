const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

const dataFile = () => path.join(app.getPath('userData'), 'trofeer.json');

function readData() {
  try {
    const raw = fs.readFileSync(dataFile(), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeData(list) {
  const file = dataFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), 'utf8');
  // Behold en sikkerhetskopi av forrige versjon
  if (fs.existsSync(file)) fs.copyFileSync(file, file + '.bak');
  fs.renameSync(tmp, file);
  return true;
}

/* ---------- Automatisk oppdatering fra GitHub Releases ---------- */
let win = null;
autoUpdater.autoDownload = false;          // spør brukeren før nedlasting
autoUpdater.autoInstallOnAppQuit = true;   // nedlastet oppdatering installeres når appen lukkes

const sendUpdate = (state, extra = {}) => {
  if (win && !win.isDestroyed()) win.webContents.send('update:status', { state, ...extra });
};
autoUpdater.on('checking-for-update', () => sendUpdate('checking'));
autoUpdater.on('update-available', (info) => sendUpdate('available', { version: info.version }));
autoUpdater.on('update-not-available', () => sendUpdate('latest'));
autoUpdater.on('download-progress', (p) => sendUpdate('downloading', { percent: p.percent }));
autoUpdater.on('update-downloaded', (info) => sendUpdate('ready', { version: info.version }));
autoUpdater.on('error', (err) => sendUpdate('error', { message: err ? err.message : 'Ukjent feil' }));

async function checkForUpdates() {
  if (!app.isPackaged) { sendUpdate('dev'); return false; }
  try { await autoUpdater.checkForUpdates(); return true; }
  catch (err) { sendUpdate('error', { message: err.message }); return false; }
}

ipcMain.handle('update:check', () => checkForUpdates());
ipcMain.handle('update:download', async () => {
  try { await autoUpdater.downloadUpdate(); return true; }
  catch (err) { sendUpdate('error', { message: err.message }); return false; }
});
ipcMain.handle('update:install', () => autoUpdater.quitAndInstall(false, true));
ipcMain.handle('app:version', () => app.getVersion());

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 640,
    backgroundColor: '#14170f',
    title: 'Trofeloggen – theHunter: Call of the Wild',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile('index.html');
  // Se etter oppdatering i bakgrunnen litt etter oppstart
  win.webContents.once('did-finish-load', () => setTimeout(checkForUpdates, 3000));
}

ipcMain.handle('data:load', () => readData());
ipcMain.handle('data:save', (_e, list) => writeData(list));
ipcMain.handle('data:location', () => dataFile());
ipcMain.handle('data:open-folder', () => shell.showItemInFolder(dataFile()));

ipcMain.handle('data:export', async (_e, { content, defaultName, filters }) => {
  const { canceled, filePath } = await dialog.showSaveDialog({
    defaultPath: defaultName,
    filters,
  });
  if (canceled || !filePath) return false;
  fs.writeFileSync(filePath, content, 'utf8');
  return filePath;
});

ipcMain.handle('data:import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Trofeloggen-backup', extensions: ['json'] }],
  });
  if (canceled || !filePaths.length) return null;
  return fs.readFileSync(filePaths[0], 'utf8');
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
