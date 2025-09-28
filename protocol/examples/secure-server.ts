#!/usr/bin/env bun
/**
 * Secure Burt Protocol Server Example (burts://)
 * 
 * This example shows how to create a secure server with TLS certificates.
 * You'll need to generate SSL certificates first.
 * 
 * Generate self-signed certificates for testing:
 * 
 * openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes \
 *   -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
 * 
 * Run with: bun examples/secure-server.ts
 */

import { BurtServer } from '../src/index.js';
import { existsSync } from 'fs';

// Check for certificates
const certPath = './cert.pem';
const keyPath = './key.pem';

if (!existsSync(certPath) || !existsSync(keyPath)) {
  console.error('❌ SSL certificates not found!');
  console.log('\n📋 To generate self-signed certificates for testing:');
  console.log('openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes \\');
  console.log('  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"');
  console.log('\n💡 For production, use certificates from a trusted CA.');
  process.exit(1);
}

const server = new BurtServer({
  port: 8443,
  host: '0.0.0.0',
  secure: true,
  cert: certPath,
  key: keyPath,
  maxConnections: 500
});

// Secure API endpoints
server.handle('GET', '/secure/ping', () => {
  return {
    message: 'Secure pong!',
    timestamp: Date.now(),
    secure: true,
    protocol: 'burts://'
  };
});

server.handle('POST', '/secure/auth', (request) => {
  const { username, password } = request.data;
  
  // Simple authentication example (use proper auth in production!)
  if (username === 'admin' && password === 'secret123') {
    const token = Buffer.from(`${username}:${Date.now()}`).toString('base64');
    
    return {
      success: true,
      token,
      user: {
        username,
        role: 'admin',
        permissions: ['read', 'write', 'admin']
      }
    };
  }
  
  throw new Error('Invalid credentials');
});

server.handle('GET', '/secure/protected', (request) => {
  // In a real app, you'd validate the token from headers
  const connection = server.getConnection(request.id);
  
  if (!connection?.metadata.authenticated) {
    throw new Error('Authentication required');
  }
  
  return {
    message: 'This is protected data',
    user: connection.metadata.user,
    timestamp: Date.now()
  };
});

// Enhanced connection handling with authentication
server.on('connection', (connection) => {
  console.log(`🔒 Secure client connected: ${connection.id}`);
  console.log(`   Remote: ${connection.metadata.remoteAddress}`);
  console.log(`   TLS: Yes`);
  
  // Initialize authentication state
  connection.metadata.authenticated = false;
  connection.metadata.user = null;
  
  // Send secure welcome message
  const welcomeEvent = {
    id: crypto.randomUUID(),
    type: 'event' as const,
    event: 'secure_welcome',
    data: {
      message: 'Welcome to the secure Burt server!',
      protocol: 'burts://',
      encryption: 'TLS',
      connectionId: connection.id,
      serverTime: new Date().toISOString()
    },
    timestamp: Date.now()
  };
  
  connection.send(welcomeEvent);
});

server.on('message', (message, connection) => {
  // Handle authentication messages
  if (message.type === 'request' && message.path === '/secure/auth') {
    // This will be handled by the route handler, but we can add logging
    console.log(`🔐 Authentication attempt from ${connection.id}`);
  }
});

server.on('disconnect', (connection, code, reason) => {
  console.log(`🔒 Secure client disconnected: ${connection.id}`);
  console.log(`   Code: ${code}, Reason: ${reason}`);
});

server.on('error', (error) => {
  console.error('❌ Secure server error:', error);
});

// Start secure server
try {
  await server.start();
  const info = server.getInfo();
  
  console.log('🔒 Secure Burt Protocol Server started!');
  console.log(`   URL: burts://${info.host}:${info.port}`);
  console.log(`   TLS: Enabled`);
  console.log(`   Certificate: ${certPath}`);
  console.log(`   Max Connections: ${info.maxConnections}`);
  console.log('\n📋 Available secure endpoints:');
  console.log('   GET  /secure/ping       - Secure ping/pong');
  console.log('   POST /secure/auth       - Authenticate user');
  console.log('   GET  /secure/protected  - Protected resource');
  console.log('\n⚠️  Note: Using self-signed certificates will show security warnings.');
  console.log('   For production, use certificates from a trusted CA.');
  console.log('\n💡 Test with: curl -k https://localhost:8443 (HTTP fallback)');
  console.log('   Or connect with a burts:// client');
  
} catch (error) {
  console.error('❌ Failed to start secure server:', error);
  process.exit(1);
}
