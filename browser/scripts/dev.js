#!/usr/bin/env node

/**
 * Development script for Burt Browser
 * This script starts the development server and Electron app
 */

const { spawn } = require("child_process");
const path = require("path");

// Kill any existing processes on common ports
const killPort = (port) => {
  const isWin = process.platform === "win32";
  const cmd = isWin ? "netstat" : "lsof";
  const args = isWin ? ["-ano"] : ["-ti", `:${port}`];

  const proc = spawn(cmd, args, { stdio: "pipe" });

  proc.stdout.on("data", (data) => {
    if (isWin) {
      // Windows netstat parsing
      const lines = data.toString().split("\n");
      lines.forEach((line) => {
        if (line.includes(`:${port} `) && line.includes("LISTENING")) {
          const parts = line.trim().split(/\s+/);
          const pid = parts[parts.length - 1];
          if (pid && !isNaN(pid)) {
            spawn("taskkill", ["/F", "/PID", pid], { stdio: "ignore" });
          }
        }
      });
    } else {
      // Unix lsof parsing
      const pids = data.toString().trim().split("\n");
      pids.forEach((pid) => {
        if (pid && !isNaN(pid)) {
          spawn("kill", ["-9", pid], { stdio: "ignore" });
        }
      });
    }
  });
};

// Kill processes on development ports
[3000, 3001, 3002].forEach(killPort);

// Wait a bit for processes to die
setTimeout(() => {
  console.log("🚀 Starting Burt Browser development...");

  // Start the development process
  const proc = spawn("npm", ["run", "dev"], {
    stdio: "inherit",
    shell: true,
    cwd: path.dirname(__dirname),
  });

  proc.on("exit", (code) => {
    console.log(`Development server exited with code ${code}`);
    process.exit(code);
  });

  // Handle Ctrl+C
  process.on("SIGINT", () => {
    console.log("\n🛑 Stopping development server...");
    proc.kill("SIGINT");
  });
}, 1000);





