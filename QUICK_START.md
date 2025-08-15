# 🚀 Quick Start Guide

Get your FAL AI Video Generation Platform up and running in less than 5 minutes!

## 📋 Prerequisites

Before starting, make sure you have:

- ✅ **Node.js 18+** installed ([Download here](https://nodejs.org/))
- ✅ **npm** or **yarn** package manager
- ✅ **FAL AI API Key** ([Get free key](https://fal.ai/))
- ✅ **Git** for cloning the repository

## ⚡ 5-Minute Setup

### Step 1: Clone & Install
```bash
# Clone the repository
git clone https://github.com/yourusername/fal-video-platform.git
cd fal-video-platform

# Install dependencies
npm install
```

### Step 2: Get Your FAL AI API Key
1. Visit [fal.ai](https://fal.ai/) and create a free account
2. Navigate to your dashboard
3. Copy your API key (starts with `fal-...`)

### Step 3: Configure Environment
```bash
# Copy the example environment file
cp .env.example .env.local

# Edit .env.local with your favorite editor
nano .env.local
```

Add your API key to `.env.local`:
```bash
# FAL AI Configuration
FAL_KEY=your_fal_api_key_here

# Database Configuration  
DATABASE_URL="file:./dev.db"

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_secret_string_here
```

### Step 4: Initialize Database
```bash
# Set up the database
npx prisma db push
```

### Step 5: Start the Server
```bash
# Start development server
npm run dev
```

### Step 6: Open in Browser
Visit [http://localhost:3000](http://localhost:3000) 🎉

## 🎬 First Video Generation

### Try Text-to-Video
1. Navigate to **Text to Video** section
2. Select **Kling v2.1** model
3. Enter prompt: `"A golden retriever playing in a sunny garden"`
4. Click **Generate Video**
5. Wait 3-5 minutes for processing

### Try Image-to-Video  
1. Navigate to **Image to Video** section
2. Select **Kling v2.1 I2V** model
3. Upload a static image (JPG/PNG, max 10MB)
4. Enter motion prompt: `"Gentle breeze moving through the scene"`
5. Click **Generate Video**

## 🛠️ Configuration Options

### Model Settings
Each model supports different parameters:

**Kling Models:**
- Duration: 5s or 10s
- Aspect Ratio: 16:9, 9:16, 1:1
- CFG Scale: 0-1 (prompt adherence)

**Hailuo Models:**
- Duration: 6s or 10s  
- Camera Controls: Yes
- Prompt Optimizer: Auto-enhance prompts

**Veo3 Models:**
- Audio Generation: Optional
- Resolutions: 720p, 1080p
- Seed Control: Reproducible results

### Performance Tuning
```bash
# For better performance, increase Node.js memory
export NODE_OPTIONS="--max-old-space-size=4096"
npm run dev
```

## 🐛 Troubleshooting

### Common Issues

**❌ Server won't start**
```bash
# Check if port 3000 is already in use
lsof -ti:3000 | xargs kill -9

# Try starting again
npm run dev
```

**❌ "FAL_KEY not found" error**
```bash
# Verify your .env.local file exists and has the correct key
cat .env.local | grep FAL_KEY

# Make sure there are no extra spaces or quotes
FAL_KEY=fal-abcd1234... # ✅ Correct
FAL_KEY="fal-abcd1234..." # ❌ Wrong (no quotes needed)
```

**❌ Database connection issues**
```bash
# Reset the database
rm dev.db
npx prisma db push
```

**❌ Video generation fails**
- Check your FAL API key is valid
- Verify you have sufficient API credits
- Try a shorter prompt (< 500 characters)
- Check server logs for detailed errors

### Getting Help

1. **Check the logs** - Look at browser console and terminal output
2. **Verify API key** - Test at [fal.ai dashboard](https://fal.ai/dashboard)
3. **Check status** - Visit [http://localhost:3000/api/status](http://localhost:3000/api/status)
4. **GitHub Issues** - [Report bugs here](https://github.com/yourusername/fal-video-platform/issues)

## 📚 Next Steps

### Essential Reading
- [🏗️ Deployment Guide](./DEPLOYMENT_GUIDE.md) - Deploy to production
- [🔒 Security Guide](./SECURITY.md) - API key security best practices  
- [🧪 Testing Guide](./src/__tests__/integration/README.md) - Run integration tests

### Advanced Features
- **API Integration** - Use the REST API programmatically
- **Custom Models** - Add support for new FAL models
- **Batch Processing** - Generate multiple videos at once
- **Webhooks** - Get notified when generation completes

### Community
- ⭐ [Star us on GitHub](https://github.com/yourusername/fal-video-platform)
- 💬 [Join our Discord](https://discord.gg/yourproject)
- 🐦 [Follow on Twitter](https://twitter.com/yourproject)

## 💡 Pro Tips

### Prompt Engineering
```bash
# ✅ Good prompts are specific and descriptive
"A red sports car driving down a winding mountain road at sunset, cinematic lighting, 4K quality"

# ❌ Avoid vague prompts  
"A car driving"
```

### File Management
```bash
# Keep your workspace clean
npm run build  # Test production build
npm run lint   # Check code quality  
npm test      # Run unit tests
```

### Performance Optimization
- Use smaller image files (< 5MB) for faster uploads
- Choose appropriate video duration (shorter = faster)
- Monitor your FAL API usage in the dashboard

---

🎉 **Congratulations!** You now have a fully functional AI video generation platform. 

Start creating amazing videos and explore the possibilities of AI-powered content creation!

**Need help?** Check our [full documentation](./README.md) or [open an issue](https://github.com/yourusername/fal-video-platform/issues).