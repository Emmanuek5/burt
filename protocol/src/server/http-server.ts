/**
 * HTTP-like Burt Protocol Server Implementation
 */

import { WebSocketServer, WebSocket } from "ws";
import { EventEmitter } from "events";
import { createServer, Server as HTTPServer } from "http";
import {
  createServer as createHTTPSServer,
  Server as HTTPSServer,
} from "https";
import { readFileSync } from "fs";
import { BurtMessageHandler } from "../message.js";
import { BurtRouter } from "../router.js";
import { HTTP_STATUS_TEXT } from "../http-status.js";
import type {
  BurtMessage,
  BurtHttpRequest,
  BurtHttpResponse,
  BurtServerOptions,
  BurtServerOptionsRequired,
  BurtServerEvents,
  BurtRequestHandler,
  BurtHttpContext,
  BurtMiddleware,
  BurtHeaders,
} from "../types.js";

export interface BurtConnection {
  id: string;
  ws: WebSocket;
  metadata: Record<string, any>;
  send(message: BurtMessage): void;
  close(code?: number, reason?: string): void;
}

function getStatusText(code: number): string {
  return HTTP_STATUS_TEXT[code] || "Unknown Status";
}

export class BurtServer extends EventEmitter {
  private wss: WebSocketServer | null = null;
  private httpServer: HTTPServer | HTTPSServer | null = null;
  private options: BurtServerOptionsRequired;
  private connections = new Map<string, BurtConnection>();
  private router = new BurtRouter();
  private heartbeatTimer: Timer | null = null;
  private connectionIdCounter = 0;

  constructor(options: BurtServerOptions) {
    super();

    this.options = {
      port: options.port,
      host: options.host ?? "0.0.0.0",
      secure: options.secure ?? false,
      cert: options.cert ?? "",
      key: options.key ?? "",
      ca: options.ca ?? "",
      verifyClient: options.verifyClient || (() => true),
      maxConnections: options.maxConnections ?? 1000,
      heartbeat: options.heartbeat ?? true,
      heartbeatInterval: options.heartbeatInterval ?? 30000,
    };
  }

  /**
   * Add middleware
   */
  use(middleware: BurtMiddleware): void {
    this.router.use(middleware);
  }

  /**
   * HTTP method shortcuts
   */
  get(pattern: string, handler: BurtRequestHandler): void {
    this.router.get(pattern, handler);
  }

  post(pattern: string, handler: BurtRequestHandler): void {
    this.router.post(pattern, handler);
  }

  put(pattern: string, handler: BurtRequestHandler): void {
    this.router.put(pattern, handler);
  }

  delete(pattern: string, handler: BurtRequestHandler): void {
    this.router.delete(pattern, handler);
  }

  patch(pattern: string, handler: BurtRequestHandler): void {
    this.router.patch(pattern, handler);
  }

  head(pattern: string, handler: BurtRequestHandler): void {
    this.router.head(pattern, handler);
  }

  options(pattern: string, handler: BurtRequestHandler): void {
    this.router.options(pattern, handler);
  }

  /**
   * Start the server
   */
  async start(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Create HTTP/HTTPS server
        if (this.options.secure) {
          if (!this.options.cert || !this.options.key) {
            throw new Error(
              "SSL certificate and key are required for secure server"
            );
          }

          const httpsOptions = {
            cert: readFileSync(this.options.cert),
            key: readFileSync(this.options.key),
            ca: this.options.ca ? readFileSync(this.options.ca) : undefined,
          };

          this.httpServer = createHTTPSServer(httpsOptions);
        } else {
          this.httpServer = createServer();
        }

        // Create WebSocket server
        this.wss = new WebSocketServer({
          server: this.httpServer,
          verifyClient: this.options.verifyClient,
        });

        this.wss.on("connection", (ws, request) => {
          this.handleConnection(ws, request);
        });

        this.wss.on("error", (error) => {
          this.emit("error", error);
        });

        // Start HTTP server
        this.httpServer.listen(this.options.port, this.options.host, () => {
          this.startHeartbeat();
          resolve();
        });

        this.httpServer.on("error", (error) => {
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Stop the server
   */
  async stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }

      // Close all connections
      for (const connection of this.connections.values()) {
        connection.close(1001, "Server shutdown");
      }
      this.connections.clear();

      // Close WebSocket server
      if (this.wss) {
        this.wss.close(() => {
          // Close HTTP server
          if (this.httpServer) {
            this.httpServer.close(() => {
              resolve();
            });
          } else {
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  /**
   * Broadcast a message to all connections
   */
  broadcast(message: BurtMessage, exclude?: string[]): void {
    const serialized = BurtMessageHandler.serialize(message);

    for (const [id, connection] of this.connections) {
      if (!exclude || !exclude.includes(id)) {
        if (connection.ws.readyState === WebSocket.OPEN) {
          connection.ws.send(serialized);
        }
      }
    }
  }

  /**
   * Send message to specific connection
   */
  sendTo(connectionId: string, message: BurtMessage): boolean {
    const connection = this.connections.get(connectionId);
    if (connection && connection.ws.readyState === WebSocket.OPEN) {
      connection.send(message);
      return true;
    }
    return false;
  }

  /**
   * Get all active connections
   */
  getConnections(): BurtConnection[] {
    return Array.from(this.connections.values());
  }

  /**
   * Get connection by ID
   */
  getConnection(id: string): BurtConnection | undefined {
    return this.connections.get(id);
  }

  /**
   * Get server info
   */
  getInfo() {
    return {
      port: this.options.port,
      host: this.options.host,
      secure: this.options.secure,
      connections: this.connections.size,
      maxConnections: this.options.maxConnections,
    };
  }

  private handleConnection(ws: WebSocket, request: any): void {
    // Check connection limit
    if (this.connections.size >= this.options.maxConnections) {
      ws.close(1013, "Server at capacity");
      return;
    }

    const connectionId = `conn_${++this.connectionIdCounter}`;

    const connection: BurtConnection = {
      id: connectionId,
      ws,
      metadata: {
        connectedAt: Date.now(),
        remoteAddress: request.socket.remoteAddress,
        userAgent: request.headers["user-agent"],
      },
      send: (message: BurtMessage) => {
        if (ws.readyState === WebSocket.OPEN) {
          const serialized = BurtMessageHandler.serialize(message);
          ws.send(serialized);
        }
      },
      close: (code?: number, reason?: string) => {
        ws.close(code, reason);
      },
    };

    this.connections.set(connectionId, connection);

    ws.on("message", (data) => {
      this.handleMessage(data.toString(), connection);
    });

    ws.on("close", (code, reason) => {
      this.connections.delete(connectionId);
      this.emit("disconnect", connection, code, reason.toString());
    });

    ws.on("error", (error) => {
      this.emit("error", error);
    });

    ws.on("pong", () => {
      // Update last pong time for heartbeat
      connection.metadata.lastPong = Date.now();
    });

    this.emit("connection", connection);
  }

  private async handleMessage(
    data: string,
    connection: BurtConnection
  ): Promise<void> {
    try {
      const message = BurtMessageHandler.deserialize(data);

      this.emit("message", message, connection);

      // Handle HTTP requests
      if (BurtMessageHandler.isRequest(message)) {
        await this.handleHttpRequest(message, connection);
      }

      // Handle ping events
      if (BurtMessageHandler.isEvent(message) && message.event === "ping") {
        const pong = BurtMessageHandler.createEvent("pong");
        connection.send(pong);
      }
    } catch (error) {
      const errorMessage = BurtMessageHandler.createError(
        "INVALID_MESSAGE",
        `Failed to process message: ${error}`
      );
      connection.send(errorMessage);
    }
  }

  private async handleHttpRequest(
    request: BurtHttpRequest,
    connection: BurtConnection
  ): Promise<void> {
    // Parse URL and query parameters
    const [pathname, queryString] = request.url.split("?");
    const query: Record<string, string> = {};

    if (queryString) {
      const params = new URLSearchParams(queryString);
      for (const [key, value] of params) {
        query[key] = value;
      }
    }

    let responseStatus = 200;
    let responseStatusText = "OK";
    let responseHeaders: BurtHeaders = {};
    let responseBody: any;
    let responseSent = false;

    const sendResponse = () => {
      if (responseSent) return;
      responseSent = true;

      const response = BurtMessageHandler.createResponse(
        request.id,
        responseStatus,
        responseStatusText,
        responseBody,
        responseHeaders
      );
      connection.send(response);
    };

    // Create HTTP context
    const ctx: BurtHttpContext = {
      request,
      response: {
        status: (code: number) => {
          responseStatus = code;
          responseStatusText = getStatusText(code);
          return ctx;
        },
        header: (name: string, value: string) => {
          responseHeaders[name] = value;
          return ctx;
        },
        json: (data: any) => {
          responseHeaders["Content-Type"] = "application/json";
          responseBody = data;
          sendResponse();
        },
        html: (content: string) => {
          responseHeaders["Content-Type"] = "text/html";
          responseBody = content;
          sendResponse();
        },
        text: (content: string) => {
          responseHeaders["Content-Type"] = "text/plain";
          responseBody = content;
          sendResponse();
        },
        file: (path: string) => {
          // TODO: Implement file serving
          responseHeaders["Content-Type"] = "text/plain";
          responseBody = `File serving not implemented: ${path}`;
          sendResponse();
        },
        redirect: (url: string, status = 302) => {
          responseStatus = status;
          responseStatusText = getStatusText(status);
          responseHeaders["Location"] = url;
          sendResponse();
        },
        end: (body?: any) => {
          if (body !== undefined) {
            responseBody = body;
          }
          sendResponse();
        },
      },
      params: {},
      query,
      headers: request.headers,
      body: request.body,
    };

    try {
      // Use router to handle the request
      await this.router.handle(ctx);

      // Send response if not already sent
      if (!responseSent) {
        sendResponse();
      }
    } catch (error) {
      if (!responseSent) {
        ctx.response.status(500).json({
          error: "Internal Server Error",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }

  private startHeartbeat(): void {
    if (!this.options.heartbeat) return;

    this.heartbeatTimer = setInterval(() => {
      const now = Date.now();

      for (const [id, connection] of this.connections) {
        if (connection.ws.readyState === WebSocket.OPEN) {
          // Send ping
          connection.ws.ping();

          // Check if connection is stale (no pong received)
          const lastPong =
            connection.metadata.lastPong || connection.metadata.connectedAt;
          if (now - lastPong > this.options.heartbeatInterval * 2) {
            connection.close(1001, "Heartbeat timeout");
          }
        } else {
          this.connections.delete(id);
        }
      }
    }, this.options.heartbeatInterval);
  }
}

// Type-safe event emitter interface
export interface BurtServer {
  on<K extends keyof BurtServerEvents>(
    event: K,
    listener: BurtServerEvents[K]
  ): this;
  emit<K extends keyof BurtServerEvents>(
    event: K,
    ...args: Parameters<BurtServerEvents[K]>
  ): boolean;
}
