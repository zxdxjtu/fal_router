import { fal } from '@fal-ai/client'
import * as fs from 'fs/promises'
import * as path from 'path'

// Simple validation test to understand FAL API response structure
describe('FAL API Validation', () => {
  const testAssetsDir = path.join(process.cwd(), 'src', 'test_assets')

  beforeAll(async () => {
    // Ensure test assets directory exists
    await fs.mkdir(testAssetsDir, { recursive: true })

    if (!process.env.FAL_KEY) {
      throw new Error(`
        FAL_KEY environment variable is required for integration tests.
        Please set it in your environment:
        
        export FAL_KEY="your_fal_api_key_here"
        
        Or run tests with:
        FAL_KEY="your_key" npm run test:integration
      `)
    }

    // Configure FAL client with direct API access
    fal.config({
      credentials: process.env.FAL_KEY,
    })
    
    console.log('✅ FAL API configured for validation test')
  })

  it('should connect to FAL API and generate a simple image', async () => {
    console.log('🔍 Testing FAL API with simple image generation...')
    
    try {
      console.log('🔑 FAL_KEY (first 10 chars):', process.env.FAL_KEY?.substring(0, 10) + '...')
      
      console.log('🚀 About to call fal.run...')
      
      let result
      try {
        // Try using fal.subscribe instead of fal.run for async operations
        result = await fal.subscribe('fal-ai/fast-sdxl', {
          input: {
            prompt: 'A simple red circle on white background',
            image_size: 'square_hd',
            num_images: 1,
            num_inference_steps: 6
          },
          logs: false
        })
        console.log('📝 Raw result from fal.run:', result)
      } catch (apiError) {
        console.error('❌ FAL API error:', apiError)
        console.error('❌ Error details:', JSON.stringify(apiError, null, 2))
        throw apiError
      }

      console.log('✅ FAL API call successful!')
      console.log('📊 Result type:', typeof result)
      console.log('📊 Result value:', result)
      
      if (result && typeof result === 'object') {
        console.log('📊 Response structure:', Object.keys(result))
        console.log('🔍 Full response:', JSON.stringify(result, null, 2))
      } else {
        console.log('⚠️ Unexpected result format:', result)
      }

      // Check response structure
      expect(result).toBeDefined()
      
      // FAL API response might be direct or wrapped
      const images = result.images || (result as any).data?.images
      expect(images).toBeDefined()
      expect(Array.isArray(images)).toBe(true)
      expect(images.length).toBeGreaterThan(0)
      expect(images[0].url).toBeDefined()

      // Download and save the test image
      const imageUrl = images[0].url
      const response = await fetch(imageUrl)
      const buffer = Buffer.from(await response.arrayBuffer())
      const filename = `validation-test-${Date.now()}.jpg`
      const filepath = path.join(testAssetsDir, filename)
      
      await fs.writeFile(filepath, buffer)
      console.log(`📸 Test image saved to: ${filepath}`)
      
      // Verify file was created
      const stats = await fs.stat(filepath)
      expect(stats.size).toBeGreaterThan(0)

    } catch (error) {
      console.error('❌ FAL API test failed:', error)
      throw error
    }
  }, 60000) // 60 second timeout
})