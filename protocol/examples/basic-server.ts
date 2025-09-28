#!/usr/bin/env bun
/**
 * Basic Burt Protocol Server Example
 *
 * Run with: bun examples/basic-server.ts
 */

import { BurtServer } from "../src/index.js";

const server = new BurtServer({
  port: 3000,
  host: "0.0.0.0",
});

// Middleware example - logging
server.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const duration = Date.now() - start;
  console.log(`${ctx.request.method} ${ctx.request.url} - ${duration}ms`);
});

// Serve HTML homepage
server.get("/", (ctx) => {
  ctx.response.html(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Burt Protocol Server</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { color: #2563eb; }
          .endpoint { background: #f3f4f6; padding: 10px; margin: 5px 0; border-radius: 5px; }
        </style>
      </head>
      <body>
        <h1 class="header">🚀 Welcome to Burt Protocol Server!</h1>
        <p>This page was served via <strong>burt://</strong> protocol</p>
        
        <h2>Available Endpoints:</h2>
        <div class="endpoint"><strong>GET /ping</strong> - Simple ping/pong</div>
        <div class="endpoint"><strong>GET /users/:id</strong> - Get user by ID</div>
        <div class="endpoint"><strong>POST /users</strong> - Create new user</div>
        <div class="endpoint"><strong>GET /error</strong> - Test error handling</div>
        
        <p>Server running on: <code>burt://localhost:3000</code></p>
      </body>
    </html>
  `);
});

// Simple GET handler
server.get("/ping", (ctx) => {
  ctx.response.json({
    message: "pong",
    timestamp: Date.now(),
    server: "Burt Protocol Server v1.0",
  });
});

// GET handler with path parameter
server.get("/users/:id", (ctx) => {
  const userId = ctx.params.id;
  ctx.response.json({
    id: userId,
    name: `User ${userId}`,
    email: `user${userId}@example.com`,
    createdAt: new Date().toISOString(),
  });
});

// POST handler with data
server.post("/users", (ctx) => {
  const userData = ctx.body;
  const newUser = {
    id: Math.floor(Math.random() * 1000),
    ...userData,
    createdAt: new Date().toISOString(),
  };

  console.log("Created user:", newUser);

  // Broadcast user creation event
  const userCreatedEvent = {
    id: crypto.randomUUID(),
    type: "event" as const,
    event: "user_created",
    data: newUser,
    timestamp: Date.now(),
  };

  server.broadcast(userCreatedEvent);

  ctx.response.status(201);
  ctx.response.json(newUser);
});

// Error handler example
server.get("/error", (ctx) => {
  ctx.response.status(500);
  ctx.response.json({ error: "This is a test error" });
});

// Connection events
server.on("connection", (connection) => {
  console.log(`✅ Client connected: ${connection.id}`);
  console.log(`   Remote: ${connection.metadata.remoteAddress}`);
  console.log(`   User-Agent: ${connection.metadata.userAgent}`);

  // Send welcome message
  const welcomeEvent = {
    id: crypto.randomUUID(),
    type: "event" as const,
    event: "welcome",
    data: {
      message: "Welcome to the Burt Protocol Server!",
      connectionId: connection.id,
      serverTime: new Date().toISOString(),
    },
    timestamp: Date.now(),
  };

  connection.send(welcomeEvent);
});

server.on("disconnect", (connection, code, reason) => {
  console.log(`❌ Client disconnected: ${connection.id}`);
  console.log(`   Code: ${code}, Reason: ${reason}`);
});

server.on("message", (message, connection) => {
  console.log(`📨 Message from ${connection.id}:`, {
    type: message.type,
    method: "method" in message ? message.method : undefined,
    path: "path" in message ? message.path : undefined,
    event: "event" in message ? message.event : undefined,
  });
});

server.on("error", (error) => {
  console.error("❌ Server error:", error);
});

// Start server
try {
  await server.start();
  const info = server.getInfo();

  console.log("🚀 Burt Protocol Server started!");
  console.log(`   URL: burt://${info.host}:${info.port}`);
  console.log(`   Max Connections: ${info.maxConnections}`);
  console.log(`   Secure: ${info.secure ? "Yes (burts://)" : "No (burt://)"}`);
  console.log("\n📋 Available endpoints:");
  console.log("   GET  /ping           - Simple ping/pong");
  console.log("   GET  /users/:id      - Get user by ID");
  console.log("   POST /users          - Create new user");
  console.log("   GET  /error          - Test error handling");
  console.log("\n💡 Connect with: bun examples/basic-client.ts");
} catch (error) {
  console.error("❌ Failed to start server:", error);
  process.exit(1);
}
