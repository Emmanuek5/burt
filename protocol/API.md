# Burt Protocol API Reference

Complete API documentation for the Burt Protocol framework.

## Table of Contents

- [Server API](#server-api)
- [Client API](#client-api)
- [Types & Interfaces](#types--interfaces)
- [Utilities](#utilities)
- [Examples](#examples)

## Server API

### BurtServer Class

The main server class that handles HTTP-like requests over WebSocket connections.

#### Constructor

```typescript
new BurtServer(options: BurtServerOptions)
```

**Parameters:**

- `options`: Server configuration options

**Example:**

```typescript
const server = new BurtServer({
  port: 3000,
  host: "0.0.0.0",
  secure: false,
  maxConnections: 1000,
});
```

#### Methods

##### HTTP Method Handlers

```typescript
server.get(pattern: string, handler: BurtRequestHandler): void
server.post(pattern: string, handler: BurtRequestHandler): void
server.put(pattern: string, handler: BurtRequestHandler): void
server.delete(pattern: string, handler: BurtRequestHandler): void
server.patch(pattern: string, handler: BurtRequestHandler): void
server.head(pattern: string, handler: BurtRequestHandler): void
server.options(pattern: string, handler: BurtRequestHandler): void
```

**Parameters:**

- `pattern`: URL pattern with optional parameters (e.g., `/users/:id`)
- `handler`: Function to handle the request

**Example:**

```typescript
server.get("/users/:id", (ctx) => {
  const userId = ctx.params.id;
  ctx.response.json({ id: userId, name: `User ${userId}` });
});

server.post("/users", (ctx) => {
  const userData = ctx.body;
  const newUser = createUser(userData);
  ctx.response.status(201).json(newUser);
});
```

##### Middleware

```typescript
server.use(middleware: BurtMiddleware): void
```

**Parameters:**

- `middleware`: Middleware function

**Example:**

```typescript
server.use(async (ctx, next) => {
  console.log(`${ctx.request.method} ${ctx.request.url}`);
  await next();
});
```

##### Server Control

```typescript
server.start(): Promise<void>
server.stop(): Promise<void>
```

**Example:**

```typescript
await server.start();
console.log("Server started");

// Later...
await server.stop();
console.log("Server stopped");
```

##### Broadcasting

```typescript
server.broadcast(message: BurtMessage, exclude?: string[]): void
server.sendTo(connectionId: string, message: BurtMessage): boolean
```

**Parameters:**

- `message`: Message to send
- `exclude`: Array of connection IDs to exclude from broadcast
- `connectionId`: Specific connection ID to send to

**Example:**

```typescript
// Broadcast to all clients
server.broadcast({
  id: crypto.randomUUID(),
  type: "event",
  event: "notification",
  data: { message: "Server announcement" },
  timestamp: Date.now(),
});

// Send to specific client
server.sendTo("conn_123", eventMessage);
```

##### Connection Management

```typescript
server.getConnections(): BurtConnection[]
server.getConnection(id: string): BurtConnection | undefined
server.getInfo(): ServerInfo
```

**Example:**

```typescript
const connections = server.getConnections();
console.log(`Active connections: ${connections.length}`);

const connection = server.getConnection("conn_123");
if (connection) {
  connection.send(message);
}

const info = server.getInfo();
console.log(`Server running on port ${info.port}`);
```

#### Events

```typescript
server.on('connection', (connection: BurtConnection) => void)
server.on('disconnect', (connection: BurtConnection, code?: number, reason?: string) => void)
server.on('message', (message: BurtMessage, connection: BurtConnection) => void)
server.on('error', (error: Error) => void)
```

**Example:**

```typescript
server.on("connection", (connection) => {
  console.log(`Client connected: ${connection.id}`);
});

server.on("disconnect", (connection, code, reason) => {
  console.log(`Client disconnected: ${connection.id} (${code}: ${reason})`);
});
```

### BurtHttpContext

The context object passed to request handlers.

#### Properties

```typescript
interface BurtHttpContext {
  request: BurtHttpRequest; // The incoming request
  response: ResponseHelpers; // Response helper methods
  params: Record<string, string>; // URL parameters
  query: Record<string, string>; // Query parameters
  headers: BurtHeaders; // Request headers
  body: any; // Request body
}
```

#### Response Helpers

```typescript
ctx.response.status(code: number): BurtHttpContext
ctx.response.header(name: string, value: string): BurtHttpContext
ctx.response.json(data: any): void
ctx.response.html(content: string): void
ctx.response.text(content: string): void
ctx.response.file(path: string): void
ctx.response.redirect(url: string, status?: number): void
ctx.response.end(body?: any): void
```

**Example:**

```typescript
server.get("/api/users/:id", (ctx) => {
  const userId = ctx.params.id;
  const includeProfile = ctx.query.include === "profile";

  ctx.response
    .status(200)
    .header("Cache-Control", "max-age=3600")
    .json({
      id: userId,
      name: `User ${userId}`,
      profile: includeProfile ? { bio: "User bio" } : undefined,
    });
});
```

## Client API

### BurtClient Class

The client class for connecting to Burt Protocol servers.

#### Constructor

```typescript
new BurtClient(url: string, options?: BurtConnectionOptions)
```

**Parameters:**

- `url`: Server URL (e.g., `burt://localhost:3000`)
- `options`: Connection options

**Example:**

```typescript
const client = new BurtClient("burt://localhost:3000", {
  reconnect: true,
  heartbeat: true,
  timeout: 10000,
});
```

#### Connection Methods

```typescript
client.connect(): Promise<void>
client.disconnect(): void
client.isConnected(): boolean
client.getURL(): string
```

**Example:**

```typescript
await client.connect();
console.log("Connected to server");

if (client.isConnected()) {
  console.log(`Connected to: ${client.getURL()}`);
}

client.disconnect();
```

#### HTTP Methods

```typescript
client.request(method: string, url: string, body?: any, headers?: Record<string, string>): Promise<any>
client.get(url: string, headers?: Record<string, string>): Promise<any>
client.post(url: string, body?: any, headers?: Record<string, string>): Promise<any>
client.put(url: string, body?: any, headers?: Record<string, string>): Promise<any>
client.delete(url: string, headers?: Record<string, string>): Promise<any>
client.patch(url: string, body?: any, headers?: Record<string, string>): Promise<any>
```

**Example:**

```typescript
// GET request
const users = await client.get("/api/users");

// POST request
const newUser = await client.post("/api/users", {
  name: "John Doe",
  email: "john@example.com",
});

// PUT request with headers
const updatedUser = await client.put("/api/users/123", userData, {
  Authorization: "Bearer token123",
});

// DELETE request
await client.delete("/api/users/123");
```

#### Event Methods

```typescript
client.send(message: BurtMessage): void
client.sendEvent(event: string, data?: any): void
```

**Example:**

```typescript
// Send custom event
client.sendEvent("user_action", {
  action: "click",
  button: "subscribe",
});

// Send raw message
client.send({
  id: crypto.randomUUID(),
  type: "event",
  event: "custom",
  data: { key: "value" },
  timestamp: Date.now(),
});
```

#### Events

```typescript
client.on('connect', () => void)
client.on('disconnect', (code?: number, reason?: string) => void)
client.on('message', (message: BurtMessage) => void)
client.on('error', (error: Error) => void)
client.on('reconnect', (attempt: number) => void)
```

**Example:**

```typescript
client.on("connect", () => {
  console.log("Connected to server");
});

client.on("message", (message) => {
  if (message.type === "event") {
    console.log("Event received:", message.event, message.data);
  }
});

client.on("error", (error) => {
  console.error("Client error:", error.message);
});
```

## Types & Interfaces

### Core Types

```typescript
// URL structure
interface BurtURL {
  protocol: "burt:" | "burts:";
  hostname: string;
  port?: number;
  path: string;
  query?: Record<string, string>;
  secure: boolean;
}

// HTTP headers
interface BurtHeaders {
  [key: string]: string | string[];
}

// Base message
interface BurtMessage {
  id: string;
  type: "request" | "response" | "event" | "error";
  timestamp: number;
}
```

### HTTP Messages

```typescript
// HTTP request
interface BurtHttpRequest extends BurtMessage {
  type: "request";
  method: string;
  url: string;
  headers: BurtHeaders;
  body?: any;
  contentType?: string;
}

// HTTP response
interface BurtHttpResponse extends BurtMessage {
  type: "response";
  requestId: string;
  status: number;
  statusText: string;
  headers: BurtHeaders;
  body?: any;
  contentType?: string;
}

// Event message
interface BurtEvent extends BurtMessage {
  type: "event";
  event: string;
  data?: any;
}
```

### Configuration Types

```typescript
// Server options
interface BurtServerOptions {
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

// Client options
interface BurtConnectionOptions {
  reconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeat?: boolean;
  heartbeatInterval?: number;
  timeout?: number;
  headers?: Record<string, string>;
  protocols?: string[];
}
```

### Handler Types

```typescript
// Request handler
type BurtRequestHandler = (ctx: BurtHttpContext) => Promise<void> | void;

// Middleware
type BurtMiddleware = (
  ctx: BurtHttpContext,
  next: () => Promise<void>
) => Promise<void> | void;

// Connection
interface BurtConnection {
  id: string;
  ws: WebSocket;
  metadata: Record<string, any>;
  send(message: BurtMessage): void;
  close(code?: number, reason?: string): void;
}
```

## Utilities

### BurtURLParser

URL parsing utilities for Burt Protocol URLs.

```typescript
class BurtURLParser {
  static parse(url: string): BurtURL;
  static stringify(burtUrl: BurtURL): string;
  static toWebSocketURL(burtUrl: BurtURL): string;
}
```

**Example:**

```typescript
const parsed = BurtURLParser.parse("burt://localhost:3000/api/users?limit=10");
console.log(parsed.hostname); // 'localhost'
console.log(parsed.port); // 3000
console.log(parsed.path); // '/api/users'
console.log(parsed.query); // { limit: '10' }

const wsUrl = BurtURLParser.toWebSocketURL(parsed);
console.log(wsUrl); // 'ws://localhost:3000/api/users?limit=10'
```

### BurtMessageHandler

Message serialization and validation utilities.

```typescript
class BurtMessageHandler {
  static createRequest(
    method: string,
    url: string,
    body?: any,
    headers?: Record<string, string>
  ): BurtRequest;
  static createResponse(
    requestId: string,
    status?: number,
    statusText?: string,
    body?: any,
    headers?: Record<string, string>
  ): BurtResponse;
  static createEvent(event: string, data?: any): BurtEvent;
  static createError(code: string, message: string, details?: any): BurtMessage;
  static serialize(message: BurtMessage): string;
  static deserialize(data: string): BurtMessage;
  static isValidMessage(obj: any): boolean;
  static isRequest(message: BurtMessage): boolean;
  static isResponse(message: BurtMessage): boolean;
  static isEvent(message: BurtMessage): boolean;
  static isError(message: BurtMessage): boolean;
}
```

**Example:**

```typescript
// Create messages
const request = BurtMessageHandler.createRequest("GET", "/api/users");
const response = BurtMessageHandler.createResponse(request.id, 200, "OK", {
  users: [],
});
const event = BurtMessageHandler.createEvent("user_joined", { userId: 123 });

// Serialize/deserialize
const serialized = BurtMessageHandler.serialize(request);
const deserialized = BurtMessageHandler.deserialize(serialized);

// Type checking
if (BurtMessageHandler.isRequest(message)) {
  console.log("This is a request message");
}
```

### HTTP Status Codes

```typescript
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  // ... all HTTP status codes
};

const HTTP_STATUS_TEXT: Record<number, string> = {
  200: "OK",
  201: "Created",
  404: "Not Found",
  500: "Internal Server Error",
  // ... all status texts
};

function getStatusText(code: number): string;
```

### Content Types

```typescript
const CONTENT_TYPES = {
  HTML: "text/html",
  CSS: "text/css",
  JAVASCRIPT: "text/javascript",
  JSON: "application/json",
  PNG: "image/png",
  JPEG: "image/jpeg",
  // ... all content types
};
```

## Examples

### Basic Server

```typescript
import { BurtServer } from "burt-protocol";

const server = new BurtServer({ port: 3000 });

// Serve HTML
server.get("/", (ctx) => {
  ctx.response.html(`
    <!DOCTYPE html>
    <html>
      <head><title>Burt Protocol</title></head>
      <body><h1>Hello Burt Protocol!</h1></body>
    </html>
  `);
});

// API endpoint
server.get("/api/users/:id", (ctx) => {
  ctx.response.json({
    id: ctx.params.id,
    name: `User ${ctx.params.id}`,
  });
});

await server.start();
```

### Basic Client

```typescript
import { BurtClient } from "burt-protocol";

const client = new BurtClient("burt://localhost:3000");

await client.connect();

const homePage = await client.get("/");
const user = await client.get("/api/users/123");

console.log("User:", user);
```

### Middleware Example

```typescript
// Logging middleware
server.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const duration = Date.now() - start;
  console.log(`${ctx.request.method} ${ctx.request.url} - ${duration}ms`);
});

// Authentication middleware
server.use(async (ctx, next) => {
  if (ctx.request.url.startsWith("/api/protected/")) {
    const token = ctx.headers.authorization;
    if (!token) {
      ctx.response.status(401).json({ error: "Unauthorized" });
      return;
    }
  }
  await next();
});
```

### Real-time Events

```typescript
// Server
server.post("/api/messages", (ctx) => {
  const message = ctx.body;

  // Broadcast to all clients
  server.broadcast({
    id: crypto.randomUUID(),
    type: "event",
    event: "new_message",
    data: message,
    timestamp: Date.now(),
  });

  ctx.response.status(201).json(message);
});

// Client
client.on("message", (msg) => {
  if (msg.type === "event" && msg.event === "new_message") {
    console.log("New message:", msg.data);
  }
});
```

### Error Handling

```typescript
// Server error handling
server.get("/api/users/:id", async (ctx) => {
  try {
    const user = await getUserById(ctx.params.id);
    if (!user) {
      ctx.response.status(404).json({ error: "User not found" });
      return;
    }
    ctx.response.json(user);
  } catch (error) {
    ctx.response.status(500).json({ error: "Internal server error" });
  }
});

// Client error handling
try {
  const user = await client.get("/api/users/999");
} catch (error) {
  console.error("Request failed:", error.message);
}
```

This completes the comprehensive API reference for the Burt Protocol framework.
