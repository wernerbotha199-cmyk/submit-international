const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('submitSetup', {
  openOpenRouterKeys: () => ipcRenderer.invoke('setup:open-openrouter-keys'),
  openExternal: (url) => ipcRenderer.invoke('setup:open-external', url),
  launchApp: () => ipcRenderer.invoke('setup:launch-app'),
  provisionDatabase: () => ipcRenderer.invoke('setup:provision-database'),
  onProvisionProgress: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('setup:provision-progress', listener);
    return () => ipcRenderer.removeListener('setup:provision-progress', listener);
  },
});
