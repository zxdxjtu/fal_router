import { configureFalForTesting } from '@/lib/fal-direct'

// Setup for integration tests with real FAL API
const setupRealAPITests = () => {
  const falApiKey = process.env.FAL_KEY
  
  if (!falApiKey) {
    throw new Error(`
      FAL_KEY environment variable is required for integration tests.
      Please set it in your environment:
      
      export FAL_KEY="your_fal_api_key_here"
      
      Or run tests with:
      FAL_KEY="your_key" npm run test:integration
    `)
  }

  // Configure FAL client with direct API access
  configureFalForTesting(falApiKey)
  
  console.log('✅ FAL API configured for integration tests')
}

export default setupRealAPITests