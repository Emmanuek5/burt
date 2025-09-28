import { create } from "zustand";

export interface NetworkRequest {
  id: string;
  url: string;
  method: string;
  status?: number;
  statusText?: string;
  startedAt: number;
  endedAt?: number;
  durationMs?: number;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  requestBody?: any;
  responseBody?: any;
  contentLength?: number;
  protocol: "burt" | "burts";
  tabId: string;
  error?: string;
}

interface NetworkStore {
  requests: NetworkRequest[];
  addRequest: (request: NetworkRequest) => void;
  updateRequest: (id: string, updates: Partial<NetworkRequest>) => void;
  clearRequests: () => void;
  getRequestsByTab: (tabId: string) => NetworkRequest[];
  getTotalRequests: () => number;
  getFailedRequests: () => NetworkRequest[];
}

export const useNetworkStore = create<NetworkStore>((set, get) => ({
  requests: [],

  addRequest: (request) => {
    set((state) => ({
      requests: [request, ...state.requests].slice(0, 1000), // Keep last 1000 requests
    }));
  },

  updateRequest: (id, updates) => {
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === id ? { ...req, ...updates } : req
      ),
    }));
  },

  clearRequests: () => {
    set({ requests: [] });
  },

  getRequestsByTab: (tabId) => {
    return get().requests.filter((req) => req.tabId === tabId);
  },

  getTotalRequests: () => {
    return get().requests.length;
  },

  getFailedRequests: () => {
    return get().requests.filter(
      (req) => req.error || (req.status && req.status >= 400)
    );
  },
}));
