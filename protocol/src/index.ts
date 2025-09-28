/**
 * Burt Protocol - Main Entry Point
 */

import { BurtClient } from "./client/index.js";
import { BurtMessageHandler } from "./message.js";
import { BurtURLParser } from "./parser.js";
import { BurtRouter } from "./router.js";
import { BurtServer } from "./server/http-server.js";

// Core types
export type * from "./types.js";

// URL Parser
export { BurtURLParser } from "./parser.js";

// Message Handler
export { BurtMessageHandler } from "./message.js";

// HTTP Status
export { HTTP_STATUS, HTTP_STATUS_TEXT, CONTENT_TYPES } from "./http-status.js";

// Router
export { BurtRouter } from "./router.js";

// Client
export { BurtClient } from "./client/index.js";

// Server
export { BurtServer } from "./server/http-server.js";
export type { BurtConnection } from "./server/http-server.js";

// Convenience exports
export const Burt = {
  Client: BurtClient,
  Server: BurtServer,
  URLParser: BurtURLParser,
  MessageHandler: BurtMessageHandler,
  Router: BurtRouter,
};

export default Burt;
