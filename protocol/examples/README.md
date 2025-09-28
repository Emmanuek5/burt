# Burt Protocol Examples

This directory contains comprehensive examples demonstrating how to use the Burt Protocol framework to build modern, real-time web applications.

## 🚀 Quick Start

All examples can be run with Bun:

```bash
# Install dependencies
bun install

# Run basic server
bun examples/basic-server.ts

# Run basic client (in another terminal)
bun examples/basic-client.ts

# Run chat server
bun examples/chat-server.ts

# Run chat client (in another terminal)
bun examples/chat-client.ts

# Run HTTP-like server
bun examples/http-server.ts

# Run secure server (requires SSL certificates)
bun examples/secure-server.ts
```

## 📁 Example Files

### 1. Basic Server & Client (`basic-server.ts` & `basic-client.ts`)

**Purpose**: Demonstrates the fundamental HTTP-like request/response pattern over WebSockets.

**Features**:

- Simple GET/POST endpoints
- Path parameters (`/users/:id`)
- JSON responses
- Real-time events
- Error handling
- Connection management

**Server Highlights**:

```typescript
// Simple GET endpoint
server.get("/ping", (ctx) => {
  ctx.response.json({
    message: "pong",
    timestamp: Date.now(),
  });
});

// POST endpoint with data
server.post("/users", (ctx) => {
  const userData = ctx.body;
  const newUser = { id: Date.now(), ...userData };

  // Broadcast real-time event
  server.broadcast({
    id: crypto.randomUUID(),
    type: "event",
    event: "user_created",
    data: newUser,
    timestamp: Date.now(),
  });

  ctx.response.status(201).json(newUser);
});
```

**Client Highlights**:

```typescript
// HTTP-like requests
const pingResponse = await client.get("/ping");
const user = await client.get("/users/123");
const newUser = await client.post("/users", {
  name: "Alice Johnson",
  email: "alice@example.com",
});

// Real-time event handling
client.on("message", (message) => {
  if (message.type === "event") {
    console.log("Event received:", message.event, message.data);
  }
});
```

### 2. HTTP Server (`http-server.ts`)

**Purpose**: Shows how Burt Protocol can completely replace HTTP for serving web pages, APIs, and static content.

**Features**:

- Serves HTML pages
- Serves CSS and JavaScript files
- REST API endpoints
- File serving
- Middleware (logging, CORS)
- Real-time updates

**Key Concepts**:

```typescript
// Serve HTML page
server.get("/", (ctx) => {
  ctx.response.html(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Burt Protocol Demo</title>
        <link rel="stylesheet" href="/style.css">
      </head>
      <body>
        <h1>Welcome to Burt Protocol!</h1>
        <script src="/script.js"></script>
      </body>
    </html>
  `);
});

// Serve CSS
server.get("/style.css", (ctx) => {
  ctx.response.header("Content-Type", "text/css").text(`
      body { font-family: Arial, sans-serif; }
      h1 { color: #2c3e50; }
    `);
});

// REST API
server.get("/api/users/:id", (ctx) => {
  ctx.response.json({
    id: ctx.params.id,
    name: `User ${ctx.params.id}`,
    profile: { bio: "A Burt Protocol user" },
  });
});
```

### 3. Chat Application (`chat-server.ts` & `chat-client.ts`)

**Purpose**: Demonstrates real-time communication capabilities with rooms, messaging, and user management.

**Features**:

- Multiple chat rooms
- User join/leave events
- Real-time messaging
- Message history
- User lists
- Interactive CLI client

**Server Architecture**:

```typescript
// Room management
const rooms = new Map<string, ChatRoom>();

// Join room endpoint
server.handle("POST", "/join", (request) => {
  const { room, username } = request.data;

  // Add user to room
  room.users.add(username);

  // Broadcast join event
  broadcastToRoom(roomId, {
    type: "event",
    event: "user_joined",
    data: { username, room: roomId, userCount: room.users.size },
  });

  return { success: true, recentMessages: room.messages.slice(-10) };
});

// Message endpoint
server.handle("POST", "/message", (request) => {
  const { message } = request.data;

  // Store message
  const chatMessage = {
    id: crypto.randomUUID(),
    username: connection.metadata.username,
    message: message.trim(),
    room: connection.metadata.room,
    timestamp: Date.now(),
  };

  room.messages.push(chatMessage);

  // Broadcast to room
  broadcastToRoom(roomId, {
    type: "event",
    event: "message",
    data: chatMessage,
  });
});
```

**Client Features**:

```typescript
// Interactive commands
/join <room> <username>  - Join a room
/rooms                   - List available rooms
/users                   - List users in current room
/history                 - Show recent messages
<message>                - Send message to current room

// Real-time message handling
client.on('message', (message) => {
  if (message.type === 'event') {
    switch (message.event) {
      case 'user_joined':
        console.log(`👋 ${message.data.username} joined`);
        break;
      case 'message':
        const time = new Date(message.data.timestamp).toLocaleTimeString();
        console.log(`[${time}] ${message.data.username}: ${message.data.message}`);
        break;
    }
  }
});
```

### 4. Secure Server (`secure-server.ts`)

**Purpose**: Demonstrates secure `burts://` connections with TLS encryption and authentication.

**Features**:

- HTTPS/WSS (TLS) encryption
- Certificate handling
- Authentication endpoints
- Protected routes
- Security headers

**Security Setup**:

```bash
# Generate self-signed certificates for testing
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
```

**Server Configuration**:

```typescript
const server = new BurtServer({
  port: 8443,
  secure: true,
  cert: "./cert.pem",
  key: "./key.pem",
  maxConnections: 500,
});

// Authentication endpoint
server.handle("POST", "/secure/auth", (request) => {
  const { username, password } = request.data;

  if (username === "admin" && password === "secret123") {
    const token = Buffer.from(`${username}:${Date.now()}`).toString("base64");
    return {
      success: true,
      token,
      user: { username, role: "admin" },
    };
  }

  throw new Error("Invalid credentials");
});

// Protected endpoint
server.handle("GET", "/secure/protected", (request) => {
  const connection = server.getConnection(request.id);

  if (!connection?.metadata.authenticated) {
    throw new Error("Authentication required");
  }

  return {
    message: "This is protected data",
    user: connection.metadata.user,
  };
});
```

## 🎯 Use Case Examples

### E-commerce Site

```typescript
// Product page with real-time inventory
server.get("/products/:id", async (ctx) => {
  const product = await getProduct(ctx.params.id);

  ctx.response.html(`
    <!DOCTYPE html>
    <html>
      <head><title>${product.name}</title></head>
      <body>
        <h1>${product.name}</h1>
        <p>Price: $${product.price}</p>
        <p id="stock">In Stock: ${product.stock}</p>
        <button onclick="addToCart(${product.id})">Add to Cart</button>
        
        <script>
          // Real-time inventory updates
          client.on('message', (msg) => {
            if (msg.event === 'inventory_update' && msg.data.productId === ${product.id}) {
              document.getElementById('stock').textContent = 
                \`In Stock: \${msg.data.stock}\`;
            }
          });
        </script>
      </body>
    </html>
  `);
});

// Shopping cart with real-time updates
server.post("/api/cart/add", (ctx) => {
  const { productId, quantity } = ctx.body;

  // Update inventory
  const newStock = updateInventory(productId, -quantity);

  // Broadcast inventory update to all clients
  server.broadcast({
    id: crypto.randomUUID(),
    type: "event",
    event: "inventory_update",
    data: { productId, stock: newStock },
    timestamp: Date.now(),
  });

  ctx.response.json({ success: true, newStock });
});
```

### Live Dashboard

```typescript
// Dashboard with real-time metrics
server.get("/dashboard", (ctx) => {
  ctx.response.html(`
    <!DOCTYPE html>
    <html>
      <head><title>Live Dashboard</title></head>
      <body>
        <h1>System Metrics</h1>
        <div id="metrics">
          <div>CPU: <span id="cpu">0%</span></div>
          <div>Memory: <span id="memory">0%</span></div>
          <div>Active Users: <span id="users">0</span></div>
        </div>
        
        <script>
          client.on('message', (msg) => {
            if (msg.event === 'metrics_update') {
              document.getElementById('cpu').textContent = msg.data.cpu + '%';
              document.getElementById('memory').textContent = msg.data.memory + '%';
              document.getElementById('users').textContent = msg.data.activeUsers;
            }
          });
        </script>
      </body>
    </html>
  `);
});

// Periodic metrics broadcast
setInterval(() => {
  const metrics = {
    cpu: Math.floor(Math.random() * 100),
    memory: Math.floor(Math.random() * 100),
    activeUsers: server.getConnections().length,
  };

  server.broadcast({
    id: crypto.randomUUID(),
    type: "event",
    event: "metrics_update",
    data: metrics,
    timestamp: Date.now(),
  });
}, 1000);
```

### Collaborative Editor

```typescript
// Document collaboration
server.post("/api/documents/:id/edit", (ctx) => {
  const { id } = ctx.params;
  const { operation, userId } = ctx.body;

  // Apply operation to document
  const document = applyOperation(id, operation);

  // Broadcast change to all collaborators
  server.broadcast(
    {
      id: crypto.randomUUID(),
      type: "event",
      event: "document_change",
      data: {
        documentId: id,
        operation,
        userId,
        version: document.version,
      },
      timestamp: Date.now(),
    },
    [ctx.connection.id]
  ); // Exclude sender

  ctx.response.json({ success: true, version: document.version });
});

// Client-side collaborative editing
client.on("message", (msg) => {
  if (msg.event === "document_change") {
    // Apply remote operation to local document
    applyRemoteOperation(msg.data.operation);
    updateEditor();
  }
});
```

## 🔧 Development Tips

### 1. Debugging

Enable detailed logging:

```typescript
// Server logging middleware
server.use(async (ctx, next) => {
  const start = Date.now();
  console.log(`→ ${ctx.request.method} ${ctx.request.url}`);

  await next();

  const duration = Date.now() - start;
  const status = ctx.response.status || 200;
  console.log(
    `← ${status} ${ctx.request.method} ${ctx.request.url} (${duration}ms)`
  );
});

// Client debugging
client.on("message", (message) => {
  console.log("📨 Received:", message);
});

client.on("error", (error) => {
  console.error("❌ Error:", error);
});
```

### 2. Error Handling

Comprehensive error handling:

```typescript
// Server error handling
server.use(async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    console.error("Server error:", error);

    if (!ctx.response.sent) {
      ctx.response.status(500).json({
        error: "Internal Server Error",
        message: error.message,
        timestamp: Date.now(),
      });
    }
  }
});

// Client error handling with retry
async function makeRequestWithRetry(method, url, data, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await client.request(method, url, data);
    } catch (error) {
      if (attempt === maxRetries) throw error;

      console.log(`Attempt ${attempt} failed, retrying...`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
}
```

### 3. Performance Optimization

```typescript
// Connection pooling
const connectionPool = new Map();

server.on("connection", (connection) => {
  connectionPool.set(connection.id, {
    connection,
    lastActivity: Date.now(),
    requestCount: 0,
  });
});

// Rate limiting
const rateLimiter = new Map();

server.use(async (ctx, next) => {
  const clientId = ctx.connection.id;
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxRequests = 100;

  if (!rateLimiter.has(clientId)) {
    rateLimiter.set(clientId, { count: 0, resetTime: now + windowMs });
  }

  const limit = rateLimiter.get(clientId);

  if (now > limit.resetTime) {
    limit.count = 0;
    limit.resetTime = now + windowMs;
  }

  if (limit.count >= maxRequests) {
    ctx.response.status(429).json({ error: "Too Many Requests" });
    return;
  }

  limit.count++;
  await next();
});
```

## 🚀 Running the Examples

### Prerequisites

```bash
# Install Bun (if not already installed)
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install
```

### Basic Examples

```bash
# Terminal 1: Start basic server
bun examples/basic-server.ts

# Terminal 2: Run basic client
bun examples/basic-client.ts
```

### Chat Example

```bash
# Terminal 1: Start chat server
bun examples/chat-server.ts

# Terminal 2: Start first chat client
bun examples/chat-client.ts

# Terminal 3: Start second chat client
bun examples/chat-client.ts
```

### HTTP Example

```bash
# Start HTTP-like server
bun examples/http-server.ts

# Open burt://localhost:3000 in a Burt-compatible browser
# Or test with curl (HTTP fallback):
curl http://localhost:3000
```

### Secure Example

```bash
# Generate certificates (first time only)
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"

# Start secure server
bun examples/secure-server.ts

# Test with curl (ignore certificate warnings for self-signed)
curl -k https://localhost:8443
```

## 📚 Next Steps

1. **Study the Examples**: Start with `basic-server.ts` and `basic-client.ts`
2. **Build Your Own**: Use the examples as templates for your applications
3. **Read the Docs**: Check out `../README.md` and `../PROTOCOL.md`
4. **Join the Community**: Contribute examples and improvements

## 🤝 Contributing Examples

We welcome new examples! Please:

1. Follow the existing code style
2. Include comprehensive comments
3. Add error handling
4. Update this README
5. Test thoroughly

**Example ideas we'd love to see**:

- Gaming server/client
- File upload/download
- Video streaming
- IoT device communication
- Microservices communication
- Load balancer
- Proxy server

---

**Happy coding with Burt Protocol!** 🚀
