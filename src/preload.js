const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  setIgnoreMouse: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  onTogglePanel: (cb) => ipcRenderer.on('toggle-panel', cb),
  openExternal: (url) => ipcRenderer.send('open-external', url),
  platform: process.platform
});
