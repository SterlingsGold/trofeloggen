const { contextBridge, ipcRenderer } = require('electron');

// NB: Disse navnene (store, updater) blir globale i siden.
// Ikke deklarer variabler med samme navn i index.html.
contextBridge.exposeInMainWorld('store', {
  load: () => ipcRenderer.invoke('data:load'),
  save: (list) => ipcRenderer.invoke('data:save', list),
  location: () => ipcRenderer.invoke('data:location'),
  openFolder: () => ipcRenderer.invoke('data:open-folder'),
  exportFile: (opts) => ipcRenderer.invoke('data:export', opts),
  importFile: () => ipcRenderer.invoke('data:import'),
});

contextBridge.exposeInMainWorld('updater', {
  version: () => ipcRenderer.invoke('app:version'),
  check: () => ipcRenderer.invoke('update:check'),
  download: () => ipcRenderer.invoke('update:download'),
  install: () => ipcRenderer.invoke('update:install'),
  onStatus: (cb) => ipcRenderer.on('update:status', (_e, s) => cb(s)),
});
