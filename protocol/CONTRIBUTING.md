# Contributing to Burt Protocol

Thank you for your interest in contributing to Burt Protocol! This document provides guidelines and information for contributors.

## 🌟 How to Contribute

### Reporting Issues

1. **Check existing issues** first to avoid duplicates
2. **Use the issue template** when creating new issues
3. **Provide detailed information**:
   - Clear description of the problem
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Bun version, etc.)
   - Code examples when applicable

### Suggesting Features

1. **Open a feature request** issue
2. **Explain the use case** and why it's needed
3. **Provide examples** of how it would be used
4. **Consider backwards compatibility**

### Code Contributions

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Make your changes** following our coding standards
4. **Add tests** for new functionality
5. **Update documentation** as needed
6. **Commit your changes** with clear messages
7. **Push to your fork** (`git push origin feature/amazing-feature`)
8. **Open a Pull Request**

## 🛠 Development Setup

### Prerequisites

- [Bun](https://bun.sh) v1.0+
- Git
- Code editor with TypeScript support

### Setup Steps

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/burt-protocol.git
cd burt-protocol

# Install dependencies
bun install

# Run tests
bun test

# Start development server
bun run dev
```

### Project Structure

```
burt-protocol/
├── src/                    # Source code
│   ├── client/            # Client implementation
│   ├── server/            # Server implementation
│   ├── types.ts           # TypeScript definitions
│   ├── parser.ts          # URL parsing
│   ├── message.ts         # Message handling
│   ├── router.ts          # HTTP-like routing
│   ├── http-status.ts     # HTTP status codes
│   └── index.ts           # Main exports
├── examples/              # Example applications
├── tests/                 # Test files
├── docs/                  # Additional documentation
├── README.md              # Main documentation
├── PROTOCOL.md            # Protocol specification
├── API.md                 # API reference
└── Changelog.md           # Version history
```

## 📝 Coding Standards

### TypeScript

- **Use strict TypeScript** with proper type definitions
- **Prefer interfaces** over types for object shapes
- **Use explicit return types** for public methods
- **Avoid `any`** - use proper types or generics
- **Use meaningful names** for variables and functions

```typescript
// Good
interface UserData {
  id: string;
  name: string;
  email: string;
}

async function createUser(userData: UserData): Promise<User> {
  // Implementation
}

// Avoid
function createUser(data: any): any {
  // Implementation
}
```

### Code Style

- **Use Prettier** for formatting (configured in project)
- **Use ESLint** for code quality (configured in project)
- **2 spaces** for indentation
- **Double quotes** for strings
- **Semicolons** at end of statements
- **Trailing commas** in objects and arrays

### Naming Conventions

- **PascalCase** for classes and interfaces: `BurtServer`, `BurtClient`
- **camelCase** for functions and variables: `createRequest`, `messageHandler`
- **UPPER_SNAKE_CASE** for constants: `HTTP_STATUS`, `CONTENT_TYPES`
- **kebab-case** for file names: `http-server.ts`, `message-handler.ts`

### Documentation

- **JSDoc comments** for all public APIs
- **Inline comments** for complex logic
- **README updates** for new features
- **Example code** for new functionality

```typescript
/**
 * Creates a new HTTP request message
 * @param method - HTTP method (GET, POST, etc.)
 * @param url - Request URL with path and query parameters
 * @param body - Optional request body
 * @param headers - Optional HTTP headers
 * @returns Formatted request message
 */
static createRequest(
  method: string,
  url: string,
  body?: any,
  headers?: Record<string, string>
): BurtRequest {
  // Implementation
}
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
bun test

# Run specific test file
bun test tests/parser.test.ts

# Run tests in watch mode
bun test --watch
```

### Writing Tests

- **Test all public APIs**
- **Include edge cases** and error conditions
- **Use descriptive test names**
- **Group related tests** with `describe` blocks
- **Mock external dependencies**

```typescript
describe("BurtURLParser", () => {
  describe("parse", () => {
    it("should parse basic burt:// URL", () => {
      const result = BurtURLParser.parse("burt://localhost:3000/api");

      expect(result.protocol).toBe("burt:");
      expect(result.hostname).toBe("localhost");
      expect(result.port).toBe(3000);
      expect(result.path).toBe("/api");
    });

    it("should throw error for invalid protocol", () => {
      expect(() => {
        BurtURLParser.parse("http://localhost:3000");
      }).toThrow("Invalid protocol");
    });
  });
});
```

## 📋 Pull Request Guidelines

### Before Submitting

- [ ] **Tests pass** (`bun test`)
- [ ] **Code is formatted** (`bun run format`)
- [ ] **No linting errors** (`bun run lint`)
- [ ] **Documentation updated** if needed
- [ ] **Examples updated** if API changed
- [ ] **Changelog updated** for significant changes

### PR Description

Include in your PR description:

1. **What changes** were made
2. **Why** the changes were needed
3. **How** to test the changes
4. **Breaking changes** (if any)
5. **Related issues** (if any)

### PR Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Tests added/updated
- [ ] Manual testing performed
- [ ] Examples updated

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

## 🏷 Release Process

### Versioning

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR** version for incompatible API changes
- **MINOR** version for backwards-compatible functionality
- **PATCH** version for backwards-compatible bug fixes

### Release Steps

1. **Update version** in `package.json`
2. **Update CHANGELOG.md** with new version
3. **Create release tag** (`git tag v1.0.0`)
4. **Push tag** (`git push origin v1.0.0`)
5. **Create GitHub release** with changelog
6. **Publish to npm** (maintainers only)

## 🎯 Areas for Contribution

### High Priority

- **Browser integration** - Polyfills and native support
- **Performance optimizations** - Benchmarking and improvements
- **Security enhancements** - Audit and hardening
- **Documentation** - Tutorials and guides
- **Examples** - Real-world applications

### Medium Priority

- **File upload/download** - Multipart form support
- **Streaming** - Large file and media streaming
- **Compression** - Message compression algorithms
- **Clustering** - Multi-server deployment
- **Monitoring** - Metrics and observability

### Low Priority

- **Protocol extensions** - Custom message types
- **Middleware ecosystem** - Authentication, validation, etc.
- **CLI tools** - Development and deployment tools
- **IDE plugins** - Editor support and debugging

## 🤝 Community Guidelines

### Code of Conduct

- **Be respectful** and inclusive
- **Help others** learn and contribute
- **Give constructive feedback**
- **Focus on the code**, not the person
- **Assume good intentions**

### Communication

- **GitHub Issues** for bugs and features
- **GitHub Discussions** for questions and ideas
- **Pull Requests** for code contributions
- **Discord/Slack** for real-time chat (if available)

### Recognition

Contributors will be:

- **Listed in CONTRIBUTORS.md**
- **Mentioned in release notes**
- **Credited in documentation**
- **Invited to maintainer team** (for significant contributions)

## 📚 Resources

### Documentation

- [README.md](README.md) - Main documentation
- [PROTOCOL.md](PROTOCOL.md) - Protocol specification
- [API.md](API.md) - API reference
- [examples/README.md](examples/README.md) - Example documentation

### External Resources

- [WebSocket RFC](https://tools.ietf.org/html/rfc6455)
- [HTTP/1.1 RFC](https://tools.ietf.org/html/rfc7230)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Bun Documentation](https://bun.sh/docs)

### Tools

- [Bun](https://bun.sh) - JavaScript runtime and package manager
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Prettier](https://prettier.io/) - Code formatting
- [ESLint](https://eslint.org/) - Code linting

## ❓ Getting Help

### Questions

1. **Check the documentation** first
2. **Search existing issues** for similar questions
3. **Ask in GitHub Discussions**
4. **Create an issue** if it's a bug or feature request

### Mentorship

New contributors are welcome! If you need help:

- **Tag @maintainers** in issues or PRs
- **Ask questions** in your PR description
- **Request code review** from experienced contributors
- **Join our community** channels for real-time help

## 🎉 Thank You!

Every contribution, no matter how small, helps make Burt Protocol better. Whether you're:

- **Reporting bugs**
- **Suggesting features**
- **Writing code**
- **Improving documentation**
- **Helping others**

You're making a difference in the future of web communication!

---

**Ready to contribute?** Start by exploring the codebase, running the examples, and finding an area that interests you. We're excited to see what you'll build! 🚀
