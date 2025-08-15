import { TextToVideoRequest } from '@/services/fal/text-to-video'
import { FALService } from '@/services/fal/base-direct'
import * as fs from 'fs/promises'
import * as path from 'path'
import setupRealAPITests from './test-setup'

// Extended TextToVideoService for direct API access
class DirectTextToVideoService extends FALService {
  async generateVideo(
    model: string,
    request: TextToVideoRequest
  ) {
    const input = {
      prompt: request.prompt,
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.videoSize && { video_size: request.videoSize }),
      ...(request.duration !== undefined && { duration: request.duration }),
      ...(request.fps !== undefined && { fps: request.fps }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale !== undefined && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps !== undefined && { num_inference_steps: request.numInferenceSteps }),
    }

    const result = await this.subscribe(model, input, {
      logs: true,
    })

    return result.data
  }
}

// Real FAL API integration test
describe('TextToVideoService Real API Integration', () => {
  beforeAll(() => {
    setupRealAPITests()
  })
  
  const service = new DirectTextToVideoService()
  const testAssetsDir = path.join(process.cwd(), 'src', 'test_assets')

  beforeAll(async () => {
    // Ensure test assets directory exists
    await fs.mkdir(testAssetsDir, { recursive: true })
  })

  it('should generate creative video: cat delivering food', async () => {
    const request: TextToVideoRequest = {
      prompt: 'A cute orange tabby cat wearing a tiny delivery cap and thermal bag, riding a small motorcycle through a bustling city street, delivering food orders with determination, stop-motion animation style, vibrant colors',
      negativePrompt: 'blurry, low quality, shaky, distorted',
      videoSize: 'landscape',
      duration: 5,
      fps: 24,
      seed: 54321,
      guidanceScale: 8.0,
      numInferenceSteps: 25
    }

    console.log('🏍️ Generating video: Cat food delivery...')
    
    const result = await service.generateVideo('fal-ai/runway-gen3/turbo/text-to-video', request)
    
    expect(result).toBeDefined()
    expect(result.video).toBeDefined()
    expect(result.video.url).toBeDefined()
    expect(result.video.url).toMatch(/^https?:\/\//)

    // Download and save the generated video
    const videoUrl = result.video.url
    const response = await fetch(videoUrl)
    const buffer = await response.arrayBuffer()
    const filename = `cat-food-delivery-${Date.now()}.mp4`
    const filepath = path.join(testAssetsDir, filename)
    
    await fs.writeFile(filepath, Buffer.from(buffer))
    console.log(`🎥 Video saved to: ${filepath}`)
    console.log(`📹 Video URL: ${videoUrl}`)
    console.log(`📊 Video dimensions: ${result.video.width}x${result.video.height}`)
    console.log(`🎬 Content type: ${result.video.content_type}`)
    
    // Verify file was created
    const stats = await fs.stat(filepath)
    expect(stats.size).toBeGreaterThan(0)
  }, 120000) // 120 second timeout for video generation
})