/**
 * URL Parser for burt:// and burts:// protocols
 */

import type { BurtURL } from "./types.js";

export class BurtURLParser {
  /**
   * Parse a burt:// or burts:// URL
   */
  static parse(url: string): BurtURL {
    if (!url.startsWith("burt://") && !url.startsWith("burts://")) {
      throw new Error(
        `Invalid protocol. Expected burt:// or burts://, got: ${url}`
      );
    }

    const secure = url.startsWith("burts://");
    const protocol = secure ? "burts:" : "burt:";

    // Remove protocol
    const withoutProtocol = url.slice(protocol.length + 2); // Remove ://

    // Split into parts
    const parts = withoutProtocol.split("/");
    const hostPart = parts[0];
    const pathParts = parts.slice(1);
    const path = "/" + pathParts.join("/");

    if (!hostPart) {
      throw new Error("Invalid URL: missing hostname");
    }

    // Parse host and port
    let hostname: string;
    let port: number | undefined;

    if (hostPart.includes(":")) {
      const [host, portStr] = hostPart.split(":");
      if (!host || !portStr) {
        throw new Error("Invalid host:port format");
      }
      hostname = host;
      port = parseInt(portStr, 10);

      if (isNaN(port)) {
        throw new Error(`Invalid port: ${portStr}`);
      }
    } else {
      hostname = hostPart;
      port = secure ? 443 : 80; // Default ports
    }

    // Parse query parameters
    let query: Record<string, string> | undefined;
    const queryIndex = path.indexOf("?");
    let actualPath = path;

    if (queryIndex !== -1) {
      actualPath = path.slice(0, queryIndex);
      const queryString = path.slice(queryIndex + 1);
      query = this.parseQuery(queryString);
    }

    return {
      protocol,
      hostname,
      port,
      path: actualPath,
      query,
      secure,
    };
  }

  /**
   * Convert a BurtURL back to a string
   */
  static stringify(burtUrl: BurtURL): string {
    let url = `${burtUrl.protocol}//${burtUrl.hostname}`;

    if (burtUrl.port && burtUrl.port !== (burtUrl.secure ? 443 : 80)) {
      url += `:${burtUrl.port}`;
    }

    url += burtUrl.path;

    if (burtUrl.query && Object.keys(burtUrl.query).length > 0) {
      const queryString = Object.entries(burtUrl.query)
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
        )
        .join("&");
      url += `?${queryString}`;
    }

    return url;
  }

  /**
   * Convert burt:// URL to WebSocket URL
   */
  static toWebSocketURL(burtUrl: BurtURL): string {
    const wsProtocol = burtUrl.secure ? "wss:" : "ws:";
    let url = `${wsProtocol}//${burtUrl.hostname}`;

    if (burtUrl.port) {
      url += `:${burtUrl.port}`;
    }

    url += burtUrl.path;

    if (burtUrl.query && Object.keys(burtUrl.query).length > 0) {
      const queryString = Object.entries(burtUrl.query)
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
        )
        .join("&");
      url += `?${queryString}`;
    }

    return url;
  }

  private static parseQuery(queryString: string): Record<string, string> {
    const query: Record<string, string> = {};

    if (!queryString) return query;

    const pairs = queryString.split("&");
    for (const pair of pairs) {
      const [key, value] = pair.split("=");
      if (key) {
        query[decodeURIComponent(key)] = value ? decodeURIComponent(value) : "";
      }
    }

    return query;
  }
}
