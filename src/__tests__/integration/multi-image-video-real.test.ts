import { MultiImageVideoRequest } from '@/services/fal/multi-image-video'
import { FALService } from '@/services/fal/base-direct'
import * as fs from 'fs/promises'
import * as path from 'path'
import setupRealAPITests from './test-setup'

// Extended MultiImageVideoService for direct API access
class DirectMultiImageVideoService extends FALService {
  async generateVideo(
    model: string,
    request: MultiImageVideoRequest
  ) {
    const input = {
      image_urls: request.imageUrls,
      prompt: request.prompt,
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.duration !== undefined && { duration: request.duration }),
      ...(request.fps !== undefined && { fps: request.fps }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale !== undefined && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps !== undefined && { num_inference_steps: request.numInferenceSteps }),
      ...(request.transitionDuration !== undefined && { transition_duration: request.transitionDuration }),
    }

    const result = await this.subscribe(model, input, {
      logs: true,
    })

    return result.data
  }
}

// Real FAL API integration test
describe('MultiImageVideoService Real API Integration', () => {
  beforeAll(() => {
    setupRealAPITests()
  })
  
  const service = new DirectMultiImageVideoService()
  const testAssetsDir = path.join(process.cwd(), 'src', 'test_assets')

  beforeAll(async () => {
    // Ensure test assets directory exists
    await fs.mkdir(testAssetsDir, { recursive: true })
  })

  it('should create story video from multiple images: adventure tale', async () => {
    // Use a series of stock images for storytelling
    const imageUrls = [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop', // Mountain landscape
      'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=600&fit=crop', // Hiking boots
      'https://images.unsplash.com/photo-1464822759844-d150ad6f0db9?w=800&h=600&fit=crop', // Mountain peak
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop'  // Sunset mountains
    ]
    
    const request: MultiImageVideoRequest = {
      imageUrls: imageUrls,
      prompt: 'An epic mountain adventure story unfolds, from planning the journey with hiking gear, to conquering challenging peaks, transitioning smoothly between scenes with cinematic flair, inspiring outdoor adventure theme',
      negativePrompt: 'static, abrupt transitions, low quality, blurry',
      duration: 8,
      fps: 30,
      seed: 13579,
      guidanceScale: 8.5,
      numInferenceSteps: 35,
      transitionDuration: 1.5
    }

    console.log('⛰️ Creating adventure story video from multiple images...')
    
    const result = await service.generateVideo('fal-ai/runway-gen3/turbo/image-to-video', request)
    
    expect(result).toBeDefined()
    expect(result.video).toBeDefined()
    expect(result.video.url).toBeDefined()
    expect(result.video.url).toMatch(/^https?:\/\//)

    // Download and save the generated video
    const videoUrl = result.video.url
    const response = await fetch(videoUrl)
    const buffer = await response.arrayBuffer()
    const filename = `adventure-story-multi-${Date.now()}.mp4`
    const filepath = path.join(testAssetsDir, filename)
    
    await fs.writeFile(filepath, Buffer.from(buffer))
    console.log(`🎥 Adventure story video saved to: ${filepath}`)
    console.log(`📹 Video URL: ${videoUrl}`)
    console.log(`📊 Video dimensions: ${result.video.width}x${result.video.height}`)
    console.log(`🎬 Content type: ${result.video.content_type}`)
    console.log(`⏱️ Transition duration: ${request.transitionDuration}s`)
    console.log(`📷 Images used: ${imageUrls.length}`)
    
    // Verify file was created
    const stats = await fs.stat(filepath)
    expect(stats.size).toBeGreaterThan(0)
  }, 180000) // 180 second timeout for multi-image video generation
})