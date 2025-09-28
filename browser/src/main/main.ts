import { app, BrowserWindow, protocol, net, ipcMain } from "electron";
import * as path from "path";
import { BurtProtocolHandler } from "./protocol-handler";
import { WindowManager } from "./window-manager";

class BurtBrowser {
  private windowManager: WindowManager;
  private protocolHandler: BurtProtocolHandler;

  constructor() {
    this.windowManager = new WindowManager();
    this.protocolHandler = new BurtProtocolHandler();
    // Register custom schemes BEFORE app is ready, per Electron requirements
    this.registerSchemes();
    this.setupApp();
  }

  private setupApp() {
    // Handle app ready
    app.whenReady().then(async () => {
      this.registerProtocols();
      this.setupIPC();
      await this.windowManager.createMainWindow();
    });

    // Handle window closed
    app.on("window-all-closed", () => {
      if (process.platform !== "darwin") {
        app.quit();
      }
    });

    // Handle app activate (macOS)
    app.on("activate", async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        await this.windowManager.createMainWindow();
      }
    });

    // Security: Prevent new window creation
    app.on("web-contents-created", (event, contents) => {
      contents.setWindowOpenHandler(({ url }) => {
        // Handle new window requests through our browser
        if (url.startsWith("burt://") || url.startsWith("burts://")) {
          this.windowManager.createMainWindow(url).catch(console.error);
        }
        return { action: "deny" };
      });
    });
  }

  private registerProtocols() {
    // Handle burt:// protocol requests
    protocol.registerStreamProtocol("burt", (request, callback) => {
      this.protocolHandler.handleRequest(request, callback, false);
    });

    // Handle burts:// protocol requests
    protocol.registerStreamProtocol("burts", (request, callback) => {
      this.protocolHandler.handleRequest(request, callback, true);
    });
  }

  private registerSchemes() {
    protocol.registerSchemesAsPrivileged([
      {
        scheme: "burt",
        privileges: {
          standard: true,
          secure: false,
          allowServiceWorkers: true,
          supportFetchAPI: true,
          corsEnabled: true,
        },
      },
      {
        scheme: "burts",
        privileges: {
          standard: true,
          secure: true,
          allowServiceWorkers: true,
          supportFetchAPI: true,
          corsEnabled: true,
        },
      },
    ]);
  }

  private setupIPC() {
    // Handle navigation requests from renderer
    ipcMain.handle("navigate-to", async (event, url: string) => {
      const start = Date.now();
      console.log("[main] navigate-to →", url);
      const res = await this.protocolHandler.fetchContent(url);
      const took = Date.now() - start;
      const len = res?.content ? String(res.content).length : 0;
      console.log("[main] navigate-to ←", {
        ok: res?.success,
        len,
        took,
        error: res?.error,
      });
      return res;
    });

    // Handle back/forward navigation
    ipcMain.handle("navigate-back", async (event) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      if (window) {
        // Implement history navigation
        return { success: true };
      }
    });

    // Handle refresh
    ipcMain.handle("refresh-page", async (event) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      if (window) {
        // Implement page refresh
        return { success: true };
      }
    });

    // Handle developer tools
    ipcMain.handle("toggle-dev-tools", async (event) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      if (window) {
        window.webContents.toggleDevTools();
        return { success: true };
      }
    });
  }
}

// Create browser instance
new BurtBrowser();
