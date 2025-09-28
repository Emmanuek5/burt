export interface ElectronAPI {
  navigateTo: (url: string) => Promise<{ success: boolean; error?: string }>;
  navigateBack: () => void;
  navigateForward: () => void;
  onNavigateBack: (callback: () => void) => void;
  onNavigateForward: (callback: () => void) => void;
  onReloadPage: (callback: () => void) => void;
  onNewTab: (callback: () => void) => void;
  onCloseTab: (callback: () => void) => void;
  onNavigateHome: (callback: () => void) => void;
  removeAllListeners: (channel: string) => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
