# FAL AI Integration Tests

This directory contains integration tests that use real FAL API keys to generate creative content and validate the FAL services.

## 🚀 Quick Start

1. **Get a FAL API Key**
   - Sign up at [https://www.fal.ai/](https://www.fal.ai/)
   - Get your API key from the dashboard

2. **Set Environment Variable**
   ```bash
   export FAL_KEY="your_fal_api_key_here"
   ```

3. **Run Tests**
   ```bash
   # Interactive runner
   npm run test:integration:runner
   
   # Run all tests
   npm run test:integration
   
   # Run specific test
   npm run test:integration -- --testNamePattern="puppies on school bus"
   ```

## 🎨 Test Scenarios

### 1. Text-to-Image: Puppies on School Bus
- **Service**: `TextToImageService`
- **Prompt**: "A group of adorable golden retriever puppies wearing tiny backpacks, sitting on a bright yellow school bus..."
- **Features**: Creative prompts, safety checker, image parameters

### 2. Text-to-Video: Cat Food Delivery
- **Service**: `TextToVideoService` 
- **Prompt**: "A cute orange tabby cat wearing a tiny delivery cap and thermal bag, riding a small motorcycle..."
- **Features**: Video generation, duration/fps control, style parameters

### 3. Image-to-Video: Magical Forest Animation
- **Service**: `ImageToVideoService`
- **Prompt**: "Gentle wind blowing through the magical forest, leaves rustling softly..."
- **Features**: Static image animation, motion bucket ID, cinematic effects

### 4. Multi-Image Video: Adventure Story
- **Service**: `MultiImageVideoService`
- **Prompt**: "An epic mountain adventure story unfolds..."
- **Features**: Multiple image transitions, story progression, cinematic flow

### 5. Storyboard: Robot Chef & Space Adventure
- **Service**: `StoryboardService`
- **Script**: Robot chef cooking scenes & astronaut space scenarios
- **Features**: Script parsing, panel generation, transition effects

## 📁 Generated Content

All generated images and videos are saved to:
```
src/test_assets/
├── puppies-school-bus-*.jpg
├── cat-food-delivery-*.mp4
├── magical-forest-animation-*.mp4
├── adventure-story-multi-*.mp4
├── robot-chef-storyboard-*.mp4
└── space-adventure-storyboard-*.mp4
```

## ⚙️ Configuration

- **Timeout**: 5 minutes per test (300,000ms)
- **Retries**: 3 attempts with exponential backoff
- **Environment**: Node.js (for file operations)
- **Coverage**: Service layer validation

## 🔧 Technical Details

### API Models Used
- `fal-ai/flux/schnell` - Fast image generation
- `fal-ai/runway-gen3/turbo/text-to-video` - Text to video
- `fal-ai/stable-video-diffusion` - Image to video
- `fal-ai/runway-gen3/turbo/image-to-video` - Multi-image video

### Direct API Access
Integration tests bypass the server proxy and connect directly to FAL APIs using the `base-direct.ts` service layer.

### Error Handling
- Network timeouts
- API rate limits
- Content policy violations  
- File upload failures
- Model availability issues

## 📊 Expected Results

Each test validates:
- ✅ API response structure
- ✅ Generated content URLs
- ✅ File download and storage
- ✅ Content metadata
- ✅ Error handling

## 🚨 Important Notes

- **API Costs**: Real API calls consume credits
- **Network Required**: Tests require internet connection
- **File Storage**: Generated files are saved locally
- **API Limits**: Respect rate limits and quotas
- **Content Policy**: All prompts follow FAL content guidelines