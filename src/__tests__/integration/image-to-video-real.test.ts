import { ImageToVideoRequest } from '@/services/fal/image-to-video'
import { FALService } from '@/services/fal/base-direct'
import * as fs from 'fs/promises'
import * as path from 'path'
import setupRealAPITests from './test-setup'

// Extended ImageToVideoService for direct API access
class DirectImageToVideoService extends FALService {
  async generateVideo(
    model: string,
    request: ImageToVideoRequest
  ) {
    const input = {
      image_url: request.imageUrl,
      prompt: request.prompt,
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.duration !== undefined && { duration: request.duration }),
      ...(request.fps !== undefined && { fps: request.fps }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale !== undefined && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps !== undefined && { num_inference_steps: request.numInferenceSteps }),
      ...(request.motionBucketId !== undefined && { motion_bucket_id: request.motionBucketId }),
    }

    const result = await this.subscribe(model, input, {
      logs: true,
    })

    return result.data
  }
}

// Real FAL API integration test
describe('ImageToVideoService Real API Integration', () => {
  beforeAll(() => {
    setupRealAPITests()
  })
  
  const service = new DirectImageToVideoService()
  const testAssetsDir = path.join(process.cwd(), 'src', 'test_assets')

  beforeAll(async () => {
    // Ensure test assets directory exists
    await fs.mkdir(testAssetsDir, { recursive: true })
  })

  it('should animate a static image: magical forest scene', async () => {
    // First, we need to create a test image or use a public URL
    // For this test, let's use a placeholder image URL or generate one first
    const imageUrl = 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop'
    
    const request: ImageToVideoRequest = {
      imageUrl: imageUrl,
      prompt: 'Gentle wind blowing through the magical forest, leaves rustling softly, ethereal light filtering through branches, mystical atmosphere with floating particles, cinematic animation',
      negativePrompt: 'static, frozen, no movement, blurry',
      duration: 4,
      fps: 24,
      seed: 98765,
      guidanceScale: 7.0,
      numInferenceSteps: 30,
      motionBucketId: 127
    }

    console.log('🌲 Generating animated video from forest image...')
    
    const result = await service.generateVideo('fal-ai/stable-video-diffusion', request)
    
    expect(result).toBeDefined()
    expect(result.video).toBeDefined()
    expect(result.video.url).toBeDefined()
    expect(result.video.url).toMatch(/^https?:\/\//)

    // Download and save the generated video
    const videoUrl = result.video.url
    const response = await fetch(videoUrl)
    const buffer = await response.arrayBuffer()
    const filename = `magical-forest-animation-${Date.now()}.mp4`
    const filepath = path.join(testAssetsDir, filename)
    
    await fs.writeFile(filepath, Buffer.from(buffer))
    console.log(`🎥 Animated video saved to: ${filepath}`)
    console.log(`📹 Video URL: ${videoUrl}`)
    console.log(`📊 Video dimensions: ${result.video.width}x${result.video.height}`)
    console.log(`🎬 Content type: ${result.video.content_type}`)
    console.log(`🔧 Motion Bucket ID used: ${request.motionBucketId}`)
    
    // Verify file was created
    const stats = await fs.stat(filepath)
    expect(stats.size).toBeGreaterThan(0)
  }, 120000) // 120 second timeout for video generation
})