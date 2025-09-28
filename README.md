# Burt Monorepo

This monorepo contains the components for the Burt project, including the Burt Protocol and the Burt Browser.

## Project Structure

The repository is organized into two main packages:

- `protocol/`: The core Burt Protocol implementation, a WebSocket-based protocol for `burt://` and `burts://` schemes. It is built with Bun and TypeScript.
- `browser/`: A modern web browser built with Electron, React, and Vite, featuring native support for the Burt Protocol.

## Getting Started

To get started with the Burt project, you will need to install the dependencies for both packages and then run them in development mode.

### Prerequisites

- [Bun](https://bun.sh/)
- [Node.js](https://nodejs.org/) (for the browser package)

### Installation

1.  **Install dependencies for the `protocol` package:**

    ```bash
    cd protocol
    bun install
    ```

2.  **Install dependencies for the `browser` package:**

    ```bash
    cd ../browser
    bun install
    ```

### Running in Development Mode

1.  **Run the `protocol` server:**

    From the `protocol` directory, you can run the example server:

    ```bash
    bun run example:server
    ```

2.  **Run the `browser` in development mode:**

    From the `browser` directory, start the development server:

    ```bash
    bun run dev
    ```

## Packages

### Burt Protocol (`protocol/`)

The `burt-protocol` package provides a custom protocol implementation using WebSockets. It is designed for real-time communication and supports `burt://` and `burts://` schemes.

- **Source code:** `protocol/src/`
- **Examples:** `protocol/examples/`
- **API Documentation:** `protocol/API.md`

### Burt Browser (`browser/`)

The `burt-browser` is a modern web browser with native support for the Burt Protocol. It is built with Electron and React.

- **Source code:** `browser/src/`
- **Main process:** `browser/src/main/`
- **Renderer process:** `browser/src/renderer/`

## Contributing

Contributions are welcome! Please read the [contributing guidelines](protocol/CONTRIBUTING.md) to get started.

## License

This project is licensed under the MIT License. See the `LICENSE` file for more details.
