const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("stillHost", {
  quiet: process.argv.includes("--still-login"),
  postMessage: (args) => ipcRenderer.send("panel", args),
  status: (data) => ipcRenderer.send("status", data),
});
