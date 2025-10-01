# Burt Monorepo

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=white)](https://bun.sh)
[![Electron](https://img.shields.io/badge/Electron-19191A?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

This monorepo contains the components for the **Burt** project: a revolutionary WebSocket-based protocol that replaces HTTP for real-time, efficient web communication, and a custom browser with native support for it.

Burt Protocol (`burt://` and `burts://`) provides HTTP compatibility with added benefits like persistent connections, bidirectional events, and lower latency – ideal for modern apps like chat, dashboards, and collaborative tools.

## 🚀 Project Overview

Burt aims to future-proof the web by addressing HTTP's limitations:
- **Persistent, Bidirectional Connections**: No per-request overhead; servers can push data instantly.
- **Full HTTP Compatibility**: Same methods (GET/POST/etc.), status codes, headers, and content types.
- **Real-Time by Default**: Built-in broadcasting and event handling.
- **Secure & Performant**: Supports TLS (`burts://`), heartbeats, and multiplexing.

The monorepo includes:
- **`protocol/`**: Core TypeScript library for implementing Burt servers/clients (Bun-powered).
- **`browser/`**: Cross-platform Electron/React browser with native `burt://` support.

For more, see the [Protocol Docs](protocol/README.md) and [Browser Docs](browser/README.md).

## 📁 Project Structure

```
.
├── protocol/                 # Core Burt Protocol library
│   ├── src/                  # Implementation (client/, server/, parser.ts, router.ts, etc.)
│   ├── examples/             # Sample servers/clients (chat, basic, secure)
│   ├── API.md                # API reference
│   ├── PROTOCOL.md           # Protocol specification
│   └── package.json          # Dependencies & scripts (bun install, bun test, etc.)
├── browser/                  # Custom Burt Browser (Electron + React)
│   ├── src/
│   │   ├── main/             # Electron main process (protocol-handler.ts, window-manager.ts)
│   │   ├── renderer/         # React UI (tabs, toolbar, WebView)
│   │   ├── preload/          # IPC bridge
│   │   └── shared/           # Burt client utils
│   ├── assets/               # Icons/resources
│   └── package.json          # Dependencies & scripts (bun dev, bun build)
├── .gitignore                # Git ignores
└── README.md                 # This file
```

- **No Root Package**: Packages are independent; use sub-directory commands.
- **Git Repo**: Cloned at `/workspace`; use `git status/diff` for changes.

## 🛠 Prerequisites

- [Bun](https://bun.sh/) (v1.0+; recommended for speed).
- [Node.js](https://nodejs.org/) (v18+; fallback for browser).
- For secure testing: SSL certs (self-signed OK for dev).
- OS: Windows, macOS, or Linux (browser is cross-platform).

## 🚀 Getting Started

### 1. Clone & Install (Monorepo-Wide)

The repo is already cloned. Install dependencies for each package:

```bash
# Protocol package
cd protocol
bun install

# Browser package
cd ../browser
bun install
```

### 2. Run in Development Mode

Start the protocol server first, then the browser.

#### Protocol Server (from `protocol/`):
```bash
# Basic example server
bun run example:server
# Or secure example
bun run example:secure  # Requires cert/key files in examples/
```
- Server runs on `burt://localhost:3000` (or `burts://localhost:443`).

#### Browser (from `browser/`):
```bash
bun run dev  # Starts Electron in dev mode with Vite HMR
```
- Navigate to `burt://localhost:3000` in the address bar.
- Features: Multi-tab, reload (Ctrl+R), dev tools (F12).

### 3. Explore Examples

- Protocol: Run `bun run example:chat` for a real-time chat demo.
- Client Test: `bun run example:client` (connects to server, sends/receives events).
- Browser: Load protocol examples; see real-time updates in UI.

### 4. Building for Production

#### Protocol:
```bash
cd protocol
bun run build  # Outputs to dist/ (ESM format)
```
- Publish: `npm publish` (after building).

#### Browser:
```bash
cd browser
bun run build  # Builds React/Electron
bun run dist   # Creates installers (e.g., .exe, .dmg)
```
- Outputs: `dist/` with platform-specific bundles (Electron ~100MB).

#### Monorepo Build (Manual):
No unified script; run both builds sequentially. Consider adding a root `package.json` with `turbo` for future automation.

## 🧪 Testing & Verification

- **Protocol**:
  ```bash
  cd protocol
  bun test  # Runs unit tests (e.g., routing, parsing)
  ```
- **Browser**:
  ```bash
  cd browser
  bun test  # React component tests (if configured; add more via Vitest)
  ```
- **End-to-End**: Start server, launch browser, navigate to `burt://localhost:3000/api/users`. Check console for WebSocket events.
- **Lint/Format**: Both use Prettier/ESLint; run `bun run lint` if added.

## 🔍 Key Features from Analysis

### Burt Protocol Highlights
- **API**: Express-like (e.g., `server.get('/path', handler)`).
- **Real-Time**: `server.broadcast(event)` for live updates; client `on('message', handler)`.
- **Compatibility**: All HTTP/1.1+ features + WebSocket extras (no polling needed).
- **Security**: TLS support, auth middleware, client verification.
- **Performance**: Heartbeats (30s default), reconnections, max 1000 connections.
- Use Cases: Chat apps, live dashboards, e-commerce carts, IoT.

### Browser Highlights
- **Custom Schemes**: Registers `burt://` via Electron's protocol module; proxies to WebSocket.
- **UI**: React with shadcn/ui components (TabBar, AddressBar with protocol icons, StatusBar for connection/security).
- **Integration**: Shared `burt-client.ts` for renderer/main comms via IPC.
- **Shortcuts**: Ctrl+T (new tab), Ctrl+L (address bar), F12 (dev tools).
- **Limitations**: WebView-based; no full Chromium extensions yet.

## 🤝 Contributing

Contributions welcome! Follow these steps:

1. Fork/clone the repo.
2. Install deps (see above).
3. Create a branch: `git checkout -b feature/your-feature`.
4. Make changes: Follow TypeScript/Bun conventions; add tests.
5. Test: Run examples, verify browser integration.
6. Commit: `git commit -m "Add feature: description"`.
7. Push & PR: Reference issues; see [protocol/CONTRIBUTING.md](protocol/CONTRIBUTING.md) for details.

- **Code Style**: Match existing (e.g., async/await, TypeScript strict).
- **Issues**: Report bugs in GitHub; suggest features (e.g., monorepo tooling).

## 📋 Changelog & Docs

- **Protocol Changelog**: [protocol/Changelog.md](protocol/Changelog.md).
- **API Reference**: [protocol/API.md](protocol/API.md).
- **Protocol Spec**: [protocol/PROTOCOL.md](protocol/PROTOCOL.md).
- **Browser Docs**: Inline in [browser/README.md](browser/README.md).

Recent commits (via git log): Focus on protocol enhancements and browser UI polish.

## 📄 License

MIT License. See [LICENSE](LICENSE) (or sub-package ones) for details. (Note: Add a root LICENSE if missing.)

## 🔗 Related Projects & Ecosystem

- [Burt Protocol (Standalone)](protocol/) – Core lib (install via `bun add burt-protocol`).
- [Burt Browser](browser/) – Native client.
- Ecosystem: [Burt CLI](https://github.com/burt-protocol/cli) (hypothetical), [Burt Proxy](https://github.com/burt-protocol/proxy) for HTTP bridging.
- Community: Join discussions on GitHub; contribute to make Burt the HTTP successor!

## ❓ Support & Next Steps

- **Issues**: Open a GitHub issue.
- **Analysis Notes**: Codebase is solid; potential adds: Root build script, CI (GitHub Actions), more browser tests.
- **Future**: Full HTTP/3 parity, browser extensions support, wider adoption.

**The web deserves better than HTTP. Burt is the real-time future!** 🚀

---

*Last Updated: Based on codebase analysis (protocol v0.x, browser alpha).*