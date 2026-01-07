---
id: contributing
title: Contributing Guide
sidebar_label: 🤝 Contributing
---

# Contributing to Primus AI Platform

Thank you for your interest in contributing! This guide will help you get started.

## Ways to Contribute

- 🐛 Report bugs
- 💡 Suggest features
- 📖 Improve documentation
- 🔧 Submit code changes
- 🧪 Write tests

## Getting Started

### 1. Fork the Repository

```bash
# Fork on GitHub, then clone
git clone https://github.com/YOUR_USERNAME/primus-ai-platform.git
cd primus-ai-platform
```

### 2. Set Up Development Environment

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server
npm run dev
```

### 3. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

## Code Guidelines

### TypeScript

- Use TypeScript for all new code
- Define types for all function parameters and returns
- Avoid `any` type

### Code Style

- Use ESLint configuration provided
- Run `npm run lint` before committing
- Follow existing code patterns

### File Naming

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `UserProfile.tsx` |
| Utilities | kebab-case | `format-date.ts` |
| Types | PascalCase | `User.ts` |

### Commit Messages

Follow conventional commits:

```
feat: add new image generation model
fix: resolve authentication timeout
docs: update API reference
refactor: simplify provider router
test: add unit tests for auth service
```

## Pull Request Process

### 1. Before Submitting

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] Documentation updated if needed
- [ ] No console.log statements
- [ ] TypeScript has no errors

### 2. Submit PR

1. Push your branch
2. Open PR on GitHub
3. Fill out PR template
4. Link related issues

### 3. Review Process

- Maintainers will review your PR
- Address feedback promptly
- Once approved, PR will be merged

## Development Tips

### Running Tests

```bash
# Lint
npm run lint

# Type check
npx tsc --noEmit

# Build
npm run build
```

### Adding New Features

1. Discuss in an issue first
2. Create feature branch
3. Implement with tests
4. Update documentation
5. Submit PR

### Debugging

```bash
# Enable debug mode
DEBUG=true npm run dev

# Check logs
tail -f logs/app.log
```

## Community

- [GitHub Discussions](https://github.com/primus-solutions/primus-ai-platform/discussions)
- [Discord Server](https://discord.gg/primus)
- [Twitter](https://twitter.com/primussolutions)

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- No harassment or discrimination

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Questions? Reach out to maintainers@primussolutions.ai
