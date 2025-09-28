import { protocol, net } from "electron";
import { Readable } from "stream";
import { BurtClient } from "../shared/burt-client";

export class BurtProtocolHandler {
  private clients = new Map<string, BurtClient>();

  async handleRequest(
    request: Electron.ProtocolRequest,
    callback: (response: Electron.ProtocolResponse) => void,
    secure: boolean
  ) {
    try {
      const url = new URL(request.url);
      const hostKey = `${url.hostname}:${url.port || (secure ? 443 : 80)}`;

      // Get or create client for this host
      let client = this.clients.get(hostKey);
      if (!client) {
        client = new BurtClient(request.url, {
          reconnect: true,
          heartbeat: true,
          timeout: 10000,
        });
        await client.connect();
        this.clients.set(hostKey, client);
      }

      // Make request through Burt Protocol
      const method = request.method || "GET";
      const response = await client.request(
        method,
        url.pathname + url.search,
        request.uploadData
          ? this.parseUploadData(request.uploadData)
          : undefined,
        this.parseHeaders(request.headers)
      );

      // Convert response to Electron protocol response
      const stream = new Readable({
        read() {
          this.push(
            typeof response === "string" ? response : JSON.stringify(response)
          );
          this.push(null);
        },
      });

      callback({
        statusCode: 200,
        headers: {
          "Content-Type": this.getContentType(response),
          "Access-Control-Allow-Origin": "*",
        },
        data: stream,
      });
    } catch (error) {
      console.error("Burt Protocol error:", error);

      // Return error page
      const errorHtml = this.generateErrorPage(error as Error, request.url);
      const stream = new Readable({
        read() {
          this.push(errorHtml);
          this.push(null);
        },
      });

      callback({
        statusCode: 500,
        headers: {
          "Content-Type": "text/html",
        },
        data: stream,
      });
    }
  }

  async navigate(url: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate URL
      const parsedUrl = new URL(url);
      if (!["burt:", "burts:"].includes(parsedUrl.protocol)) {
        throw new Error(
          "Invalid protocol. Only burt:// and burts:// are supported."
        );
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  async fetchContent(url: string): Promise<{
    success: boolean;
    content?: string;
    error?: string;
    meta?: {
      url: string;
      method: string;
      status?: number;
      statusText?: string;
      startedAt: number;
      endedAt: number;
      durationMs: number;
      securityInfo?: any;
    };
  }> {
    try {
      console.log("[protocol] fetchContent →", url);
      // Validate URL
      const parsedUrl = new URL(url);
      if (!["burt:", "burts:"].includes(parsedUrl.protocol)) {
        throw new Error(
          "Invalid protocol. Only burt:// and burts:// are supported."
        );
      }

      const hostKey = `${parsedUrl.hostname}:${
        parsedUrl.port || (url.startsWith("burts://") ? 443 : 80)
      }`;

      // Get or create client for this host
      let client = this.clients.get(hostKey);
      if (!client) {
        client = new BurtClient(url, {
          reconnect: true,
          heartbeat: true,
          timeout: 10000,
        });
        await client.connect();
        this.clients.set(hostKey, client);
      }

      // Make GET request to fetch content
      const pathAndQuery = parsedUrl.pathname + parsedUrl.search;
      console.log("[protocol] → GET", pathAndQuery);
      const startedAt = Date.now();
      const raw = await client.requestRaw("GET", pathAndQuery);
      const endedAt = Date.now();
      const asString =
        typeof raw.body === "string" ? `${raw.body}` : JSON.stringify(raw.body);
      console.log("[protocol] ← response", {
        status: raw.status,
        len: asString.length,
      });

      // Convert response to HTML string
      const htmlContent = asString;

      // Get security information from the client
      const securityInfo = client.getSecurityInfo();

      return {
        success: true,
        content: htmlContent,
        meta: {
          url,
          method: "GET",
          status: raw.status,
          statusText: raw.statusText,
          startedAt,
          endedAt,
          durationMs: endedAt - startedAt,
          securityInfo,
        },
      };
    } catch (error) {
      console.error("[protocol] fetch error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  private parseUploadData(uploadData: Electron.UploadData[]): any {
    // Convert Electron upload data to request body
    if (uploadData.length === 0) return undefined;

    const data = uploadData[0];
    if (data.bytes) {
      try {
        return JSON.parse(data.bytes.toString());
      } catch {
        return data.bytes.toString();
      }
    }
    return undefined;
  }

  private parseHeaders(
    headers: Record<string, string>
  ): Record<string, string> {
    // Convert headers to format expected by Burt client
    return headers || {};
  }

  private getContentType(response: any): string {
    if (typeof response === "string") {
      // Check if it looks like HTML
      if (
        response.trim().startsWith("<!DOCTYPE") ||
        response.trim().startsWith("<html")
      ) {
        return "text/html";
      }
      return "text/plain";
    }
    return "application/json";
  }

  private generateErrorPage(error: Error, url: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Burt Protocol Error</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              margin: 0;
              padding: 40px;
              background: #f8fafc;
              color: #334155;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background: white;
              padding: 40px;
              border-radius: 12px;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            }
            .error-icon {
              width: 64px;
              height: 64px;
              background: #fee2e2;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              margin: 0 auto 24px;
              font-size: 24px;
            }
            h1 {
              text-align: center;
              color: #dc2626;
              margin-bottom: 16px;
            }
            .url {
              background: #f1f5f9;
              padding: 12px;
              border-radius: 6px;
              font-family: monospace;
              word-break: break-all;
              margin: 16px 0;
            }
            .error-details {
              background: #fef2f2;
              border: 1px solid #fecaca;
              padding: 16px;
              border-radius: 6px;
              margin: 16px 0;
            }
            .retry-btn {
              background: #3b82f6;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 6px;
              cursor: pointer;
              font-size: 14px;
              margin-top: 16px;
            }
            .retry-btn:hover {
              background: #2563eb;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="error-icon">⚠️</div>
            <h1>Connection Failed</h1>
            <p>Unable to connect to the Burt Protocol server.</p>
            <div class="url">${url}</div>
            <div class="error-details">
              <strong>Error:</strong> ${error.message}
            </div>
            <p>Please check:</p>
            <ul>
              <li>The server is running and accessible</li>
              <li>The URL is correct</li>
              <li>Your network connection</li>
            </ul>
            <button class="retry-btn" onclick="location.reload()">Retry</button>
          </div>
        </body>
      </html>
    `;
  }

  // Cleanup method
  destroy() {
    for (const client of this.clients.values()) {
      client.disconnect();
    }
    this.clients.clear();
  }
}
