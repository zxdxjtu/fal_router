import {
  type User,
  type Generation,
  type GenerationType,
  type GenerationStatus,
} from '@prisma/client'

export type { User, Generation, GenerationType, GenerationStatus }

export interface GenerationRequest {
  type: GenerationType
  prompt: string
  negativePrompt?: string
  model: string
  imageUrl?: string
  imageUrls?: string[]
  width?: number
  height?: number
  duration?: number
  fps?: number
  seed?: number
  steps?: number
  guidance?: number
}

export interface GenerationResponse {
  id: string
  status: GenerationStatus
  outputUrls: string[]
  thumbnailUrl?: string
  metadata?: Record<string, any>
  error?: string
  creditsCost: number
}

export interface FALResponse {
  images?: Array<{
    url: string
    width: number
    height: number
    content_type: string
  }>
  video?: {
    url: string
    width: number
    height: number
    content_type: string
  }
  seed?: number
  nsfw_content_detected?: boolean
  has_nsfw_concepts?: boolean[]
}

export interface FALError {
  detail: Array<{
    type: string
    loc: string[]
    msg: string
    input?: any
    ctx?: Record<string, any>
  }>
}

export interface ModelEndpoint {
  id: string
  name: string
  description: string
  category: GenerationType
  endpoint: string
  isActive: boolean
  baseCost: number
  supportedSizes: string[]
  maxDuration?: number
  maxResolution?: string
  maxPromptLength: number
  minSteps: number
  maxSteps: number
}
