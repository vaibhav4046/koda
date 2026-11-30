// Optional desktop shell. Install Electron on demand (`npm i -D electron`), then `npm run desktop`.
// Without Electron the PWA at the same URL is the supported path.
const { app, BrowserWindow, shell } = require("electron");

const URL = process.env.KODA_URL || "http://localhost:3000";

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    title: "KODA",
    backgroundColor: "#05070d",
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  win.loadURL(URL);
  // External links open in the user's browser, never in the app window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http://localhost:3000") || url.startsWith(URL)) return { action: "allow" };
    void shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
