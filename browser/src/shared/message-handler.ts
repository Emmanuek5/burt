/**
 * Message serialization and deserialization for Burt Protocol
 */

import { randomUUID } from "crypto";
import type {
  BurtMessage,
  BurtRequest,
  BurtResponse,
  BurtEvent,
  BurtError,
} from "./types";

export class BurtMessageHandler {
  /**
   * Create a new request message
   */
  static createRequest(
    method: string,
    url: string,
    body?: any,
    headers?: Record<string, string>
  ): BurtRequest {
    return {
      id: randomUUID(),
      type: "request",
      method,
      url,
      headers: headers || {},
      body,
      timestamp: Date.now(),
    };
  }

  /**
   * Create a response message
   */
  static createResponse(
    requestId: string,
    status: number = 200,
    statusText: string = "OK",
    body?: any,
    headers?: Record<string, string>
  ): BurtResponse {
    return {
      id: randomUUID(),
      type: "response",
      requestId,
      status,
      statusText,
      headers: headers || {},
      body,
      timestamp: Date.now(),
    };
  }

  /**
   * Create an event message
   */
  static createEvent(event: string, data?: any): BurtEvent & { data?: any } {
    return {
      id: randomUUID(),
      type: "event",
      event,
      data,
      timestamp: Date.now(),
    };
  }

  /**
   * Create an error message
   */
  static createError(
    code: string,
    message: string,
    details?: any
  ): BurtMessage & { error: BurtError } {
    return {
      id: randomUUID(),
      type: "error",
      error: {
        code,
        message,
        details,
      },
      timestamp: Date.now(),
    };
  }

  /**
   * Serialize a message to JSON string
   */
  static serialize(message: BurtMessage): string {
    try {
      return JSON.stringify(message);
    } catch (error) {
      throw new Error(`Failed to serialize message: ${error}`);
    }
  }

  /**
   * Deserialize a JSON string to message
   */
  static deserialize(data: string): BurtMessage {
    try {
      const message = JSON.parse(data);

      // Validate message structure
      if (!this.isValidMessage(message)) {
        throw new Error("Invalid message format");
      }

      return message;
    } catch (error) {
      throw new Error(`Failed to deserialize message: ${error}`);
    }
  }

  /**
   * Validate message structure
   */
  static isValidMessage(obj: any): obj is BurtMessage {
    if (!obj || typeof obj !== "object") return false;

    const requiredFields = ["id", "type", "timestamp"];
    for (const field of requiredFields) {
      if (!(field in obj)) return false;
    }

    const validTypes = ["request", "response", "event", "error"];
    if (!validTypes.includes(obj.type)) return false;

    // Type-specific validation
    switch (obj.type) {
      case "request":
        return typeof obj.method === "string" && typeof obj.url === "string";
      case "response":
        return (
          typeof obj.requestId === "string" && typeof obj.status === "number"
        );
      case "event":
        return typeof obj.event === "string";
      case "error":
        return (
          obj.error &&
          typeof obj.error.code === "string" &&
          typeof obj.error.message === "string"
        );
      default:
        return false;
    }
  }

  /**
   * Check if message is a request
   */
  static isRequest(message: BurtMessage): message is BurtRequest {
    return message.type === "request";
  }

  /**
   * Check if message is a response
   */
  static isResponse(message: BurtMessage): message is BurtResponse {
    return message.type === "response";
  }

  /**
   * Check if message is an event
   */
  static isEvent(message: BurtMessage): message is BurtEvent {
    return message.type === "event";
  }

  /**
   * Check if message is an error
   */
  static isError(message: BurtMessage): boolean {
    return message.type === "error";
  }
}
