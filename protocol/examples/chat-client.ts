#!/usr/bin/env bun
/**
 * Chat Application Client Example
 * 
 * Run with: bun examples/chat-client.ts
 */

import { BurtClient } from '../src/index.js';

const client = new BurtClient('burt://localhost:3001', {
  reconnect: true,
  reconnectInterval: 2000,
  maxReconnectAttempts: 5
});

let currentRoom: string | null = null;
let username: string | null = null;

// Connection events
client.on('connect', () => {
  console.log('✅ Connected to Burt Chat Server!');
});

client.on('disconnect', (code, reason) => {
  console.log(`❌ Disconnected: ${code} - ${reason}`);
});

client.on('error', (error) => {
  console.error('❌ Client error:', error.message);
});

// Message events
client.on('message', (message) => {
  if (message.type === 'event') {
    switch (message.event) {
      case 'welcome':
        console.log('\n🎉 ' + message.data.message);
        console.log('📋 Available rooms:');
        message.data.availableRooms.forEach((room: any) => {
          console.log(`   - ${room.name} (${room.userCount} users)`);
        });
        console.log('\n💡 Type commands to interact:');
        showHelp();
        break;
        
      case 'user_joined':
        if (message.data.room === currentRoom) {
          console.log(`👋 ${message.data.username} joined the room (${message.data.userCount} users total)`);
        }
        break;
        
      case 'user_left':
        if (message.data.room === currentRoom) {
          console.log(`👋 ${message.data.username} left the room (${message.data.userCount} users total)`);
        }
        break;
        
      case 'message':
        if (message.data.room === currentRoom) {
          const time = new Date(message.data.timestamp).toLocaleTimeString();
          console.log(`[${time}] ${message.data.username}: ${message.data.message}`);
        }
        break;
    }
  }
});

function showHelp() {
  console.log('   /join <room> <username>  - Join a room');
  console.log('   /rooms                   - List available rooms');
  console.log('   /users                   - List users in current room');
  console.log('   /history                 - Show recent messages');
  console.log('   /help                    - Show this help');
  console.log('   /quit                    - Exit the chat');
  console.log('   <message>                - Send message to current room');
}

async function handleCommand(input: string) {
  const trimmed = input.trim();
  
  if (trimmed.startsWith('/')) {
    const [command, ...args] = trimmed.slice(1).split(' ');
    
    switch (command) {
      case 'help':
        showHelp();
        break;
        
      case 'quit':
        console.log('👋 Goodbye!');
        client.disconnect();
        process.exit(0);
        break;
        
      case 'join':
        if (args.length < 2) {
          console.log('❌ Usage: /join <room> <username>');
          break;
        }
        
        const [room, user] = args;
        try {
          const response = await client.request('POST', '/join', {
            room,
            username: user
          });
          
          currentRoom = room;
          username = user;
          
          console.log(`✅ Joined room: ${response.room.name} (${response.room.userCount} users)`);
          
          if (response.recentMessages.length > 0) {
            console.log('\n📜 Recent messages:');
            response.recentMessages.forEach((msg: any) => {
              const time = new Date(msg.timestamp).toLocaleTimeString();
              console.log(`[${time}] ${msg.username}: ${msg.message}`);
            });
          }
          
          console.log('\n💬 You can now send messages or use commands:');
          
        } catch (error) {
          console.log(`❌ Failed to join room: ${error.message}`);
        }
        break;
        
      case 'rooms':
        try {
          const rooms = await client.request('GET', '/rooms');
          console.log('\n📋 Available rooms:');
          rooms.forEach((room: any) => {
            const current = room.id === currentRoom ? ' (current)' : '';
            console.log(`   - ${room.name}: ${room.userCount} users, ${room.messageCount} messages${current}`);
          });
        } catch (error) {
          console.log(`❌ Failed to get rooms: ${error.message}`);
        }
        break;
        
      case 'users':
        if (!currentRoom) {
          console.log('❌ You must join a room first');
          break;
        }
        
        try {
          const users = await client.request('GET', `/rooms/${currentRoom}/users`);
          console.log(`\n👥 Users in ${currentRoom}:`);
          users.forEach((user: string) => {
            const current = user === username ? ' (you)' : '';
            console.log(`   - ${user}${current}`);
          });
        } catch (error) {
          console.log(`❌ Failed to get users: ${error.message}`);
        }
        break;
        
      case 'history':
        if (!currentRoom) {
          console.log('❌ You must join a room first');
          break;
        }
        
        try {
          const messages = await client.request('GET', `/rooms/${currentRoom}/messages`);
          console.log(`\n📜 Recent messages in ${currentRoom}:`);
          messages.forEach((msg: any) => {
            const time = new Date(msg.timestamp).toLocaleTimeString();
            console.log(`[${time}] ${msg.username}: ${msg.message}`);
          });
        } catch (error) {
          console.log(`❌ Failed to get messages: ${error.message}`);
        }
        break;
        
      default:
        console.log(`❌ Unknown command: ${command}`);
        console.log('💡 Type /help for available commands');
    }
  } else {
    // Send message
    if (!currentRoom) {
      console.log('❌ You must join a room first. Use: /join <room> <username>');
      return;
    }
    
    if (trimmed.length === 0) {
      return;
    }
    
    try {
      await client.request('POST', '/message', {
        message: trimmed
      });
    } catch (error) {
      console.log(`❌ Failed to send message: ${error.message}`);
    }
  }
}

async function startChat() {
  try {
    console.log('🔌 Connecting to Burt Chat Server...');
    await client.connect();
    
    // Set up input handling
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (data) => {
      const input = data.toString().trim();
      handleCommand(input);
    });
    
    // Handle exit
    process.on('SIGINT', () => {
      console.log('\n👋 Disconnecting...');
      client.disconnect();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Failed to connect:', error.message);
    process.exit(1);
  }
}

// Start the chat client
startChat();
