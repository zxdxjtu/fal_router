# 🎬 FAL AI Video Generation Platform

A comprehensive Next.js platform for AI-powered video and image generation using [FAL AI](https://fal.ai). Create stunning videos from text prompts or transform static images into dynamic animations with state-of-the-art AI models.

![Platform Screenshot](https://img.shields.io/badge/Framework-Next.js%2015-black?style=for-the-badge&logo=next.js)
![FAL AI](https://img.shields.io/badge/Powered%20by-FAL%20AI-blue?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

## 🌟 Features

### 🎯 Core Capabilities
- **Text-to-Image Generation** - Create stunning images from text descriptions
- **Text-to-Video Generation** - Generate dynamic videos from prompts
- **Image-to-Video Generation** - Transform static images into animated videos
- **Multi-Image Video Creation** - Create videos from multiple image sequences

### 🤖 Supported AI Models
- **Text-to-Video:**
  - Kling v2.1 - Premium cinematic video generation
  - Hailuo 02 - Advanced motion with camera controls
  - Veo3 Fast - Google's Veo 3 with audio generation

- **Image-to-Video:**
  - Kling v2.1 I2V - Premium image animation
  - Hailuo 02 I2V - Professional image-to-video conversion
  - Veo3 I2V - Natural motion with audio generation

### 🎛️ Advanced Parameters
- **Duration Control** - 5-10 second video generation
- **Aspect Ratios** - 16:9, 9:16, 1:1 support
- **Quality Settings** - Multiple resolution options
- **Creative Controls** - CFG scale, negative prompts, seeds
- **Camera Movement** - Advanced camera control options

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- [FAL AI API Key](https://fal.ai) (free tier available)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/fal-video-platform.git
   cd fal-video-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your API key:
   ```bash
   FAL_KEY=your_fal_api_key_here
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_secret_here
   ```

4. **Initialize the database**
   ```bash
   npx prisma db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Visit [http://localhost:3000](http://localhost:3000)

## 📖 Documentation

- [📚 Quick Start Guide](./QUICK_START.md) - Get up and running in 5 minutes
- [🏗️ Deployment Guide](./DEPLOYMENT_GUIDE.md) - Production deployment instructions
- [🔒 Security Guide](./SECURITY.md) - Security best practices and API key management
- [🧪 Integration Tests](./src/__tests__/integration/README.md) - Running tests with real API calls

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **React Hooks** - Modern state management

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Database management
- **SQLite/PostgreSQL** - Database options
- **NextAuth.js** - Authentication system

### AI Integration
- **FAL AI SDK** - Direct model access
- **Proxy Architecture** - Secure API key management
- **Queue Management** - Handle long-running generations
- **Error Handling** - Robust error recovery

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Routes     │    │   FAL AI        │
│   (React/Next)  │◄──►│   (Serverless)   │◄──►│   (External)    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │
         │              ┌──────────────────┐
         │              │   Database       │
         └──────────────►│   (Prisma/SQL)   │
                        └──────────────────┘
```

### Key Components
- **Service Layer** - Modular AI service abstractions
- **Configuration System** - Dynamic model parameter management
- **File Upload** - Secure image upload with validation
- **Response Normalization** - Consistent API responses
- **Type Safety** - Full TypeScript coverage

## 🎮 Usage Examples

### Text-to-Video Generation
```typescript
import { TextToVideoService } from '@/services/fal/text-to-video'

const service = new TextToVideoService()
const result = await service.generateVideo({
  prompt: "A majestic eagle soaring over mountains at sunset",
  model: "kling",
  duration: "10",
  aspect_ratio: "16:9"
})
```

### Image-to-Video Generation
```typescript
import { ImageToVideoService } from '@/services/fal/image-to-video'

const service = new ImageToVideoService()
const result = await service.generateVideo({
  prompt: "Gentle wind moving through the trees",
  model: "kling-i2v",
  image_url: "https://example.com/image.jpg",
  duration: "5"
})
```

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Integration Tests (requires API key)
```bash
export FAL_KEY="your_api_key"
npm run test:integration
```

### Test Coverage
```bash
npm run test:coverage
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard:
   - `FAL_KEY` - Your FAL AI API key
   - `DATABASE_URL` - PostgreSQL connection string
   - `NEXTAUTH_SECRET` - Random secret for JWT
3. Deploy automatically on push

### Docker
```bash
docker build -t fal-video-platform .
docker run -p 3000:3000 -e FAL_KEY=your_key fal-video-platform
```

### Other Platforms
- **Railway** - `railway deploy`
- **Netlify** - Import from Git
- **DigitalOcean App Platform** - One-click deploy

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](./CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Ensure tests pass: `npm test`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Code Style
- Use TypeScript for all new code
- Follow existing naming conventions
- Add JSDoc comments for public APIs
- Write tests for new features
- Ensure proper error handling

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- [FAL AI](https://fal.ai) - For providing the powerful AI models
- [Next.js](https://nextjs.org) - For the amazing React framework
- [Vercel](https://vercel.com) - For seamless deployment
- [Prisma](https://prisma.io) - For the excellent ORM

## 📞 Support

- 📧 **Email**: support@yourproject.com
- 💬 **Discord**: [Join our community](https://discord.gg/yourproject)
- 🐛 **Issues**: [GitHub Issues](https://github.com/yourusername/fal-video-platform/issues)
- 📖 **Documentation**: [Full Docs](https://docs.yourproject.com)

## 🔮 Roadmap

- [ ] **Real-time Generation Streaming** - Live progress updates
- [ ] **Batch Processing** - Multiple video generation
- [ ] **Custom Model Training** - Upload your own models
- [ ] **Advanced Video Editing** - Post-generation editing tools
- [ ] **Social Sharing** - Direct sharing to social platforms
- [ ] **API Rate Limiting** - Advanced quota management
- [ ] **Multi-language Support** - Internationalization
- [ ] **Mobile App** - Native iOS/Android apps

---

<div align="center">
  <p>Built with ❤️ using FAL AI and Next.js</p>
  <p>
    <a href="https://github.com/yourusername/fal-video-platform">⭐ Star us on GitHub</a> •
    <a href="https://twitter.com/yourproject">🐦 Follow on Twitter</a> •
    <a href="https://discord.gg/yourproject">💬 Join Discord</a>
  </p>
</div>