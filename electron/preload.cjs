const { contextBridge, ipcRenderer } = require('electron');

const subscribe = (channel) => (callback) => {
  const listener = (_event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

contextBridge.exposeInMainWorld('submitSetup', {
  openOpenRouterKeys: () => ipcRenderer.invoke('setup:open-openrouter-keys'),
  openExternal: (url) => ipcRenderer.invoke('setup:open-external', url),
  launchApp: () => ipcRenderer.invoke('setup:launch-app'),
  provisionDatabase: () => ipcRenderer.invoke('setup:provision-database'),
  onProvisionProgress: subscribe('setup:provision-progress'),
});

// Emma-i local model management (setup wizard and Settings → AI Assistant).
contextBridge.exposeInMainWorld('submitAi', {
  models: () => ipcRenderer.invoke('ai:models'),
  install: (id) => ipcRenderer.invoke('ai:install', String(id)),
  cancel: () => ipcRenderer.invoke('ai:cancel'),
  status: () => ipcRenderer.invoke('ai:status'),
  restart: () => ipcRenderer.invoke('ai:restart'),
  onProgress: subscribe('ai:progress'),
  onStatus: subscribe('ai:status'),
});
