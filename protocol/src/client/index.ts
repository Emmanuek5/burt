/**
 * Burt Protocol Client Implementation
 */

// Use standard WebSocket API (works in browsers and Node.js/Bun)
import { EventEmitter } from "events";
import { BurtURLParser } from "../parser.js";
import { BurtMessageHandler } from "../message.js";
import type {
  BurtURL,
  BurtMessage,
  BurtRequest,
  BurtResponse,
  BurtConnectionOptions,
  BurtClientEvents,
  BurtRequestHandler,
} from "../types.js";

export class BurtClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private url: BurtURL;
  private options: Required<BurtConnectionOptions>;
  private reconnectAttempts = 0;
  private reconnectTimer: Timer | null = null;
  private heartbeatTimer: Timer | null = null;
  private pendingRequests = new Map<
    string,
    {
      resolve: (value: any) => void;
      reject: (error: Error) => void;
      timeout: Timer;
    }
  >();

  constructor(url: string, options: BurtConnectionOptions = {}) {
    super();

    this.url = BurtURLParser.parse(url);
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

  /**
   * Connect to the server
   */
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const wsUrl = BurtURLParser.toWebSocketURL(this.url);

        this.ws = new WebSocket(wsUrl, this.options.protocols);

        this.ws.onopen = () => {
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          this.emit("connect");
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data.toString());
        };

        this.ws.onclose = (event) => {
          this.cleanup();
          this.emit("disconnect", event.code, event.reason);

          if (
            this.options.reconnect &&
            this.reconnectAttempts < this.options.maxReconnectAttempts
          ) {
            this.scheduleReconnect();
          }
        };

        this.ws.onerror = (event) => {
          const error = new Error(`WebSocket error: ${event.type}`);
          this.emit("error", error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Disconnect from the server
   */
  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close(1000, "Client disconnect");
    }

    this.cleanup();
  }

  /**
   * Send a request and wait for response
   */
  async request(
    method: string,
    url: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<any> {
    if (!this.isConnected()) {
      throw new Error("Not connected to server");
    }

    const request = BurtMessageHandler.createRequest(
      method,
      url,
      body,
      headers
    );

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

  /**
   * HTTP method shortcuts
   */
  async get(url: string, headers?: Record<string, string>): Promise<any> {
    return this.request("GET", url, undefined, headers);
  }

  async post(
    url: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<any> {
    return this.request("POST", url, body, headers);
  }

  async put(
    url: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<any> {
    return this.request("PUT", url, body, headers);
  }

  async delete(url: string, headers?: Record<string, string>): Promise<any> {
    return this.request("DELETE", url, undefined, headers);
  }

  async patch(
    url: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<any> {
    return this.request("PATCH", url, body, headers);
  }

  /**
   * Send a message without expecting a response
   */
  send(message: BurtMessage): void {
    if (!this.isConnected()) {
      throw new Error("Not connected to server");
    }

    const serialized = BurtMessageHandler.serialize(message);
    this.ws!.send(serialized);
  }

  /**
   * Send an event
   */
  override emit(event: string, data?: any): boolean {
    if (event === "event" && this.isConnected()) {
      const eventMessage = BurtMessageHandler.createEvent(event, data);
      this.send(eventMessage);
      return true;
    }

    return super.emit(event, data);
  }

  /**
   * Send a custom event
   */
  sendEvent(event: string, data?: any): void {
    if (this.isConnected()) {
      const eventMessage = BurtMessageHandler.createEvent(event, data);
      this.send(eventMessage);
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.ws?.readyState === 1; // WebSocket.OPEN
  }

  /**
   * Get connection URL
   */
  getURL(): string {
    return BurtURLParser.stringify(this.url);
  }

  private handleMessage(data: string): void {
    try {
      const message = BurtMessageHandler.deserialize(data);

      // Handle responses to pending requests
      if (BurtMessageHandler.isResponse(message)) {
        const pending = this.pendingRequests.get(message.requestId);
        if (pending) {
          clearTimeout(pending.timeout);
          this.pendingRequests.delete(message.requestId);

          if (message.status >= 400) {
            pending.reject(
              new Error(`${message.status}: ${message.statusText}`)
            );
          } else {
            pending.resolve(message.body);
          }
          return;
        }
      }

      // Emit the message for other handlers
      this.emit("message", message);
    } catch (error) {
      this.emit("error", new Error(`Failed to handle message: ${error}`));
    }
  }

  private startHeartbeat(): void {
    if (!this.options.heartbeat) return;

    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected()) {
        const ping = BurtMessageHandler.createEvent("ping");
        this.send(ping);
      }
    }, this.options.heartbeatInterval);
  }

  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    this.emit("reconnect", this.reconnectAttempts);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(() => {
        // Reconnection failed, will try again if under max attempts
      });
    }, this.options.reconnectInterval);
  }

  private cleanup(): void {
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

// Type-safe event emitter interface
export interface BurtClient {
  on<K extends keyof BurtClientEvents>(
    event: K,
    listener: BurtClientEvents[K]
  ): this;
  emit<K extends keyof BurtClientEvents>(
    event: K,
    ...args: Parameters<BurtClientEvents[K]>
  ): boolean;
}
