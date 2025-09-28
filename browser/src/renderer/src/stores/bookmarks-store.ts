import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  protocol: "burt" | "burts";
  favicon?: string;
  createdAt: number;
  lastVisited?: number;
  visitCount: number;
  tags: string[];
  description?: string;
  folderId?: string;
}

export interface BookmarkFolder {
  id: string;
  name: string;
  parentId?: string;
  createdAt: number;
  color?: string;
}

interface BookmarksStore {
  bookmarks: Bookmark[];
  folders: BookmarkFolder[];

  // Bookmark operations
  addBookmark: (
    bookmark: Omit<Bookmark, "id" | "createdAt" | "visitCount">
  ) => void;
  removeBookmark: (id: string) => void;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => void;
  getBookmark: (id: string) => Bookmark | undefined;
  isBookmarked: (url: string) => boolean;

  // Folder operations
  addFolder: (folder: Omit<BookmarkFolder, "id" | "createdAt">) => void;
  removeFolder: (id: string) => void;
  updateFolder: (id: string, updates: Partial<BookmarkFolder>) => void;

  // Search and filter
  searchBookmarks: (query: string) => Bookmark[];
  getBookmarksByFolder: (folderId?: string) => Bookmark[];
  getBookmarksByProtocol: (protocol: "burt" | "burts") => Bookmark[];
  getRecentBookmarks: (limit?: number) => Bookmark[];
  getPopularBookmarks: (limit?: number) => Bookmark[];

  // Stats
  getTotalBookmarks: () => number;
  getBookmarksCount: () => { burt: number; burts: number };

  // Utility
  incrementVisitCount: (url: string) => void;
  exportBookmarks: () => string;
  importBookmarks: (data: string) => void;
}

export const useBookmarksStore = create<BookmarksStore>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      folders: [
        {
          id: "default",
          name: "Bookmarks Bar",
          createdAt: Date.now(),
        },
        {
          id: "burt-sites",
          name: "BURT Sites",
          createdAt: Date.now(),
          color: "#3b82f6",
        },
        {
          id: "secure-sites",
          name: "Secure Sites (BURTS)",
          createdAt: Date.now(),
          color: "#10b981",
        },
      ],

      addBookmark: (bookmarkData) => {
        const bookmark: Bookmark = {
          ...bookmarkData,
          id: `bookmark_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          createdAt: Date.now(),
          visitCount: 0,
        };

        set((state) => ({
          bookmarks: [bookmark, ...state.bookmarks],
        }));
      },

      removeBookmark: (id) => {
        set((state) => ({
          bookmarks: state.bookmarks.filter((b) => b.id !== id),
        }));
      },

      updateBookmark: (id, updates) => {
        set((state) => ({
          bookmarks: state.bookmarks.map((b) =>
            b.id === id ? { ...b, ...updates } : b
          ),
        }));
      },

      getBookmark: (id) => {
        return get().bookmarks.find((b) => b.id === id);
      },

      isBookmarked: (url) => {
        return get().bookmarks.some((b) => b.url === url);
      },

      addFolder: (folderData) => {
        const folder: BookmarkFolder = {
          ...folderData,
          id: `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
        };

        set((state) => ({
          folders: [folder, ...state.folders],
        }));
      },

      removeFolder: (id) => {
        // Don't allow removing default folders
        if (["default", "burt-sites", "secure-sites"].includes(id)) return;

        set((state) => ({
          folders: state.folders.filter((f) => f.id !== id),
          // Move bookmarks in this folder to default
          bookmarks: state.bookmarks.map((b) =>
            b.folderId === id ? { ...b, folderId: "default" } : b
          ),
        }));
      },

      updateFolder: (id, updates) => {
        set((state) => ({
          folders: state.folders.map((f) =>
            f.id === id ? { ...f, ...updates } : f
          ),
        }));
      },

      searchBookmarks: (query) => {
        const lowerQuery = query.toLowerCase();
        return get().bookmarks.filter(
          (b) =>
            b.title.toLowerCase().includes(lowerQuery) ||
            b.url.toLowerCase().includes(lowerQuery) ||
            b.description?.toLowerCase().includes(lowerQuery) ||
            b.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
        );
      },

      getBookmarksByFolder: (folderId) => {
        return get().bookmarks.filter((b) => b.folderId === folderId);
      },

      getBookmarksByProtocol: (protocol) => {
        return get().bookmarks.filter((b) => b.protocol === protocol);
      },

      getRecentBookmarks: (limit = 10) => {
        return [...get().bookmarks]
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, limit);
      },

      getPopularBookmarks: (limit = 10) => {
        return [...get().bookmarks]
          .sort((a, b) => b.visitCount - a.visitCount)
          .slice(0, limit);
      },

      getTotalBookmarks: () => {
        return get().bookmarks.length;
      },

      getBookmarksCount: () => {
        const bookmarks = get().bookmarks;
        return {
          burt: bookmarks.filter((b) => b.protocol === "burt").length,
          burts: bookmarks.filter((b) => b.protocol === "burts").length,
        };
      },

      incrementVisitCount: (url) => {
        set((state) => ({
          bookmarks: state.bookmarks.map((b) =>
            b.url === url
              ? {
                  ...b,
                  visitCount: b.visitCount + 1,
                  lastVisited: Date.now(),
                }
              : b
          ),
        }));
      },

      exportBookmarks: () => {
        const state = get();
        return JSON.stringify(
          {
            bookmarks: state.bookmarks,
            folders: state.folders,
            exportedAt: Date.now(),
            version: "1.0",
          },
          null,
          2
        );
      },

      importBookmarks: (data) => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.bookmarks && Array.isArray(parsed.bookmarks)) {
            set((state) => ({
              bookmarks: [...parsed.bookmarks, ...state.bookmarks],
              folders: parsed.folders
                ? [...parsed.folders, ...state.folders]
                : state.folders,
            }));
          }
        } catch (error) {
          console.error("Failed to import bookmarks:", error);
        }
      },
    }),
    {
      name: "burt-bookmarks",
      partialize: (state) => ({
        bookmarks: state.bookmarks,
        folders: state.folders,
      }),
    }
  )
);
