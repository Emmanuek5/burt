/**
 * Preload script for Burt Browser
 * This script runs in the renderer process but has access to Node.js APIs
 */

import { contextBridge, ipcRenderer } from "electron";

// Expose safe APIs to the renderer process
contextBridge.exposeInMainWorld("electronAPI", {
  // Navigation
  navigateTo: (url: string) => {
    // Preload-side logging so we see IPC flow from renderer → main
    console.debug("[preload] navigate-to →", url);
    const start = Date.now();
    return ipcRenderer.invoke("navigate-to", url).then((res: any) => {
      const took = Date.now() - start;
      const len = res?.content ? String(res.content).length : 0;
      console.debug("[preload] navigate-to ←", {
        ok: res?.success,
        len,
        took,
        error: res?.error,
      });
      return res;
    });
  },
  navigateBack: () => ipcRenderer.invoke("navigate-back"),
  navigateForward: () => ipcRenderer.invoke("navigate-forward"),
  refreshPage: () => ipcRenderer.invoke("refresh-page"),

  // Developer tools
  toggleDevTools: () => ipcRenderer.invoke("toggle-dev-tools"),

  // Window management
  newWindow: () => ipcRenderer.invoke("new-window"),
  closeWindow: () => ipcRenderer.invoke("close-window"),

  // Event listeners for menu actions
  onNavigateTo: (callback: (url: string) => void) => {
    ipcRenderer.on("navigate-to", (event, url) => callback(url));
  },
  onNavigateBack: (callback: () => void) => {
    ipcRenderer.on("navigate-back", callback);
  },
  onNavigateForward: (callback: () => void) => {
    ipcRenderer.on("navigate-forward", callback);
  },
  onNavigateHome: (callback: () => void) => {
    ipcRenderer.on("navigate-home", callback);
  },
  onReloadPage: (callback: () => void) => {
    ipcRenderer.on("reload-page", callback);
  },
  onForceReload: (callback: () => void) => {
    ipcRenderer.on("force-reload", callback);
  },
  onNewTab: (callback: () => void) => {
    ipcRenderer.on("new-tab", callback);
  },
  onCloseTab: (callback: () => void) => {
    ipcRenderer.on("close-tab", callback);
  },
  onBookmarkPage: (callback: () => void) => {
    ipcRenderer.on("bookmark-page", callback);
  },
  onShowBookmarks: (callback: () => void) => {
    ipcRenderer.on("show-bookmarks", callback);
  },
  onShowAbout: (callback: () => void) => {
    ipcRenderer.on("show-about", callback);
  },

  // Remove listeners
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  },
});

// Type definitions for the exposed API
declare global {
  interface Window {
    electronAPI: {
      navigateTo: (url: string) => Promise<{
        success: boolean;
        error?: string;
        content?: string;
        meta?: {
          url: string;
          method: string;
          status?: number;
          statusText?: string;
          startedAt: number;
          endedAt: number;
          durationMs: number;
        };
      }>;
      navigateBack: () => Promise<{ success: boolean }>;
      navigateForward: () => Promise<{ success: boolean }>;
      refreshPage: () => Promise<{ success: boolean }>;
      toggleDevTools: () => Promise<{ success: boolean }>;
      newWindow: () => Promise<{ success: boolean }>;
      closeWindow: () => Promise<{ success: boolean }>;

      onNavigateTo: (callback: (url: string) => void) => void;
      onNavigateBack: (callback: () => void) => void;
      onNavigateForward: (callback: () => void) => void;
      onNavigateHome: (callback: () => void) => void;
      onReloadPage: (callback: () => void) => void;
      onForceReload: (callback: () => void) => void;
      onNewTab: (callback: () => void) => void;
      onCloseTab: (callback: () => void) => void;
      onBookmarkPage: (callback: () => void) => void;
      onShowBookmarks: (callback: () => void) => void;
      onShowAbout: (callback: () => void) => void;

      removeAllListeners: (channel: string) => void;
    };
  }
}
