const { contextBridge, ipcRenderer } = require("electron");
if (process.isMainFrame)
  contextBridge.exposeInMainWorld("jotDesktop", {
    status: () => ipcRenderer.invoke("jot:update", "status"),
    check: () => ipcRenderer.invoke("jot:update", "check"),
    install: () => ipcRenderer.invoke("jot:update", "install"),
    subscribe(fn) {
      const listener = (_event, state) => fn(state);
      ipcRenderer.on("jot:status", listener);
      return () => ipcRenderer.removeListener("jot:status", listener);
    },
  });
