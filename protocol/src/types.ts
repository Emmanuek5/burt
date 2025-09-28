/**
 * Core types for the Burt Protocol
 */

export interface BurtURL {
  protocol: "burt:" | "burts:";
  hostname: string;
  port?: number;
  path: string;
  query?: Record<string, string>;
  secure: boolean;
}

export interface BurtMessage {
  id: string;
  type: "request" | "response" | "event" | "error";
  timestamp: number;
}

export interface BurtHeaders {
  [key: string]: string | string[];
}

export interface BurtHttpRequest extends BurtMessage {
  type: "request";
  method: string; // GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS, etc.
  url: string; // Full URL path with query params
  headers: BurtHeaders;
  body?: any; // Request body (JSON, text, binary, etc.)
  contentType?: string;
}

export interface BurtHttpResponse extends BurtMessage {
  type: "response";
  requestId: string;
  status: number; // HTTP status codes (200, 404, 500, etc.)
  statusText: string; // HTTP status text
  headers: BurtHeaders;
  body?: any; // Response body
  contentType?: string;
}

export interface BurtError {
  code: string;
  message: string;
  details?: any;
}

// Legacy aliases for backward compatibility
export interface BurtRequest extends BurtHttpRequest {}
export interface BurtResponse extends BurtHttpResponse {}

export interface BurtEvent extends BurtMessage {
  type: "event";
  event: string;
  data?: any;
}

export interface BurtConnectionOptions {
  reconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeat?: boolean;
  heartbeatInterval?: number;
  timeout?: number;
  headers?: Record<string, string>;
  protocols?: string[];
}

export interface BurtServerOptions {
  port: number;
  host?: string;
  secure?: boolean;
  cert?: string;
  key?: string;
  ca?: string;
  verifyClient?: (info: any) => boolean;
  maxConnections?: number;
  heartbeat?: boolean;
  heartbeatInterval?: number;
}

export interface BurtServerOptionsRequired extends BurtServerOptions {
  host: string;
  secure: boolean;
  cert: string;
  key: string;
  ca: string;
  verifyClient: (info: any) => boolean;
  maxConnections: number;
  heartbeat: boolean;
  heartbeatInterval: number;
}

export type BurtEventHandler = (message: BurtMessage) => void | Promise<void>;
export interface BurtHttpContext {
  request: BurtHttpRequest;
  response: {
    status: (code: number) => BurtHttpContext;
    header: (name: string, value: string) => BurtHttpContext;
    json: (data: any) => void;
    html: (content: string) => void;
    text: (content: string) => void;
    file: (path: string) => void;
    redirect: (url: string, status?: number) => void;
    end: (body?: any) => void;
  };
  params: Record<string, string>;
  query: Record<string, string>;
  headers: BurtHeaders;
  body: any;
}

export type BurtRequestHandler = (ctx: BurtHttpContext) => Promise<void> | void;
export type BurtMiddleware = (
  ctx: BurtHttpContext,
  next: () => Promise<void>
) => Promise<void> | void;
export type BurtConnectionHandler = (connection: any) => void;

export interface BurtClientEvents {
  connect: () => void;
  disconnect: (code?: number, reason?: string) => void;
  message: (message: BurtMessage) => void;
  error: (error: Error) => void;
  reconnect: (attempt: number) => void;
}

export interface BurtServerEvents {
  connection: (connection: any) => void;
  disconnect: (connection: any, code?: number, reason?: string) => void;
  message: (message: BurtMessage, connection: any) => void;
  error: (error: Error) => void;
}
