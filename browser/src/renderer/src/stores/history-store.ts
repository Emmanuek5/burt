import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface HistoryEntry {
  id: string;
  url: string;
  title: string;
  protocol: "burt" | "burts";
  visitedAt: number;
  favicon?: string;
  duration?: number; // Time spent on page in ms
  referrer?: string;
  tabId: string;
}

export interface HistoryDay {
  date: string; // YYYY-MM-DD format
  entries: HistoryEntry[];
}

interface HistoryStore {
  entries: HistoryEntry[];

  // Core operations
  addEntry: (entry: Omit<HistoryEntry, "id" | "visitedAt">) => void;
  removeEntry: (id: string) => void;
  clearHistory: (olderThanDays?: number) => void;
  updateEntryDuration: (id: string, duration: number) => void;

  // Search and filter
  searchHistory: (query: string) => HistoryEntry[];
  getHistoryByDate: (date: string) => HistoryEntry[];
  getHistoryByProtocol: (protocol: "burt" | "burts") => HistoryEntry[];
  getRecentHistory: (limit?: number) => HistoryEntry[];
  getFrequentSites: (
    limit?: number
  ) => { url: string; count: number; lastVisit: number }[];

  // Analytics
  getVisitCount: (url: string) => number;
  getTotalVisits: () => number;
  getHistoryStats: () => {
    totalVisits: number;
    uniqueSites: number;
    burtSites: number;
    burtsSites: number;
    todayVisits: number;
  };

  // Grouped data
  getHistoryByDays: (days?: number) => HistoryDay[];

  // Export/Import
  exportHistory: () => string;
  importHistory: (data: string) => void;
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      entries: [],

      addEntry: (entryData) => {
        const entry: HistoryEntry = {
          ...entryData,
          id: `history_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          visitedAt: Date.now(),
        };

        set((state) => ({
          entries: [entry, ...state.entries].slice(0, 10000), // Keep last 10k entries
        }));
      },

      removeEntry: (id) => {
        set((state) => ({
          entries: state.entries.filter((entry) => entry.id !== id),
        }));
      },

      clearHistory: (olderThanDays) => {
        if (olderThanDays) {
          const cutoffDate = Date.now() - olderThanDays * 24 * 60 * 60 * 1000;
          set((state) => ({
            entries: state.entries.filter(
              (entry) => entry.visitedAt > cutoffDate
            ),
          }));
        } else {
          set({ entries: [] });
        }
      },

      updateEntryDuration: (id, duration) => {
        set((state) => ({
          entries: state.entries.map((entry) =>
            entry.id === id ? { ...entry, duration } : entry
          ),
        }));
      },

      searchHistory: (query) => {
        const lowerQuery = query.toLowerCase();
        return get().entries.filter(
          (entry) =>
            entry.title.toLowerCase().includes(lowerQuery) ||
            entry.url.toLowerCase().includes(lowerQuery)
        );
      },

      getHistoryByDate: (date) => {
        const startOfDay = new Date(date).setHours(0, 0, 0, 0);
        const endOfDay = new Date(date).setHours(23, 59, 59, 999);

        return get().entries.filter(
          (entry) =>
            entry.visitedAt >= startOfDay && entry.visitedAt <= endOfDay
        );
      },

      getHistoryByProtocol: (protocol) => {
        return get().entries.filter((entry) => entry.protocol === protocol);
      },

      getRecentHistory: (limit = 50) => {
        return get().entries.slice(0, limit);
      },

      getFrequentSites: (limit = 10) => {
        const entries = get().entries;
        const siteMap = new Map<string, { count: number; lastVisit: number }>();

        entries.forEach((entry) => {
          const existing = siteMap.get(entry.url);
          if (existing) {
            existing.count++;
            existing.lastVisit = Math.max(existing.lastVisit, entry.visitedAt);
          } else {
            siteMap.set(entry.url, { count: 1, lastVisit: entry.visitedAt });
          }
        });

        return Array.from(siteMap.entries())
          .map(([url, data]) => ({ url, ...data }))
          .sort((a, b) => b.count - a.count)
          .slice(0, limit);
      },

      getVisitCount: (url) => {
        return get().entries.filter((entry) => entry.url === url).length;
      },

      getTotalVisits: () => {
        return get().entries.length;
      },

      getHistoryStats: () => {
        const entries = get().entries;
        const uniqueUrls = new Set(entries.map((e) => e.url));
        const today = new Date().toDateString();
        const todayEntries = entries.filter(
          (e) => new Date(e.visitedAt).toDateString() === today
        );

        return {
          totalVisits: entries.length,
          uniqueSites: uniqueUrls.size,
          burtSites: entries.filter((e) => e.protocol === "burt").length,
          burtsSites: entries.filter((e) => e.protocol === "burts").length,
          todayVisits: todayEntries.length,
        };
      },

      getHistoryByDays: (days = 7) => {
        const entries = get().entries;
        const dayMap = new Map<string, HistoryEntry[]>();

        // Get entries from the last N days
        const cutoffDate = Date.now() - days * 24 * 60 * 60 * 1000;
        const recentEntries = entries.filter(
          (entry) => entry.visitedAt > cutoffDate
        );

        recentEntries.forEach((entry) => {
          const date = new Date(entry.visitedAt).toISOString().split("T")[0];
          if (!dayMap.has(date)) {
            dayMap.set(date, []);
          }
          dayMap.get(date)!.push(entry);
        });

        // Convert to array and sort by date (newest first)
        return Array.from(dayMap.entries())
          .map(([date, entries]) => ({ date, entries }))
          .sort((a, b) => b.date.localeCompare(a.date));
      },

      exportHistory: () => {
        const state = get();
        return JSON.stringify(
          {
            entries: state.entries,
            exportedAt: Date.now(),
            version: "1.0",
          },
          null,
          2
        );
      },

      importHistory: (data) => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.entries && Array.isArray(parsed.entries)) {
            set((state) => ({
              entries: [...parsed.entries, ...state.entries]
                .sort((a, b) => b.visitedAt - a.visitedAt)
                .slice(0, 10000), // Keep only the most recent 10k
            }));
          }
        } catch (error) {
          console.error("Failed to import history:", error);
        }
      },
    }),
    {
      name: "burt-history",
      partialize: (state) => ({
        entries: state.entries,
      }),
    }
  )
);
