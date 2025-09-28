# Burt Protocol Framework

**The Complete HTTP Replacement Built on WebSockets**

A revolutionary protocol framework that replaces HTTP with persistent, bidirectional WebSocket connections while maintaining full HTTP compatibility. Burt Protocol provides all the benefits of HTTP with the added power of real-time communication.

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![WebSocket](https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=websocket&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
[![Bun](https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=white)](https://bun.sh)

## 🚀 Why Burt Protocol?

### **HTTP is Outdated**

- ❌ Connection overhead for every request
- ❌ No real-time capabilities
- ❌ Stateless by design
- ❌ Request/response only

### **Burt Protocol is the Future**

- ✅ **Persistent Connections**: Zero connection overhead
- ✅ **Bidirectional**: Server can push data to clients
- ✅ **Real-time Events**: Built-in live updates
- ✅ **HTTP Compatible**: Same methods, status codes, headers
- ✅ **Lower Latency**: Single connection for all requests
- ✅ **Better Performance**: Multiplexing over WebSockets

## 🌐 Protocol Schemes

### `burt://` (Development)

- **Transport**: WebSocket over HTTP (`ws://`)
- **Default Port**: 80
- **Use Case**: Development, internal networks

### `burts://` (Production)

- **Transport**: WebSocket over HTTPS (`wss://`)
- **Default Port**: 443
- **Use Case**: Production, secure applications
- **Security**: TLS encryption + certificate validation

## ⚡ Quick Start

### Installation

```bash
bun add burt-protocol
# or
npm install burt-protocol
```

### Basic Server (Express-like API)

```typescript
import { BurtServer } from "burt-protocol";

const server = new BurtServer({ port: 3000 });

// Serve HTML pages
server.get("/", (ctx) => {
  ctx.response.html(`
    <!DOCTYPE html>
    <html>
      <head><title>Burt Protocol</title></head>
      <body>
        <h1>Welcome to the Future of Web!</h1>
        <p>This page was served via burt:// protocol</p>
      </body>
    </html>
  `);
});

// REST API endpoints
server.get("/api/users/:id", (ctx) => {
  ctx.response.json({
    id: ctx.params.id,
    name: `User ${ctx.params.id}`,
    protocol: "burt://",
  });
});

server.post("/api/users", (ctx) => {
  const userData = ctx.body;
  const newUser = { id: Date.now(), ...userData };

  // Real-time broadcast to all clients
  server.broadcast({
    id: crypto.randomUUID(),
    type: "event",
    event: "user_created",
    data: newUser,
    timestamp: Date.now(),
  });

  ctx.response.status(201).json(newUser);
});

// Middleware support
server.use(async (ctx, next) => {
  console.log(`${ctx.request.method} ${ctx.request.url}`);
  await next();
});

await server.start();
console.log("🌐 Server running on burt://localhost:3000");
```

### Basic Client

```typescript
import { BurtClient } from "burt-protocol";

const client = new BurtClient("burt://localhost:3000");
await client.connect();

// HTTP-like requests
const homePage = await client.get("/");
const user = await client.get("/api/users/123");
const newUser = await client.post("/api/users", {
  name: "Alice",
  email: "alice@example.com",
});

// Real-time events
client.on("message", (message) => {
  if (message.type === "event") {
    console.log("Live update:", message.data);
  }
});
```

## 📚 Complete HTTP Compatibility

### All HTTP Methods

```typescript
server.get("/users", handler); // GET
server.post("/users", handler); // POST
server.put("/users/:id", handler); // PUT
server.patch("/users/:id", handler); // PATCH
server.delete("/users/:id", handler); // DELETE
server.head("/users", handler); // HEAD
server.options("/users", handler); // OPTIONS
```

### HTTP Status Codes

```typescript
ctx.response.status(200).json(data); // 200 OK
ctx.response.status(201).json(created); // 201 Created
ctx.response.status(404).json(error); // 404 Not Found
ctx.response.status(500).json(error); // 500 Internal Server Error
// ... all HTTP status codes supported
```

### HTTP Headers

```typescript
ctx.response
  .header("Content-Type", "application/json")
  .header("Cache-Control", "max-age=3600")
  .header("Authorization", "Bearer token")
  .json(data);
```

### Content Types

```typescript
ctx.response.html("<h1>HTML Page</h1>"); // text/html
ctx.response.json({ data: "value" }); // application/json
ctx.response.text("Plain text"); // text/plain
ctx.response.file("./image.png"); // File serving
```

## 🔄 Real-time Features

### Server-to-Client Events

```typescript
// Broadcast to all clients
server.broadcast({
  id: crypto.randomUUID(),
  type: "event",
  event: "notification",
  data: { message: "New update available!" },
  timestamp: Date.now(),
});

// Send to specific client
server.sendTo(connectionId, eventMessage);
```

### Client Event Handling

```typescript
client.on("message", (message) => {
  if (message.type === "event") {
    switch (message.event) {
      case "notification":
        showNotification(message.data.message);
        break;
      case "user_online":
        updateUserStatus(message.data.userId, "online");
        break;
    }
  }
});
```

## 🛠 Advanced Features

### Middleware System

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
  const token = ctx.headers.authorization;
  if (!token) {
    ctx.response.status(401).json({ error: "Unauthorized" });
    return;
  }
  ctx.user = await validateToken(token);
  await next();
});

// CORS middleware
server.use(async (ctx, next) => {
  ctx.response.header("Access-Control-Allow-Origin", "*");
  await next();
});
```

### Dynamic Routing

```typescript
server.get("/users/:id", (ctx) => {
  const userId = ctx.params.id;
  // Handle user by ID
});

server.get("/posts/:postId/comments/:commentId", (ctx) => {
  const { postId, commentId } = ctx.params;
  // Handle nested resources
});

server.get("/files/*", (ctx) => {
  // Wildcard matching for file serving
});
```

### Query Parameters

```typescript
server.get("/search", (ctx) => {
  const { q, limit, offset } = ctx.query;
  // Handle: /search?q=javascript&limit=10&offset=0
});
```

### Connection Management

```typescript
server.on("connection", (connection) => {
  console.log(`Client connected: ${connection.id}`);
  connection.metadata.connectedAt = Date.now();
});

server.on("disconnect", (connection) => {
  console.log(`Client disconnected: ${connection.id}`);
});

// Get all active connections
const connections = server.getConnections();
console.log(`Active connections: ${connections.length}`);
```

## 🔒 Security Features

### Secure Connections (burts://)

```typescript
const secureServer = new BurtServer({
  port: 443,
  secure: true,
  cert: "./ssl/cert.pem",
  key: "./ssl/key.pem",
  ca: "./ssl/ca.pem", // Optional
});

await secureServer.start();
console.log("🔒 Secure server: burts://localhost:443");
```

### Authentication

```typescript
server.post("/auth/login", async (ctx) => {
  const { username, password } = ctx.body;

  if (await validateCredentials(username, password)) {
    const token = generateJWT(username);
    ctx.response.json({ token, user: username });
  } else {
    ctx.response.status(401).json({ error: "Invalid credentials" });
  }
});

// Protected route
server.get("/api/protected", async (ctx) => {
  const token = ctx.headers.authorization?.replace("Bearer ", "");

  if (!token || !verifyJWT(token)) {
    ctx.response.status(401).json({ error: "Unauthorized" });
    return;
  }

  ctx.response.json({ message: "Access granted", data: "secret" });
});
```

## 🌐 Browser Integration

For complete HTTP replacement, browsers need to support:

### URL Handling

```javascript
// Browser address bar
burt://localhost:3000/
burts://api.example.com/v1/data
```

### Resource Loading

```html
<!DOCTYPE html>
<html>
  <head>
    <link rel="stylesheet" href="burt://localhost:3000/style.css" />
    <script src="burt://localhost:3000/script.js"></script>
  </head>
  <body>
    <img src="burt://localhost:3000/image.png" alt="Served via Burt Protocol" />
  </body>
</html>
```

### Form Submission

```html
<form action="burt://localhost:3000/api/submit" method="POST">
  <input type="text" name="message" required />
  <button type="submit">Send via Burt Protocol</button>
</form>
```

## 📊 Performance Comparison

| Feature                      | HTTP/1.1 | HTTP/2 | **Burt Protocol** |
| ---------------------------- | -------- | ------ | ----------------- |
| Persistent Connection        | ❌       | ✅     | ✅                |
| Multiplexing                 | ❌       | ✅     | ✅                |
| Server Push                  | ❌       | ✅     | ✅                |
| **Bidirectional**            | ❌       | ❌     | **✅**            |
| **Real-time Events**         | ❌       | ❌     | **✅**            |
| Header Compression           | ❌       | ✅     | ✅                |
| **Zero Connection Overhead** | ❌       | ❌     | **✅**            |
| **WebSocket Foundation**     | ❌       | ❌     | **✅**            |

## 🎯 Use Cases

### **Traditional Web Applications**

- **Websites**: Serve HTML, CSS, JS like HTTP servers
- **REST APIs**: Better performance than HTTP
- **File Serving**: Static assets and downloads
- **Forms**: Handle form submissions

### **Real-time Applications**

- **Chat Applications**: Instant messaging
- **Live Dashboards**: Real-time data updates
- **Collaborative Tools**: Live document editing
- **Gaming**: Multiplayer game servers
- **IoT**: Device communication
- **Trading**: High-frequency data feeds

### **Performance-Critical Applications**

- **Microservices**: Inter-service communication
- **CDN**: Content delivery networks
- **Streaming**: Live video/audio streaming
- **Monitoring**: Real-time system monitoring

## 📖 Examples

### Chat Application

```typescript
// Server
const server = new BurtServer({ port: 3000 });

server.post("/api/messages", (ctx) => {
  const { room, user, message } = ctx.body;

  const chatMessage = {
    id: crypto.randomUUID(),
    room,
    user,
    message,
    timestamp: Date.now(),
  };

  // Broadcast to all clients in real-time
  server.broadcast({
    id: crypto.randomUUID(),
    type: "event",
    event: "new_message",
    data: chatMessage,
    timestamp: Date.now(),
  });

  ctx.response.status(201).json(chatMessage);
});
```

```typescript
// Client
const client = new BurtClient("burt://localhost:3000");
await client.connect();

// Send message
await client.post("/api/messages", {
  room: "general",
  user: "Alice",
  message: "Hello everyone!",
});

// Receive real-time messages
client.on("message", (msg) => {
  if (msg.type === "event" && msg.event === "new_message") {
    displayMessage(msg.data);
  }
});
```

### E-commerce Site

```typescript
const server = new BurtServer({ port: 3000 });

// Serve product pages
server.get("/products/:id", async (ctx) => {
  const product = await getProduct(ctx.params.id);

  ctx.response.html(`
    <!DOCTYPE html>
    <html>
      <head><title>${product.name}</title></head>
      <body>
        <h1>${product.name}</h1>
        <p>Price: $${product.price}</p>
        <button onclick="addToCart(${product.id})">Add to Cart</button>
        <script src="/cart.js"></script>
      </body>
    </html>
  `);
});

// Shopping cart API
server.post("/api/cart/add", (ctx) => {
  const { productId, quantity } = ctx.body;

  // Add to cart logic
  const cartItem = addToCart(productId, quantity);

  // Real-time cart update
  server.broadcast({
    id: crypto.randomUUID(),
    type: "event",
    event: "cart_updated",
    data: { cartItem, total: getCartTotal() },
    timestamp: Date.now(),
  });

  ctx.response.json(cartItem);
});
```

## 🧪 Testing

```bash
# Run tests
bun test

# Start example server
bun run example:server

# Run example client
bun run example:client

# Start secure server
bun run example:secure
```

## 📦 Package Scripts

```json
{
  "scripts": {
    "dev": "bun --hot index.ts",
    "build": "bun build src/index.ts --outdir dist --target node --format esm",
    "test": "bun test",
    "example:server": "bun examples/basic-server.ts",
    "example:client": "bun examples/basic-client.ts",
    "example:chat": "bun examples/chat-server.ts",
    "example:secure": "bun examples/secure-server.ts"
  }
}
```

## 🔧 Configuration

### Server Options

```typescript
interface BurtServerOptions {
  port: number; // Server port
  host?: string; // Host address (default: '0.0.0.0')
  secure?: boolean; // Enable HTTPS/WSS (default: false)
  cert?: string; // SSL certificate path
  key?: string; // SSL private key path
  ca?: string; // SSL CA certificate path
  maxConnections?: number; // Max concurrent connections (default: 1000)
  heartbeat?: boolean; // Enable heartbeat (default: true)
  heartbeatInterval?: number; // Heartbeat interval in ms (default: 30000)
  verifyClient?: (info: any) => boolean; // Custom client verification
}
```

### Client Options

```typescript
interface BurtConnectionOptions {
  reconnect?: boolean; // Auto-reconnect (default: true)
  reconnectInterval?: number; // Reconnect delay in ms (default: 5000)
  maxReconnectAttempts?: number; // Max reconnect attempts (default: 10)
  heartbeat?: boolean; // Enable heartbeat (default: true)
  heartbeatInterval?: number; // Heartbeat interval in ms (default: 30000)
  timeout?: number; // Request timeout in ms (default: 10000)
  headers?: Record<string, string>; // Default headers
  protocols?: string[]; // WebSocket subprotocols
}
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🔗 Related Projects

- **[Burt Browser](https://github.com/burt-protocol/browser)**: Web browser with native `burt://` support
- **[Burt CLI](https://github.com/burt-protocol/cli)**: Command-line tools for development
- **[Burt Proxy](https://github.com/burt-protocol/proxy)**: HTTP-to-Burt protocol proxy

## 🌟 Why Choose Burt Protocol?

**Burt Protocol isn't just another WebSocket library** - it's a complete replacement for HTTP that brings the web into the real-time era while maintaining full backward compatibility.

### **For Developers**

- **Familiar API**: Express-like syntax you already know
- **Better Performance**: Persistent connections, lower latency
- **Real-time Built-in**: No need for separate WebSocket handling
- **Type Safety**: Full TypeScript support

### **For Users**

- **Faster Loading**: No connection overhead
- **Live Updates**: Real-time content without page refresh
- **Better UX**: Instant interactions and feedback

### **For the Web**

- **Future-Proof**: Built for modern real-time applications
- **Efficient**: Lower bandwidth and server resources
- **Scalable**: Handle more concurrent users with less infrastructure

**The web deserves better than HTTP. Burt Protocol is that better future.** 🚀

---

Made with ❤️ for the future of the web.
