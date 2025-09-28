/**
 * HTTP-like Router for Burt Protocol
 */

import type {
  BurtHttpContext,
  BurtRequestHandler,
  BurtMiddleware,
} from "./types.js";

interface RoutePattern {
  method: string;
  pattern: string;
  handler: BurtRequestHandler;
  params: string[];
  regex: RegExp;
}

export class BurtRouter {
  private routes: RoutePattern[] = [];
  private middleware: BurtMiddleware[] = [];

  /**
   * Add middleware
   */
  use(middleware: BurtMiddleware): void {
    this.middleware.push(middleware);
  }

  /**
   * Add route handler
   */
  addRoute(method: string, pattern: string, handler: BurtRequestHandler): void {
    const params: string[] = [];

    // Convert route pattern to regex
    const regexPattern = pattern
      .replace(/\/:([^/]+)/g, (match, param) => {
        params.push(param);
        return "/([^/]+)";
      })
      .replace(/\*/g, ".*");

    const regex = new RegExp(`^${regexPattern}$`);

    this.routes.push({
      method: method.toUpperCase(),
      pattern,
      handler,
      params,
      regex,
    });
  }

  /**
   * HTTP method shortcuts
   */
  get(pattern: string, handler: BurtRequestHandler): void {
    this.addRoute("GET", pattern, handler);
  }

  post(pattern: string, handler: BurtRequestHandler): void {
    this.addRoute("POST", pattern, handler);
  }

  put(pattern: string, handler: BurtRequestHandler): void {
    this.addRoute("PUT", pattern, handler);
  }

  delete(pattern: string, handler: BurtRequestHandler): void {
    this.addRoute("DELETE", pattern, handler);
  }

  patch(pattern: string, handler: BurtRequestHandler): void {
    this.addRoute("PATCH", pattern, handler);
  }

  head(pattern: string, handler: BurtRequestHandler): void {
    this.addRoute("HEAD", pattern, handler);
  }

  options(pattern: string, handler: BurtRequestHandler): void {
    this.addRoute("OPTIONS", pattern, handler);
  }

  /**
   * Find matching route
   */
  findRoute(
    method: string,
    url: string
  ): {
    route: RoutePattern;
    params: Record<string, string>;
  } | null {
    const urlParts = url.split("?");
    const pathname = urlParts[0] || "/";

    for (const route of this.routes) {
      if (route.method !== method.toUpperCase()) {
        continue;
      }

      const match = pathname.match(route.regex);
      if (match) {
        const params: Record<string, string> = {};

        // Extract parameters
        for (let i = 0; i < route.params.length; i++) {
          const paramName = route.params[i];
          const paramValue = match[i + 1];
          if (paramName && paramValue !== undefined) {
            params[paramName] = paramValue;
          }
        }

        return { route, params };
      }
    }

    return null;
  }

  /**
   * Execute middleware chain and route handler
   */
  async handle(ctx: BurtHttpContext): Promise<void> {
    let middlewareIndex = 0;

    const next = async (): Promise<void> => {
      if (middlewareIndex < this.middleware.length) {
        const middleware = this.middleware[middlewareIndex++];
        if (middleware) {
          await middleware(ctx, next);
        }
      }
    };

    // Execute middleware
    await next();

    // Find and execute route handler
    const match = this.findRoute(ctx.request.method, ctx.request.url);
    if (match) {
      ctx.params = match.params;
      await match.route.handler(ctx);
    } else {
      // 404 Not Found - this will be handled by the server implementation
      throw new Error(`Cannot ${ctx.request.method} ${ctx.request.url}`);
    }
  }

  /**
   * Get all routes (for debugging)
   */
  getRoutes(): Array<{ method: string; pattern: string }> {
    return this.routes.map((route) => ({
      method: route.method,
      pattern: route.pattern,
    }));
  }
}
