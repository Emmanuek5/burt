#!/usr/bin/env bun
/**
 * HTTP-like Burt Protocol Server Example
 * 
 * This demonstrates how Burt Protocol can replace HTTP
 * 
 * Run with: bun examples/http-server.ts
 */

import { BurtServer } from '../src/index.js';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const server = new BurtServer({ port: 3000 });

// Serve HTML page
server.get('/', (ctx) => {
  ctx.response.html(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Burt Protocol Demo</title>
      <link rel="stylesheet" href="/style.css">
    </head>
    <body>
      <h1>Welcome to Burt Protocol!</h1>
      <p>This page was served via <code>burt://</code> protocol!</p>
      
      <h2>Features:</h2>
      <ul>
        <li>✅ HTTP-like requests and responses</li>
        <li>✅ Persistent WebSocket connection</li>
        <li>✅ Real-time events</li>
        <li>✅ All HTTP methods supported</li>
        <li>✅ Static file serving</li>
      </ul>
      
      <h2>API Examples:</h2>
      <button onclick="testAPI()">Test API</button>
      <button onclick="testRealtime()">Test Real-time</button>
      
      <div id="output"></div>
      
      <script src="/script.js"></script>
    </body>
    </html>
  `);
});

// Serve CSS
server.get('/style.css', (ctx) => {
  ctx.response
    .header('Content-Type', 'text/css')
    .text(`
      body {
        font-family: Arial, sans-serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 20px;
        background: #f5f5f5;
      }
      
      h1 {
        color: #2c3e50;
        border-bottom: 2px solid #3498db;
        padding-bottom: 10px;
      }
      
      button {
        background: #3498db;
        color: white;
        border: none;
        padding: 10px 20px;
        margin: 5px;
        border-radius: 5px;
        cursor: pointer;
      }
      
      button:hover {
        background: #2980b9;
      }
      
      #output {
        background: white;
        border: 1px solid #ddd;
        padding: 15px;
        margin-top: 20px;
        border-radius: 5px;
        min-height: 100px;
      }
      
      code {
        background: #ecf0f1;
        padding: 2px 5px;
        border-radius: 3px;
      }
    `);
});

// Serve JavaScript
server.get('/script.js', (ctx) => {
  ctx.response
    .header('Content-Type', 'text/javascript')
    .text(`
      // This would be the Burt Protocol client in a real browser
      const output = document.getElementById('output');
      
      function log(message) {
        output.innerHTML += '<p>' + message + '</p>';
      }
      
      function testAPI() {
        log('🧪 Testing API endpoints...');
        
        // In a real Burt browser, these would be Burt Protocol requests
        fetch('/api/users')
          .then(r => r.json())
          .then(data => {
            log('✅ GET /api/users: ' + JSON.stringify(data));
          })
          .catch(e => log('❌ Error: ' + e.message));
          
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Alice', email: 'alice@example.com' })
        })
          .then(r => r.json())
          .then(data => {
            log('✅ POST /api/users: ' + JSON.stringify(data));
          })
          .catch(e => log('❌ Error: ' + e.message));
      }
      
      function testRealtime() {
        log('🔄 Testing real-time events...');
        log('💡 In a real Burt browser, you would receive live events!');
        
        // Simulate real-time event
        setTimeout(() => {
          log('📡 Real-time event: User "Bob" came online');
        }, 1000);
      }
      
      log('🚀 Burt Protocol client loaded!');
      log('💡 This page was served entirely via burt:// protocol');
    `);
});

// REST API endpoints
server.get('/api/users', (ctx) => {
  ctx.response.json([
    { id: 1, name: 'John Doe', email: 'john@example.com' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
  ]);
});

server.get('/api/users/:id', (ctx) => {
  const id = parseInt(ctx.params.id);
  
  if (isNaN(id)) {
    ctx.response.status(400).json({
      error: 'Bad Request',
      message: 'Invalid user ID'
    });
    return;
  }
  
  const user = {
    id,
    name: \`User \${id}\`,
    email: \`user\${id}@example.com\`,
    profile: {
      bio: 'A Burt Protocol user',
      joinDate: new Date().toISOString()
    }
  };
  
  ctx.response.json(user);
});

server.post('/api/users', (ctx) => {
  const userData = ctx.body;
  
  if (!userData.name || !userData.email) {
    ctx.response.status(400).json({
      error: 'Bad Request',
      message: 'Name and email are required'
    });
    return;
  }
  
  const newUser = {
    id: Math.floor(Math.random() * 1000),
    ...userData,
    createdAt: new Date().toISOString()
  };
  
  // Broadcast real-time event
  server.broadcast({
    id: crypto.randomUUID(),
    type: 'event',
    event: 'user_created',
    data: newUser,
    timestamp: Date.now()
  });
  
  ctx.response.status(201).json(newUser);
});

server.put('/api/users/:id', (ctx) => {
  const id = parseInt(ctx.params.id);
  const userData = ctx.body;
  
  const updatedUser = {
    id,
    ...userData,
    updatedAt: new Date().toISOString()
  };
  
  ctx.response.json(updatedUser);
});

server.delete('/api/users/:id', (ctx) => {
  const id = parseInt(ctx.params.id);
  
  ctx.response.status(204).end();
});

// File upload example
server.post('/api/upload', (ctx) => {
  // In a real implementation, you'd handle file uploads here
  ctx.response.json({
    message: 'File upload endpoint',
    contentType: ctx.headers['content-type'],
    size: ctx.body ? JSON.stringify(ctx.body).length : 0
  });
});

// Error handling example
server.get('/api/error', (ctx) => {
  throw new Error('This is a test error');
});

// 404 handler (this would be automatic in the real implementation)
server.get('*', (ctx) => {
  ctx.response.status(404).html(\`
    <!DOCTYPE html>
    <html>
    <head>
      <title>404 - Not Found</title>
    </head>
    <body>
      <h1>404 - Page Not Found</h1>
      <p>The page <code>\${ctx.request.url}</code> was not found.</p>
      <a href="/">← Back to Home</a>
    </body>
    </html>
  \`);
});

// Middleware example
server.use(async (ctx, next) => {
  const start = Date.now();
  
  console.log(\`\${ctx.request.method} \${ctx.request.url}\`);
  
  await next();
  
  const duration = Date.now() - start;
  console.log(\`  → \${ctx.response.status || 200} (\${duration}ms)\`);
});

// CORS middleware
server.use(async (ctx, next) => {
  ctx.response.header('Access-Control-Allow-Origin', '*');
  ctx.response.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  ctx.response.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (ctx.request.method === 'OPTIONS') {
    ctx.response.status(204).end();
    return;
  }
  
  await next();
});

// Start server
try {
  await server.start();
  const info = server.getInfo();
  
  console.log('🌐 Burt Protocol HTTP Server started!');
  console.log(\`   URL: burt://\${info.host}:\${info.port}\`);
  console.log('');
  console.log('📋 Available endpoints:');
  console.log('   GET  /                    - HTML home page');
  console.log('   GET  /style.css           - CSS stylesheet');
  console.log('   GET  /script.js           - JavaScript file');
  console.log('   GET  /api/users           - List users');
  console.log('   GET  /api/users/:id       - Get user by ID');
  console.log('   POST /api/users           - Create user');
  console.log('   PUT  /api/users/:id       - Update user');
  console.log('   DELETE /api/users/:id     - Delete user');
  console.log('   POST /api/upload          - File upload');
  console.log('   GET  /api/error           - Test error');
  console.log('');
  console.log('💡 This demonstrates how Burt Protocol can completely replace HTTP!');
  console.log('   - Serves HTML, CSS, JS like a web server');
  console.log('   - Provides REST APIs like HTTP');
  console.log('   - Supports all HTTP methods and status codes');
  console.log('   - Adds real-time events on top');
  console.log('');
  console.log('🌐 Open burt://localhost:3000 in a Burt-compatible browser');
  console.log('   (or test with: bun examples/http-client.ts)');
  
} catch (error) {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
}
