# Burt Protocol Specification v1.0

## Overview

The Burt Protocol is a **revolutionary replacement for HTTP**, built on WebSockets to provide persistent, bidirectional communication while maintaining complete HTTP compatibility. It represents the next evolution of web protocols, designed for the real-time, interactive web of today and tomorrow.

**Why Burt Protocol Exists:**
HTTP was designed in 1991 for a simple, document-based web. Today's web demands real-time interaction, live updates, and efficient communication - things HTTP simply cannot provide without complex workarounds.

**Key Advantages over HTTP:**

- **🔄 Persistent Connections**: Zero connection overhead for multiple requests
- **↔️ Bidirectional**: Server can push data to clients instantly
- **⚡ Lower Latency**: Single WebSocket connection vs multiple TCP handshakes
- **📡 Real-time Native**: Built-in event system for live updates
- **🚀 Better Performance**: Multiplexing over one efficient connection
- **🔧 HTTP Compatible**: Drop-in replacement with same APIs
- **🌐 Future-Ready**: Designed for modern web applications

## Protocol Schemes

### `burt://` (Development/Internal)

- **Transport**: WebSocket over HTTP (`ws://`)
- **Default Port**: 80
- **Use Case**: Development, internal networks, non-sensitive data
- **Performance**: Full protocol benefits without encryption overhead
- **Security**: None (plaintext communication)

### `burts://` (Production/Secure)

- **Transport**: WebSocket over HTTPS (`wss://`)
- **Default Port**: 443
- **Use Case**: Production, sensitive data, public networks
- **Performance**: Full protocol benefits with TLS encryption
- **Security**: TLS 1.2+ encryption, certificate validation, optional client certificates

### Protocol Selection Guidelines

- **Development**: Use `burt://` for faster iteration and debugging
- **Production**: Always use `burts://` for public-facing applications
- **Internal Services**: Use `burt://` for trusted network communication
- **APIs**: Use `burts://` for any sensitive data transmission

## URL Format

Burt Protocol URLs follow the same format as HTTP URLs, ensuring easy migration:

```
burt://hostname[:port][/path][?query][#fragment]
burts://hostname[:port][/path][?query][#fragment]
```

### URL Components

- **Scheme**: `burt://` or `burts://`
- **Hostname**: Domain name or IP address
- **Port**: Optional port number (defaults: 80 for burt://, 443 for burts://)
- **Path**: Resource path (same as HTTP)
- **Query**: URL parameters (same as HTTP)
- **Fragment**: Client-side anchor (same as HTTP)

### Examples

```
# Basic URLs
burt://localhost:3000/                    # Home page
burt://localhost:3000/about               # About page
burt://localhost:3000/contact             # Contact page

# API Endpoints
burt://localhost:3000/api/users           # List users
burt://localhost:3000/api/users/123       # Get user by ID
burt://localhost:3000/api/posts?limit=10  # Posts with query params

# Static Resources
burt://localhost:3000/static/style.css    # CSS file
burt://localhost:3000/static/script.js    # JavaScript file
burt://localhost:3000/images/logo.png     # Image file

# Secure URLs
burts://api.example.com/v1/data           # Secure API
burts://app.example.com/dashboard         # Secure web app
burts://cdn.example.com/assets/app.js     # Secure CDN

# Complex URLs
burt://shop.example.com/products/123?color=red&size=large#reviews
burts://api.example.com/v2/users/search?q=john&limit=50&offset=100
```

### URL Compatibility

Burt Protocol URLs are designed to be:

- **HTTP Compatible**: Same structure as HTTP URLs
- **SEO Friendly**: Search engines can understand the structure
- **User Friendly**: Familiar format for end users
- **Migration Ready**: Easy to convert from HTTP to Burt URLs

## HTTP Compatibility

Burt Protocol maintains full HTTP compatibility:

### HTTP Methods

- `GET` - Retrieve data
- `POST` - Create/submit data
- `PUT` - Update/replace data
- `PATCH` - Partial update
- `DELETE` - Remove data
- `HEAD` - Get headers only
- `OPTIONS` - Get allowed methods

### HTTP Status Codes

All standard HTTP status codes are supported:

- `200 OK` - Success
- `201 Created` - Resource created
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error
- And all others...

### HTTP Headers

Full header support including:

- `Content-Type` - Media type
- `Authorization` - Authentication
- `Cache-Control` - Caching directives
- `User-Agent` - Client information
- Custom headers

## Message Format

### HTTP Request Message

```typescript
interface BurtHttpRequest {
  id: string; // Unique request ID
  type: "request";
  method: string; // GET, POST, PUT, DELETE, etc.
  url: string; // Full URL path with query params
  headers: BurtHeaders; // HTTP headers
  body?: any; // Request body
  contentType?: string; // Content-Type header
  timestamp: number; // Unix timestamp
}
```

**Example:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "type": "request",
  "method": "GET",
  "url": "/api/users/123?include=profile",
  "headers": {
    "User-Agent": "BurtBrowser/1.0",
    "Accept": "application/json",
    "Authorization": "Bearer token123"
  },
  "timestamp": 1640995200000
}
```

### HTTP Response Message

```typescript
interface BurtHttpResponse {
  id: string; // Unique response ID
  type: "response";
  requestId: string; // ID of the original request
  status: number; // HTTP status code (200, 404, etc.)
  statusText: string; // HTTP status text
  headers: BurtHeaders; // HTTP response headers
  body?: any; // Response body
  contentType?: string; // Content-Type header
  timestamp: number; // Unix timestamp
}
```

**Example:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "type": "response",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "status": 200,
  "statusText": "OK",
  "headers": {
    "Content-Type": "application/json",
    "Cache-Control": "max-age=3600"
  },
  "body": {
    "id": 123,
    "name": "John Doe",
    "email": "john@example.com",
    "profile": {
      "bio": "Software developer"
    }
  },
  "timestamp": 1640995200100
}
```

### Real-time Events

Beyond HTTP, Burt Protocol supports real-time events:

```typescript
interface BurtEvent {
  id: string;
  type: "event";
  event: string; // Event name
  data?: any; // Event payload
  timestamp: number;
}
```

**Example:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "type": "event",
  "event": "user_online",
  "data": {
    "userId": 456,
    "status": "online"
  },
  "timestamp": 1640995200200
}
```

## Content Types

Burt Protocol supports all HTTP content types:

### Web Content

- `text/html` - HTML pages
- `text/css` - Stylesheets
- `text/javascript` - JavaScript files
- `application/json` - JSON data
- `text/plain` - Plain text

### Media Files

- `image/png`, `image/jpeg`, `image/gif` - Images
- `audio/mpeg`, `video/mp4` - Media files
- `application/pdf` - Documents
- `application/octet-stream` - Binary files

### Forms

- `application/x-www-form-urlencoded` - Form data
- `multipart/form-data` - File uploads

## Routing and URLs

Burt Protocol supports advanced routing:

### Static Routes

```
GET /users          # List users
POST /users         # Create user
GET /users/123      # Get specific user
PUT /users/123      # Update user
DELETE /users/123   # Delete user
```

### Dynamic Routes

```
GET /users/:id              # User by ID
GET /posts/:id/comments     # Comments for post
GET /files/*                # Wildcard matching
```

### Query Parameters

```
GET /search?q=javascript&limit=10
GET /users?sort=name&order=asc
```

## Connection Lifecycle

### 1. Connection Establishment

1. Client parses `burt://` or `burts://` URL
2. Client establishes WebSocket connection to corresponding `ws://` or `wss://` URL
3. Server accepts connection and assigns unique connection ID
4. Connection remains open for multiple requests

### 2. HTTP-like Request/Response

1. Client sends HTTP request message
2. Server processes request (routing, middleware, handlers)
3. Server sends HTTP response message with matching `requestId`
4. Connection stays open for more requests

### 3. Real-time Events (Optional)

- Server can push events to clients at any time
- Clients can send events to server
- Bidirectional real-time communication

### 4. Connection Management

- **Heartbeat**: Periodic ping/pong to maintain connection
- **Reconnection**: Automatic reconnection on network issues
- **Graceful Shutdown**: Proper connection termination

## Security Features

### For `burts://` (Secure)

- **TLS 1.2+**: Strong encryption
- **Certificate Validation**: Prevents man-in-the-middle attacks
- **HTTPS Compatibility**: Same security as HTTPS
- **Client Certificates**: Optional mutual authentication

### Authentication & Authorization

- **HTTP Headers**: Standard `Authorization` header
- **Cookies**: Session management (if needed)
- **JWT Tokens**: Stateless authentication
- **Custom Auth**: Flexible authentication schemes

### Security Headers

- `Strict-Transport-Security` - Force HTTPS
- `Content-Security-Policy` - XSS protection
- `X-Frame-Options` - Clickjacking protection
- All standard HTTP security headers

## Performance Benefits

### vs HTTP/1.1

- **No Connection Overhead**: Single persistent connection
- **No Header Repetition**: Headers only sent when changed
- **Multiplexing**: Multiple requests over one connection
- **Server Push**: Proactive data delivery

### vs HTTP/2

- **Simpler Protocol**: Less complexity than HTTP/2
- **True Bidirectional**: Real-time events built-in
- **WebSocket Efficiency**: Lower overhead than HTTP/2 frames
- **Better Real-time**: Native event support

## Browser Integration

For full HTTP replacement, browsers need to:

1. **URL Bar Support**: Handle `burt://` and `burts://` URLs
2. **HTML Rendering**: Render HTML received via Burt Protocol
3. **Resource Loading**: Load CSS, JS, images via Burt Protocol
4. **Form Submission**: Submit forms using Burt Protocol
5. **Navigation**: Handle links and redirects
6. **Developer Tools**: Network tab showing Burt requests

## Migration from HTTP

### Server Migration

```typescript
// HTTP Express server
app.get("/users/:id", (req, res) => {
  res.json({ id: req.params.id });
});

// Burt Protocol server
server.get("/users/:id", (ctx) => {
  ctx.response.json({ id: ctx.params.id });
});
```

### Client Migration

```javascript
// HTTP fetch
const response = await fetch("/api/users/123");
const user = await response.json();

// Burt Protocol client
const user = await client.get("/api/users/123");
```

## Protocol Extensions

### Custom Headers

Add application-specific headers:

```json
{
  "headers": {
    "X-API-Version": "v1",
    "X-Request-ID": "abc123"
  }
}
```

### Custom Events

Real-time application events:

```json
{
  "type": "event",
  "event": "chat_message",
  "data": {
    "room": "general",
    "user": "alice",
    "message": "Hello world!"
  }
}
```

### Middleware Support

Server-side request processing:

- Authentication middleware
- Logging middleware
- Rate limiting middleware
- CORS middleware

## Compatibility Matrix

| Feature               | HTTP/1.1 | HTTP/2 | Burt Protocol |
| --------------------- | -------- | ------ | ------------- |
| Persistent Connection | ❌       | ✅     | ✅            |
| Multiplexing          | ❌       | ✅     | ✅            |
| Server Push           | ❌       | ✅     | ✅            |
| Bidirectional         | ❌       | ❌     | ✅            |
| Real-time Events      | ❌       | ❌     | ✅            |
| Header Compression    | ❌       | ✅     | ✅            |
| Binary Support        | ✅       | ✅     | ✅            |
| TLS Support           | ✅       | ✅     | ✅            |

## Use Cases

### Traditional Web Applications

- **Websites**: Serve HTML, CSS, JS like HTTP
- **APIs**: RESTful APIs with better performance
- **File Serving**: Static assets and downloads

### Real-time Applications

- **Chat Applications**: Instant messaging
- **Live Updates**: News feeds, notifications
- **Collaborative Tools**: Real-time editing
- **Gaming**: Multiplayer games
- **IoT**: Device communication

### Performance-Critical Applications

- **High-frequency Trading**: Low-latency communication
- **Live Streaming**: Real-time data feeds
- **Monitoring**: Real-time dashboards
- **Analytics**: Live data visualization
