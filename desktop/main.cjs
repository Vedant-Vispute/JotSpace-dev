const {
  app,
  BrowserWindow,
  ipcMain,
  shell,
  dialog,
  session,
  Menu,
} = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { randomUUID } = require("node:crypto");
const { autoUpdater } = require("electron-updater");
const { makeUpdates } = require("./updates.cjs");
app.setName("JotSpace");
app.setAppUserModelId("dev.jotspace.app");
let win, server;
const port = 43817;
const origin = "http://127.0.0.1:" + port;
const token = randomUUID();
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });
  app.on("window-all-closed", () => app.quit());
  app.on("before-quit", () => server?.close());
  app
    .whenReady()
    .then(start)
    .catch((err) => {
      dialog.showErrorBox(
        "JotSpace couldn’t start",
        err.code === "EADDRINUSE"
          ? "The local JotSpace port is busy. Close any other copy and try again."
          : String(err.message),
      );
      app.quit();
    });
}
async function start() {
  const root = app.getAppPath();
  const dir = path.join(app.getPath("userData"), "data");
  fs.mkdirSync(dir, { recursive: true });
  process.env.TEST_DIR = dir;
  process.env.JOT_APP_ROOT = root;
  process.env.PORT = String(port);
  process.env.JOT_DESKTOP_TOKEN = token;
  server = require("./backend.cjs").server;
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  Menu.setApplicationMenu(null);
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((_web, _permission, cb) => cb(false));
  ses.setPermissionCheckHandler(() => false);
  ses.webRequest.onBeforeSendHeaders({ urls: [origin + "/*"] }, (d, cb) => {
    d.requestHeaders["X-JotSpace"] = token;
    cb({ requestHeaders: d.requestHeaders });
  });
  win = new BrowserWindow({
    width: 1480,
    height: 940,
    minWidth: 780,
    minHeight: 580,
    show: false,
    title: "JotSpace",
    backgroundColor: "#f4f6fc",
    icon: path.join(root, "desktop/icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: false,
    },
  });
  const wc = win.webContents;
  wc.setWindowOpenHandler(({ url }) => {
    try {
      if (new URL(url).protocol === "https:")
        void shell.openExternal(url).catch(() => {});
    } catch {}
    return { action: "deny" };
  });
  wc.on("will-navigate", (event, url) => {
    if (new URL(url).origin !== origin) event.preventDefault();
  });
  const updates = makeUpdates(
    autoUpdater,
    app.getVersion(),
    (state) => {
      if (!wc.isDestroyed()) wc.send("jot:status", state);
    },
    app.isPackaged,
  );
  ipcMain.handle("jot:update", (event, op) => {
    if (
      event.sender !== wc ||
      event.senderFrame !== wc.mainFrame ||
      new URL(event.senderFrame.url).origin !== origin
    )
      throw Error("Unsupported frame");
    return updates(op);
  });
  win.once("ready-to-show", () => {
    win.maximize();
    win.show();
  });
  await win.loadURL(origin + "/");
}
