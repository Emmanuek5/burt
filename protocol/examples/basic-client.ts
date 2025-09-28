#!/usr/bin/env bun
/**
 * Basic Burt Protocol Client Example
 *
 * Run with: bun examples/basic-client.ts
 */

import { BurtClient } from "../src/index.js";

const client = new BurtClient("burt://localhost:3000", {
  reconnect: true,
  reconnectInterval: 2000,
  maxReconnectAttempts: 5,
  heartbeat: true,
  timeout: 5000,
});

// Connection events
client.on("connect", () => {
  console.log("✅ Connected to Burt server!");
});

client.on("disconnect", (code, reason) => {
  console.log(`❌ Disconnected: ${code} - ${reason}`);
});

client.on("reconnect", (attempt) => {
  console.log(`🔄 Reconnection attempt ${attempt}...`);
});

client.on("error", (error) => {
  console.error("❌ Client error:", error.message);
});

// Message events
client.on("message", (message) => {
  if (message.type === "event") {
    const eventMessage = message as any; // Type assertion for event messages
    console.log(`📢 Event received: ${eventMessage.event}`, eventMessage.data);
  }
});

async function runExamples() {
  try {
    // Connect to server
    console.log("🔌 Connecting to burt://localhost:3000...");
    await client.connect();

    console.log("\n🧪 Running API examples...\n");

    // Example 0: Get homepage
    console.log("0️⃣ Getting homepage...");
    const homepage = await client.get("/");
    console.log(
      "   Homepage received (HTML length):",
      homepage.length,
      "characters"
    );

    // Example 1: Simple ping
    console.log("\n1️⃣ Testing ping endpoint...");
    const pingResponse = await client.get("/ping");
    console.log("   Response:", pingResponse);

    // Example 2: Get user
    console.log("\n2️⃣ Getting user by ID...");
    const user = await client.get("/users/123");
    console.log("   User:", user);

    // Example 3: Create user
    console.log("\n3️⃣ Creating new user...");
    const newUser = await client.post("/users", {
      name: "Alice Johnson",
      email: "alice@example.com",
      role: "developer",
    });
    console.log("   Created user:", newUser);

    // Example 4: Error handling
    console.log("\n4️⃣ Testing error handling...");
    try {
      await client.get("/error");
    } catch (error) {
      console.log("   ✅ Error caught successfully:", (error as Error).message);
    }

    // Example 5: Send custom event
    console.log("\n5️⃣ Sending custom event...");
    client.sendEvent("client_action", {
      action: "button_click",
      button: "subscribe",
      timestamp: Date.now(),
    });

    console.log("\n✅ All examples completed!");
    console.log("💡 Keep the client running to see real-time events...");
    console.log("   Press Ctrl+C to exit");

    // Keep client alive to receive events
    process.on("SIGINT", () => {
      console.log("\n👋 Disconnecting...");
      client.disconnect();
      process.exit(0);
    });
  } catch (error) {
    console.error("❌ Example failed:", (error as Error).message);
    process.exit(1);
  }
}

// Run examples
runExamples();
