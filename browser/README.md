# Burt Browser

A modern web browser with native support for the Burt Protocol (`burt://` and `burts://`).

## Features

- 🌐 **Native Burt Protocol Support** - Browse `burt://` and `burts://` URLs natively
- ⚡ **Real-time Communication** - Persistent WebSocket connections for instant updates
- 🔒 **Security** - Full support for secure `burts://` connections with TLS
- 🎨 **Modern UI** - Beautiful interface built with React, Tailwind CSS, and shadcn/ui
- 📱 **Cross-platform** - Works on Windows, macOS, and Linux
- 🛠 **Developer Tools** - Built-in debugging tools for Burt Protocol

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) or [Node.js](https://nodejs.org) (v18+)
- A running Burt Protocol server (see `../protocol/examples/`)

### Installation

```bash
# Install dependencies
bun install

# Start development
bun run dev
```

### Building

```bash
# Build for production
bun run build

# Create distributable
bun run dist
```

## Usage

1. **Start a Burt Protocol server** (from the protocol directory):

   ```bash
   cd ../protocol
   bun run example:server
   ```

2. **Launch Burt Browser**:

   ```bash
   bun run dev
   ```

3. **Navigate to Burt URLs**:
   - `burt://localhost:3000` - Development server
   - `burts://secure.example.com` - Secure server

## Architecture

```
browser/
├── src/
│   ├── main/           # Electron main process
│   │   ├── main.ts     # App entry point
│   │   ├── protocol-handler.ts  # Burt protocol handler
│   │   └── window-manager.ts    # Window management
│   ├── preload/        # Preload scripts
│   │   └── preload.ts  # IPC bridge
│   ├── renderer/       # Browser UI (React)
│   │   ├── src/
│   │   │   ├── components/  # UI components
│   │   │   ├── lib/        # Utilities
│   │   │   └── App.tsx     # Main app
│   │   └── index.html
│   └── shared/         # Shared utilities
│       └── burt-client.ts   # Burt Protocol client
└── assets/            # Icons and resources
```

## Key Components

### Protocol Handler

- Registers `burt://` and `burts://` protocols with Electron
- Converts protocol requests to WebSocket connections
- Handles real-time events and responses

### Browser UI

- **TabBar** - Multi-tab browsing support
- **BrowserToolbar** - Address bar with protocol indicators
- **WebView** - Content rendering area
- **StatusBar** - Connection and security status

### Security

- 🔒 **burts://** - Secure connections with TLS encryption
- ⚠️ **burt://** - Development connections (plaintext)
- Certificate validation for secure connections
- Security indicators in the UI

## Development

### Running Tests

```bash
bun test
```

### Code Style

The project uses Prettier and ESLint for consistent code formatting.

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Keyboard Shortcuts

- `Ctrl/Cmd + N` - New window
- `Ctrl/Cmd + T` - New tab
- `Ctrl/Cmd + W` - Close tab
- `Ctrl/Cmd + R` - Reload page
- `Ctrl/Cmd + L` - Focus address bar
- `F12` - Toggle developer tools

## License

MIT License - see [LICENSE](../LICENSE) file for details.

## Related Projects

- **[Burt Protocol](../protocol/)** - The core protocol implementation
- **[Burt CLI](https://github.com/burt-protocol/cli)** - Command-line tools
- **[Burt Proxy](https://github.com/burt-protocol/proxy)** - HTTP-to-Burt proxy





