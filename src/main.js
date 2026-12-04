const { app, BrowserWindow, screen, ipcMain, Tray, Menu, shell, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
let isQuitting = false;

// 读取 Windows 原生任务栏的位置与尺寸（对齐真实任务栏，而不是凭空画一条）
function getTaskbarInsets() {
  const display = screen.getPrimaryDisplay();
  const work = display.workArea;
  const size = display.size;
  const insets = { top: 0, left: 0, right: 0, bottom: 0, edge: 'bottom', height: 0, width: 0 };
  if (work.y > 0) insets.top = work.y;
  if (work.x > 0) insets.left = work.x;
  if (size.width - work.x - work.width > 0) insets.right = size.width - work.x - work.width;
  if (size.height - work.y - work.height > 0) insets.bottom = size.height - work.y - work.height;
  if (insets.bottom > 0) { insets.edge = 'bottom'; insets.height = insets.bottom; }
  else if (insets.top > 0) { insets.edge = 'top'; insets.height = insets.top; }
  else if (insets.left > 0) { insets.edge = 'left'; insets.width = insets.left; }
  else if (insets.right > 0) { insets.edge = 'right'; insets.width = insets.right; }
  return insets;
}

// 单实例锁：避免重复启动多个飘雪窗口
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function createWindow() {
  const primary = screen.getPrimaryDisplay();
  const { width, height } = primary.workAreaSize;

  mainWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    focusable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  // 置顶层级：screen-saver 保证飘雪盖在普通窗口上方
  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWindow.setIgnoreMouseEvents(true, { forward: true });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function buildTray() {
  const iconPath = path.join(__dirname, '..', 'assets', 'images', 'tray-icon.png');
  let icon = nativeImage.createFromPath(iconPath);
  if (!icon || icon.isEmpty()) icon = nativeImage.createEmpty();
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon.resize({ width: 18, height: 18 }));
  const menu = Menu.buildFromTemplate([
    { label: '打开控制面板', click: () => mainWindow && mainWindow.webContents.send('toggle-panel') },
    { type: 'separator' },
    {
      label: '退出 SnowTale Desktop',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setToolTip('SnowTale Desktop');
  tray.setContextMenu(menu);
}

app.whenReady().then(() => {
  createWindow();
  buildTray();

  ipcMain.on('set-ignore-mouse', (_e, ignore) => {
    if (mainWindow) mainWindow.setIgnoreMouseEvents(ignore, { forward: true });
  });

  ipcMain.on('open-external', (_e, url) => shell.openExternal(url));

  // 把原生任务栏几何信息推给渲染层
  ipcMain.handle('get-taskbar', () => getTaskbarInsets());

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => { isQuitting = true; });
