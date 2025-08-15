import { TextToImageRequest } from '@/services/fal/text-to-image'
import { FALService } from '@/services/fal/base-direct'
import * as fs from 'fs/promises'
import * as path from 'path'
import setupRealAPITests from './test-setup'

// Extended TextToImageService for direct API access
class DirectTextToImageService extends FALService {
  async generateImage(
    model: string,
    request: TextToImageRequest
  ) {
    const input = {
      prompt: request.prompt,
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.imageSize && { image_size: request.imageSize }),
      ...(request.numImages !== undefined && { num_images: request.numImages }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale !== undefined && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps !== undefined && { num_inference_steps: request.numInferenceSteps }),
      ...(request.enableSafetyChecker !== undefined && { enable_safety_checker: request.enableSafetyChecker }),
    }

    const result = await this.subscribe(model, input, {
      logs: true,
    })

    return result.data
  }
}

// Real FAL API integration test
describe('TextToImageService Real API Integration', () => {
  beforeAll(() => {
    setupRealAPITests()
  })
  
  const service = new DirectTextToImageService()
  const testAssetsDir = path.join(process.cwd(), 'src', 'test_assets')

  beforeAll(async () => {
    // Ensure test assets directory exists
    await fs.mkdir(testAssetsDir, { recursive: true })
  })

  it('should generate creative image: puppies on school bus', async () => {
    const request: TextToImageRequest = {
      prompt: 'A group of adorable golden retriever puppies wearing tiny backpacks, sitting on a bright yellow school bus, looking excitedly out the windows, morning sunlight streaming in, whimsical cartoon style, highly detailed',
      negativePrompt: 'blurry, low quality, distorted, scary',
      imageSize: 'landscape_16_9',
      numImages: 1,
      seed: 12345,
      guidanceScale: 7.5,
      numInferenceSteps: 30,
      enableSafetyChecker: true
    }

    console.log('🚌 Generating image: Puppies on school bus...')
    
    const result = await service.generateImage('fal-ai/flux/schnell', request)
    
    expect(result).toBeDefined()
    expect(result.images).toBeDefined()
    expect(result.images.length).toBeGreaterThan(0)
    expect(result.images[0].url).toBeDefined()
    expect(result.images[0].url).toMatch(/^https?:\/\//)

    // Download and save the generated image
    const imageUrl = result.images[0].url
    const response = await fetch(imageUrl)
    const buffer = await response.arrayBuffer()
    const filename = `puppies-school-bus-${Date.now()}.jpg`
    const filepath = path.join(testAssetsDir, filename)
    
    await fs.writeFile(filepath, Buffer.from(buffer))
    console.log(`📸 Image saved to: ${filepath}`)
    console.log(`🎨 Image URL: ${imageUrl}`)
    console.log(`📊 Image dimensions: ${result.images[0].width}x${result.images[0].height}`)
    
    // Verify file was created
    const stats = await fs.stat(filepath)
    expect(stats.size).toBeGreaterThan(0)
  }, 60000) // 60 second timeout for API call
})