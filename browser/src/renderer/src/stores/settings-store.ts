import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface BurtServerConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  protocol: "burt" | "burts";
  isDefault: boolean;
  autoConnect: boolean;
  timeout: number;
  heartbeat: boolean;
  reconnect: boolean;
}

export interface AppearanceSettings {
  theme: "light" | "dark" | "system";
  accentColor: string;
  fontSize: "small" | "medium" | "large";
  compactMode: boolean;
  showFavicons: boolean;
  animations: boolean;
}

export interface PrivacySettings {
  saveHistory: boolean;
  saveCookies: boolean;
  autoBookmark: boolean;
  trackingProtection: boolean;
  blockAds: boolean;
  allowJavaScript: boolean;
  allowWebGL: boolean;
  allowNotifications: boolean;
}

export interface NetworkSettings {
  connectionTimeout: number;
  requestTimeout: number;
  maxConcurrentConnections: number;
  enablePipelining: boolean;
  cacheSize: number; // in MB
  cacheTTL: number; // in minutes
  proxyEnabled: boolean;
  proxyHost?: string;
  proxyPort?: number;
}

export interface DeveloperSettings {
  enableDevTools: boolean;
  showNetworkPanel: boolean;
  logLevel: "debug" | "info" | "warn" | "error";
  enableVerboseLogging: boolean;
  showProtocolMessages: boolean;
  enablePerformanceMetrics: boolean;
}

export interface Settings {
  appearance: AppearanceSettings;
  privacy: PrivacySettings;
  network: NetworkSettings;
  developer: DeveloperSettings;
  servers: BurtServerConfig[];
  homepage: string;
  defaultProtocol: "burt" | "burts";
  searchEngine: string;
  downloadPath: string;
}

const defaultSettings: Settings = {
  appearance: {
    theme: "system",
    accentColor: "#3b82f6",
    fontSize: "medium",
    compactMode: false,
    showFavicons: true,
    animations: true,
  },
  privacy: {
    saveHistory: true,
    saveCookies: true,
    autoBookmark: false,
    trackingProtection: true,
    blockAds: false,
    allowJavaScript: true,
    allowWebGL: true,
    allowNotifications: true,
  },
  network: {
    connectionTimeout: 10000,
    requestTimeout: 30000,
    maxConcurrentConnections: 6,
    enablePipelining: true,
    cacheSize: 100,
    cacheTTL: 60,
    proxyEnabled: false,
  },
  developer: {
    enableDevTools: true,
    showNetworkPanel: true,
    logLevel: "info",
    enableVerboseLogging: false,
    showProtocolMessages: false,
    enablePerformanceMetrics: true,
  },
  servers: [
    {
      id: "default",
      name: "Local BURT Server",
      host: "localhost",
      port: 3000,
      protocol: "burt",
      isDefault: true,
      autoConnect: true,
      timeout: 10000,
      heartbeat: true,
      reconnect: true,
    },
  ],
  homepage: "burt://new-tab",
  defaultProtocol: "burt",
  searchEngine: "burt://search.example.com/q={query}",
  downloadPath: "~/Downloads",
};

interface SettingsStore {
  settings: Settings;

  // Settings management
  updateSettings: <K extends keyof Settings>(
    category: K,
    updates: Partial<Settings[K]>
  ) => void;
  resetSettings: (category?: keyof Settings) => void;
  exportSettings: () => string;
  importSettings: (data: string) => void;

  // Server management
  addServer: (server: Omit<BurtServerConfig, "id">) => void;
  updateServer: (id: string, updates: Partial<BurtServerConfig>) => void;
  removeServer: (id: string) => void;
  setDefaultServer: (id: string) => void;
  getDefaultServer: () => BurtServerConfig | undefined;

  // Getters
  getTheme: () => "light" | "dark";
  getSetting: <K extends keyof Settings, T extends keyof Settings[K]>(
    category: K,
    key: T
  ) => Settings[K][T];
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      updateSettings: (category, updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            [category]: {
              ...state.settings[category],
              ...updates,
            },
          },
        }));
      },

      resetSettings: (category) => {
        if (category) {
          set((state) => ({
            settings: {
              ...state.settings,
              [category]: defaultSettings[category],
            },
          }));
        } else {
          set({ settings: defaultSettings });
        }
      },

      exportSettings: () => {
        const state = get();
        return JSON.stringify(
          {
            settings: state.settings,
            exportedAt: Date.now(),
            version: "1.0",
          },
          null,
          2
        );
      },

      importSettings: (data) => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.settings) {
            set({ settings: { ...defaultSettings, ...parsed.settings } });
          }
        } catch (error) {
          console.error("Failed to import settings:", error);
        }
      },

      addServer: (serverData) => {
        const server: BurtServerConfig = {
          ...serverData,
          id: `server_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };

        set((state) => ({
          settings: {
            ...state.settings,
            servers: [...state.settings.servers, server],
          },
        }));
      },

      updateServer: (id, updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            servers: state.settings.servers.map((server) =>
              server.id === id ? { ...server, ...updates } : server
            ),
          },
        }));
      },

      removeServer: (id) => {
        set((state) => ({
          settings: {
            ...state.settings,
            servers: state.settings.servers.filter(
              (server) => server.id !== id
            ),
          },
        }));
      },

      setDefaultServer: (id) => {
        set((state) => ({
          settings: {
            ...state.settings,
            servers: state.settings.servers.map((server) => ({
              ...server,
              isDefault: server.id === id,
            })),
          },
        }));
      },

      getDefaultServer: () => {
        const state = get();
        return state.settings.servers.find((server) => server.isDefault);
      },

      getTheme: () => {
        const state = get();
        const theme = state.settings.appearance.theme;

        if (theme === "system") {
          return window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
        }

        return theme;
      },

      getSetting: (category, key) => {
        const state = get();
        return state.settings[category][key];
      },
    }),
    {
      name: "burt-settings",
      partialize: (state) => ({
        settings: state.settings,
      }),
    }
  )
);
