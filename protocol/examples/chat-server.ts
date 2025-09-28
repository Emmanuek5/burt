#!/usr/bin/env bun
/**
 * Chat Application Server Example
 *
 * Run with: bun examples/chat-server.ts
 */

import { BurtServer } from "../src/index.js";
import type { BurtConnection } from "../src/index.js";

interface ChatRoom {
  id: string;
  name: string;
  users: Set<string>;
  messages: ChatMessage[];
}

interface ChatMessage {
  id: string;
  username: string;
  message: string;
  room: string;
  timestamp: number;
}

interface UserConnection extends BurtConnection {
  metadata: BurtConnection["metadata"] & {
    username?: string;
    room?: string;
  };
}

const server = new BurtServer({ port: 3001 });
const rooms = new Map<string, ChatRoom>();

// Initialize default rooms
rooms.set("general", {
  id: "general",
  name: "General",
  users: new Set(),
  messages: [],
});

rooms.set("random", {
  id: "random",
  name: "Random",
  users: new Set(),
  messages: [],
});

// Get available rooms
server.get("/rooms", (ctx) => {
  ctx.response.json(
    Array.from(rooms.values()).map((room) => ({
      id: room.id,
      name: room.name,
      userCount: room.users.size,
      messageCount: room.messages.length,
    }))
  );
});

// Join a room
server.post("/join", (ctx) => {
  const { room: roomId, username } = ctx.body;
  const connection = server.getConnection(ctx.request.id) as UserConnection;

  if (!connection) {
    throw new Error("Connection not found");
  }

  if (!roomId || !username) {
    throw new Error("Room ID and username are required");
  }

  const room = rooms.get(roomId);
  if (!room) {
    throw new Error("Room not found");
  }

  // Leave previous room if any
  if (connection.metadata.room && connection.metadata.username) {
    const prevRoom = rooms.get(connection.metadata.room);
    if (prevRoom) {
      prevRoom.users.delete(connection.metadata.username);

      // Notify previous room about user leaving
      const leaveEvent = {
        id: crypto.randomUUID(),
        type: "event" as const,
        event: "user_left",
        data: {
          username: connection.metadata.username,
          room: connection.metadata.room,
          userCount: prevRoom.users.size,
        },
        timestamp: Date.now(),
      };

      broadcastToRoom(connection.metadata.room, leaveEvent, [connection.id]);
    }
  }

  // Join new room
  connection.metadata.room = roomId;
  connection.metadata.username = username;
  room.users.add(username);

  // Notify room about new user
  const joinEvent = {
    id: crypto.randomUUID(),
    type: "event" as const,
    event: "user_joined",
    data: {
      username,
      room: roomId,
      userCount: room.users.size,
    },
    timestamp: Date.now(),
  };

  broadcastToRoom(roomId, joinEvent, [connection.id]);

  return {
    success: true,
    room: {
      id: room.id,
      name: room.name,
      userCount: room.users.size,
    },
    recentMessages: room.messages.slice(-10), // Last 10 messages
  };
});

// Send message to room
server.handle("POST", "/message", (request) => {
  const { message: messageText } = request.data;
  const connection = server.getConnection(request.id) as UserConnection;

  if (!connection) {
    throw new Error("Connection not found");
  }

  const { room: roomId, username } = connection.metadata;

  if (!roomId || !username) {
    throw new Error("You must join a room first");
  }

  if (!messageText || messageText.trim().length === 0) {
    throw new Error("Message cannot be empty");
  }

  const room = rooms.get(roomId);
  if (!room) {
    throw new Error("Room not found");
  }

  // Create message
  const chatMessage: ChatMessage = {
    id: crypto.randomUUID(),
    username,
    message: messageText.trim(),
    room: roomId,
    timestamp: Date.now(),
  };

  // Store message
  room.messages.push(chatMessage);

  // Keep only last 100 messages per room
  if (room.messages.length > 100) {
    room.messages = room.messages.slice(-100);
  }

  // Broadcast message to room
  const messageEvent = {
    id: crypto.randomUUID(),
    type: "event" as const,
    event: "message",
    data: chatMessage,
    timestamp: Date.now(),
  };

  broadcastToRoom(roomId, messageEvent);

  return { success: true, messageId: chatMessage.id };
});

// Get room users
server.handle("GET", "/rooms/:id/users", (request) => {
  const roomId = request.path.split("/")[2];
  const room = rooms.get(roomId);

  if (!room) {
    throw new Error("Room not found");
  }

  return Array.from(room.users);
});

// Get room messages
server.handle("GET", "/rooms/:id/messages", (request) => {
  const roomId = request.path.split("/")[2];
  const room = rooms.get(roomId);

  if (!room) {
    throw new Error("Room not found");
  }

  return room.messages.slice(-50); // Last 50 messages
});

// Helper function to broadcast to room
function broadcastToRoom(roomId: string, message: any, exclude: string[] = []) {
  const connections = server.getConnections() as UserConnection[];

  for (const connection of connections) {
    if (
      connection.metadata.room === roomId &&
      !exclude.includes(connection.id)
    ) {
      connection.send(message);
    }
  }
}

// Connection events
server.on("connection", (connection: UserConnection) => {
  console.log(`✅ Client connected: ${connection.id}`);

  // Send welcome message
  const welcomeEvent = {
    id: crypto.randomUUID(),
    type: "event" as const,
    event: "welcome",
    data: {
      message: "Welcome to Burt Chat!",
      availableRooms: Array.from(rooms.values()).map((room) => ({
        id: room.id,
        name: room.name,
        userCount: room.users.size,
      })),
    },
    timestamp: Date.now(),
  };

  connection.send(welcomeEvent);
});

server.on("disconnect", (connection: UserConnection, code, reason) => {
  console.log(`❌ Client disconnected: ${connection.id}`);

  // Remove user from room
  if (connection.metadata.room && connection.metadata.username) {
    const room = rooms.get(connection.metadata.room);
    if (room) {
      room.users.delete(connection.metadata.username);

      // Notify room about user leaving
      const leaveEvent = {
        id: crypto.randomUUID(),
        type: "event" as const,
        event: "user_left",
        data: {
          username: connection.metadata.username,
          room: connection.metadata.room,
          userCount: room.users.size,
        },
        timestamp: Date.now(),
      };

      broadcastToRoom(connection.metadata.room, leaveEvent, [connection.id]);
    }
  }
});

// Start server
try {
  await server.start();
  const info = server.getInfo();

  console.log("💬 Burt Chat Server started!");
  console.log(`   URL: burt://${info.host}:${info.port}`);
  console.log(`   Rooms: ${Array.from(rooms.keys()).join(", ")}`);
  console.log("\n📋 Available endpoints:");
  console.log("   GET  /rooms              - List all rooms");
  console.log("   POST /join               - Join a room");
  console.log("   POST /message            - Send message");
  console.log("   GET  /rooms/:id/users    - Get room users");
  console.log("   GET  /rooms/:id/messages - Get room messages");
  console.log("\n💡 Connect with: bun examples/chat-client.ts");
} catch (error) {
  console.error("❌ Failed to start chat server:", error);
  process.exit(1);
}
