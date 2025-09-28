import { BrowserWindow, Menu, shell } from "electron";
import * as path from "path";

export class WindowManager {
  private windows = new Set<BrowserWindow>();

  async createMainWindow(initialUrl?: string): Promise<BrowserWindow> {
    const window = new BrowserWindow({
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, "../preload/preload.js"),
        webSecurity: true,
        allowRunningInsecureContent: false,
      },
      titleBarStyle: "hiddenInset", // Modern title bar
      show: false, // Don't show until ready
      icon: path.join(__dirname, "../../assets/icon.png"),
    });

    // Load the renderer
    const isDev = process.argv.includes("--dev");
    if (isDev) {
      // Prefer Vite port 5176 in dev; try a few alternates
      const ports = [5176, 5175, 5177, 3000];
      let loaded = false;

      for (const port of ports) {
        try {
          await window.loadURL(`http://localhost:${port}`);
          loaded = true;
          window.webContents.openDevTools();
          break;
        } catch (error) {
          console.log(`Port ${port} not available, trying next...`);
        }
      }

      if (!loaded) {
        console.error("Could not connect to development server");
        window.loadFile(path.join(__dirname, "../renderer/index.html"));
      }
    } else {
      window.loadFile(path.join(__dirname, "../renderer/index.html"));
    }

    // Show window when ready
    window.once("ready-to-show", () => {
      window.show();

      // Navigate to initial URL if provided
      if (initialUrl) {
        window.webContents.send("navigate-to", initialUrl);
      }
    });

    // Handle window closed
    window.on("closed", () => {
      this.windows.delete(window);
    });

    // Handle external links
    window.webContents.setWindowOpenHandler(({ url }) => {
      // Open external links in default browser
      if (url.startsWith("http://") || url.startsWith("https://")) {
        shell.openExternal(url);
        return { action: "deny" };
      }

      // Open burt:// links in new window
      if (url.startsWith("burt://") || url.startsWith("burts://")) {
        this.createMainWindow(url).catch(console.error);
        return { action: "deny" };
      }

      return { action: "deny" };
    });

    // Set up menu
    this.setupMenu(window);

    this.windows.add(window);
    return window;
  }

  private setupMenu(window: BrowserWindow) {
    const template: Electron.MenuItemConstructorOptions[] = [
      {
        label: "File",
        submenu: [
          {
            label: "New Window",
            accelerator: "CmdOrCtrl+N",
            click: async () => {
              await this.createMainWindow();
            },
          },
          {
            label: "New Tab",
            accelerator: "CmdOrCtrl+T",
            click: () => {
              window.webContents.send("new-tab");
            },
          },
          { type: "separator" },
          {
            label: "Close Tab",
            accelerator: "CmdOrCtrl+W",
            click: () => {
              window.webContents.send("close-tab");
            },
          },
          {
            label: "Close Window",
            accelerator: "CmdOrCtrl+Shift+W",
            click: () => {
              window.close();
            },
          },
        ],
      },
      {
        label: "Edit",
        submenu: [
          { role: "undo" },
          { role: "redo" },
          { type: "separator" },
          { role: "cut" },
          { role: "copy" },
          { role: "paste" },
          { role: "selectAll" },
        ],
      },
      {
        label: "View",
        submenu: [
          {
            label: "Reload",
            accelerator: "CmdOrCtrl+R",
            click: () => {
              window.webContents.send("reload-page");
            },
          },
          {
            label: "Force Reload",
            accelerator: "CmdOrCtrl+Shift+R",
            click: () => {
              window.webContents.send("force-reload");
            },
          },
          {
            label: "Toggle Developer Tools",
            accelerator: "F12",
            click: () => {
              window.webContents.toggleDevTools();
            },
          },
          { type: "separator" },
          { role: "resetZoom" },
          { role: "zoomIn" },
          { role: "zoomOut" },
          { type: "separator" },
          { role: "togglefullscreen" },
        ],
      },
      {
        label: "Navigate",
        submenu: [
          {
            label: "Back",
            accelerator: "CmdOrCtrl+Left",
            click: () => {
              window.webContents.send("navigate-back");
            },
          },
          {
            label: "Forward",
            accelerator: "CmdOrCtrl+Right",
            click: () => {
              window.webContents.send("navigate-forward");
            },
          },
          {
            label: "Home",
            accelerator: "CmdOrCtrl+Home",
            click: () => {
              window.webContents.send("navigate-home");
            },
          },
        ],
      },
      {
        label: "Bookmarks",
        submenu: [
          {
            label: "Bookmark This Page",
            accelerator: "CmdOrCtrl+D",
            click: () => {
              window.webContents.send("bookmark-page");
            },
          },
          {
            label: "Show All Bookmarks",
            accelerator: "CmdOrCtrl+Shift+B",
            click: () => {
              window.webContents.send("show-bookmarks");
            },
          },
        ],
      },
      {
        label: "Window",
        submenu: [{ role: "minimize" }, { role: "close" }],
      },
      {
        label: "Help",
        submenu: [
          {
            label: "About Burt Browser",
            click: () => {
              window.webContents.send("show-about");
            },
          },
          {
            label: "Burt Protocol Documentation",
            click: () => {
              shell.openExternal("https://github.com/burt-protocol/protocol");
            },
          },
        ],
      },
    ];

    // macOS specific menu adjustments
    if (process.platform === "darwin") {
      template.unshift({
        label: "Burt Browser",
        submenu: [
          { role: "about" },
          { type: "separator" },
          { role: "services" },
          { type: "separator" },
          { role: "hide" },
          { role: "hideOthers" },
          { role: "unhide" },
          { type: "separator" },
          { role: "quit" },
        ],
      });

      // Window menu
      template[5].submenu = [
        { role: "close" },
        { role: "minimize" },
        { role: "zoom" },
        { type: "separator" },
        { role: "front" },
      ];
    }

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }

  getAllWindows(): BrowserWindow[] {
    return Array.from(this.windows);
  }

  closeAllWindows(): void {
    for (const window of this.windows) {
      window.close();
    }
  }
}
