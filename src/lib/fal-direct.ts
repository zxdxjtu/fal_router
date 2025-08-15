import { fal } from '@fal-ai/client'

// Direct FAL client configuration for testing
// This bypasses the server proxy and uses the API key directly
export const falDirect = fal

// Configure with direct API key for integration tests
export const configureFalForTesting = (apiKey: string) => {
  falDirect.config({
    credentials: apiKey,
  })
}

export { falDirect as fal }