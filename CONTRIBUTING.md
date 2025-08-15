# 🤝 Contributing to FAL AI Video Generation Platform

Thank you for your interest in contributing! This document provides guidelines and information for contributors.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Pull Request Process](#pull-request-process)
- [Code Style Guidelines](#code-style-guidelines)
- [Testing](#testing)
- [Documentation](#documentation)

## 📜 Code of Conduct

This project adheres to a code of conduct. By participating, you are expected to uphold this code. Please be respectful, inclusive, and constructive in all interactions.

## 🚀 Getting Started

### Types of Contributions

- 🐛 **Bug Reports** - Help us identify and fix issues
- ✨ **Feature Requests** - Suggest new functionality
- 📖 **Documentation** - Improve or add documentation
- 🔧 **Code Contributions** - Bug fixes and new features
- 🧪 **Testing** - Add or improve test coverage
- 🎨 **UI/UX** - Design improvements and user experience

### Before You Start

1. Check existing [issues](https://github.com/yourusername/fal-video-platform/issues) and [pull requests](https://github.com/yourusername/fal-video-platform/pulls)
2. For large features, open an issue first to discuss the approach
3. Make sure you have a [FAL AI API key](https://fal.ai) for testing

## 🛠️ Development Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Git
- FAL AI API key

### Local Setup

```bash
# 1. Fork and clone the repository
git clone https://github.com/yourusername/fal-video-platform.git
cd fal-video-platform

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your FAL_KEY

# 4. Initialize database
npx prisma db push

# 5. Start development server
npm run dev
```

### Project Structure

```
├── src/
│   ├── app/                 # Next.js App Router pages
│   ├── components/          # React components
│   ├── services/fal/        # FAL AI service layer
│   ├── config/              # Model configurations
│   ├── lib/                 # Utility libraries
│   └── __tests__/           # Test files
├── prisma/                  # Database schema
├── docs/                    # Documentation
└── scripts/                 # Build and utility scripts
```

## 🔄 Making Changes

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `test/description` - Test improvements
- `refactor/description` - Code refactoring

### Development Workflow

1. **Create a branch**

   ```bash
   git checkout -b feature/amazing-feature
   ```

2. **Make your changes**
   - Follow existing code patterns
   - Add tests for new functionality
   - Update documentation as needed

3. **Test your changes**

   ```bash
   npm test                    # Unit tests
   npm run test:integration    # Integration tests (requires API key)
   npm run lint               # Code linting
   npm run type-check         # TypeScript check
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   ```

## 📥 Pull Request Process

### Before Submitting

- [ ] All tests pass
- [ ] Code follows style guidelines
- [ ] Documentation is updated
- [ ] No console errors or warnings
- [ ] PR description explains the changes

### PR Template

```markdown
## Description

Brief description of changes made.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement
- [ ] Refactoring

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass (if applicable)
- [ ] Manual testing completed

## Checklist

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or they are documented)
```

### Review Process

1. Automated checks must pass
2. Code review by maintainers
3. Testing verification
4. Approval and merge

## 🎨 Code Style Guidelines

### TypeScript

- Use TypeScript for all new code
- Define proper interfaces and types
- Avoid `any` type when possible
- Use meaningful variable names

```typescript
// ✅ Good
interface VideoGenerationParams {
  prompt: string
  model: string
  duration: number
}

// ❌ Avoid
const data: any = {
  /* ... */
}
```

### React Components

- Use functional components with hooks
- Implement proper error boundaries
- Follow naming conventions

```typescript
// ✅ Good
const VideoGenerator: React.FC<VideoGeneratorProps> = ({ model, onComplete }) => {
  const [isGenerating, setIsGenerating] = useState(false)

  // Component logic

  return (
    <div className="video-generator">
      {/* JSX */}
    </div>
  )
}
```

### API Routes

- Implement proper error handling
- Use consistent response formats
- Add input validation

```typescript
// ✅ Good
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validation
    if (!body.prompt) {
      return NextResponse.json({ success: false, error: 'Prompt is required' }, { status: 400 })
    }

    // Logic

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
```

### Styling

- Use Tailwind CSS classes
- Follow responsive design principles
- Maintain consistent spacing and colors

### Git Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation updates
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Test updates
- `chore:` - Build/tooling changes

## 🧪 Testing

### Unit Tests

```bash
npm test                    # Run all unit tests
npm test -- --watch        # Watch mode
npm test -- --coverage     # Coverage report
```

### Integration Tests

```bash
export FAL_KEY="your_api_key"
npm run test:integration
```

### Writing Tests

- Test all public APIs
- Include edge cases
- Use descriptive test names
- Mock external dependencies in unit tests

```typescript
describe('VideoGenerationService', () => {
  it('should generate video with valid parameters', async () => {
    const service = new VideoGenerationService()
    const result = await service.generateVideo({
      prompt: 'test prompt',
      model: 'test-model',
    })

    expect(result).toBeDefined()
    expect(result.video.url).toBeTruthy()
  })
})
```

## 📖 Documentation

### Code Documentation

- Add JSDoc comments for public APIs
- Include usage examples
- Document complex logic

````typescript
/**
 * Generates a video from text prompt using specified AI model
 * @param params - Video generation parameters
 * @param params.prompt - Text description for video content
 * @param params.model - AI model identifier
 * @returns Promise resolving to video generation result
 * @example
 * ```typescript
 * const result = await generateVideo({
 *   prompt: "A sunset over mountains",
 *   model: "kling"
 * })
 * ```
 */
async function generateVideo(params: VideoParams): Promise<VideoResult>
````

### README Updates

- Keep documentation current
- Include examples for new features
- Update installation instructions if needed

## 🚀 Release Process

### Version Bumping

- Patch: Bug fixes (`1.0.1`)
- Minor: New features (`1.1.0`)
- Major: Breaking changes (`2.0.0`)

### Release Notes

- Summarize changes
- Include migration guides for breaking changes
- Credit contributors

## 🆘 Getting Help

### Resources

- [📖 Documentation](./README.md)
- [🚀 Quick Start](./QUICK_START.md)
- [🔒 Security Guide](./SECURITY.md)

### Communication

- [💬 Discord Community](https://discord.gg/yourproject)
- [🐛 GitHub Issues](https://github.com/yourusername/fal-video-platform/issues)
- [📧 Email](mailto:support@yourproject.com)

### Questions?

Don't hesitate to ask! We're here to help:

1. Check existing issues and discussions
2. Open a new issue with the "question" label
3. Reach out on Discord

## 🎯 Development Roadmap

### Current Priorities

- [ ] Real-time generation progress
- [ ] Batch video processing
- [ ] Advanced video editing tools
- [ ] Mobile app development

### How to Contribute to Roadmap

- Vote on existing feature requests
- Propose new features via issues
- Contribute implementations

---

Thank you for contributing to the FAL AI Video Generation Platform! Your contributions help make AI-powered video creation accessible to everyone. 🎬✨
