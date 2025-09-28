"use strict";
/**
 * Simplified Burt Protocol Client for Electron Main Process
 * This is a lightweight version that works in Node.js environment
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BurtClient = void 0;
const ws_1 = __importDefault(require("ws"));
const crypto_1 = require("crypto");
class BurtClient {
    constructor(url, options = {}) {
        this.ws = null;
        this.reconnectAttempts = 0;
        this.reconnectTimer = null;
        this.heartbeatTimer = null;
        this.pendingRequests = new Map();
        // Convert burt:// to ws:// and burts:// to wss://
        this.url = url
            .replace(/^burt:\/\//, "ws://")
            .replace(/^burts:\/\//, "wss://");
        this.options = {
            reconnect: options.reconnect ?? true,
            reconnectInterval: options.reconnectInterval ?? 5000,
            maxReconnectAttempts: options.maxReconnectAttempts ?? 10,
            heartbeat: options.heartbeat ?? true,
            heartbeatInterval: options.heartbeatInterval ?? 30000,
            timeout: options.timeout ?? 10000,
            headers: options.headers ?? {},
            protocols: options.protocols ?? ["burt-v1"],
        };
    }
    async connect() {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new ws_1.default(this.url, this.options.protocols);
                this.ws.on("open", () => {
                    this.reconnectAttempts = 0;
                    this.startHeartbeat();
                    resolve();
                });
                this.ws.on("message", (data) => {
                    this.handleMessage(data.toString());
                });
                this.ws.on("close", (code, reason) => {
                    this.cleanup();
                    if (this.options.reconnect &&
                        this.reconnectAttempts < this.options.maxReconnectAttempts) {
                        this.scheduleReconnect();
                    }
                });
                this.ws.on("error", (error) => {
                    reject(error);
                });
            }
            catch (error) {
                reject(error);
            }
        });
    }
    disconnect() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        if (this.ws) {
            this.ws.close(1000, "Client disconnect");
        }
        this.cleanup();
    }
    async request(method, url, body, headers) {
        if (!this.isConnected()) {
            throw new Error("Not connected to server");
        }
        const request = {
            id: (0, crypto_1.randomUUID)(),
            type: "request",
            method,
            url,
            headers: headers || {},
            body,
            timestamp: Date.now(),
        };
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(request.id);
                reject(new Error(`Request timeout: ${method} ${url}`));
            }, this.options.timeout);
            this.pendingRequests.set(request.id, {
                resolve,
                reject,
                timeout,
            });
            this.send(request);
        });
    }
    send(message) {
        if (!this.isConnected()) {
            throw new Error("Not connected to server");
        }
        const serialized = JSON.stringify(message);
        this.ws.send(serialized);
    }
    isConnected() {
        return this.ws?.readyState === ws_1.default.OPEN;
    }
    handleMessage(data) {
        try {
            const message = JSON.parse(data);
            // Handle responses to pending requests
            if (message.type === "response") {
                const pending = this.pendingRequests.get(message.requestId);
                if (pending) {
                    clearTimeout(pending.timeout);
                    this.pendingRequests.delete(message.requestId);
                    if (message.status >= 400) {
                        pending.reject(new Error(`${message.status}: ${message.statusText}`));
                    }
                    else {
                        pending.resolve(message.body);
                    }
                    return;
                }
            }
            // Handle ping/pong for heartbeat
            if (message.type === "event" && message.event === "pong") {
                // Heartbeat response received
                return;
            }
        }
        catch (error) {
            console.error("Failed to handle message:", error);
        }
    }
    startHeartbeat() {
        if (!this.options.heartbeat)
            return;
        this.heartbeatTimer = setInterval(() => {
            if (this.isConnected()) {
                const ping = {
                    id: (0, crypto_1.randomUUID)(),
                    type: "event",
                    event: "ping",
                    timestamp: Date.now(),
                };
                this.send(ping);
            }
        }, this.options.heartbeatInterval);
    }
    scheduleReconnect() {
        this.reconnectAttempts++;
        this.reconnectTimer = setTimeout(() => {
            this.connect().catch(() => {
                // Reconnection failed, will try again if under max attempts
            });
        }, this.options.reconnectInterval);
    }
    cleanup() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
        // Reject all pending requests
        for (const [id, pending] of this.pendingRequests) {
            clearTimeout(pending.timeout);
            pending.reject(new Error("Connection closed"));
        }
        this.pendingRequests.clear();
        this.ws = null;
    }
}
exports.BurtClient = BurtClient;
