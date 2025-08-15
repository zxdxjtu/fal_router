import { fal } from '@fal-ai/client'

// Configure fal client to use server proxy
fal.config({
  proxyUrl: '/api/fal/proxy',
})

export { fal }
