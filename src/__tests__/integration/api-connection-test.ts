import { fal } from '@fal-ai/client'

// Simple diagnostic test to validate FAL API connection
export const testFALConnection = async () => {
  if (!process.env.FAL_KEY) {
    throw new Error('FAL_KEY environment variable not set')
  }

  // Configure FAL client
  fal.config({
    credentials: process.env.FAL_KEY,
  })

  console.log('🔍 Testing FAL API connection...')
  
  try {
    // Try a simple API call to test connection
    const result = await fal.run('fal-ai/flux/schnell', {
      input: {
        prompt: 'test connection - a simple blue circle',
        image_size: 'square',
        num_images: 1,
        num_inference_steps: 1
      }
    })

    console.log('✅ FAL API connection successful!')
    console.log('📊 Response structure:', Object.keys(result))
    
    return result
  } catch (error) {
    console.error('❌ FAL API connection failed:', error)
    throw error
  }
}

// Run test if called directly
if (require.main === module) {
  testFALConnection()
    .then((result) => {
      console.log('🎉 Connection test passed!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Connection test failed:', error.message)
      process.exit(1)
    })
}