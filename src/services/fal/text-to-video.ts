import { FALService } from './base'
import { getModelById, TEXT_TO_VIDEO_MODELS, VideoModelConfig } from '@/config/video-models'

export interface TextToVideoParams {
  prompt: string
  model: string
  duration?: string
  aspect_ratio?: string
  resolution?: string
  negative_prompt?: string
  cfg_scale?: number
  enable_audio?: boolean
  prompt_optimizer?: boolean
  seed?: number
  [key: string]: any
}

export interface VideoResult {
  video: {
    url: string
    width?: number
    height?: number
    duration?: number
    fps?: number
  }
  seed?: number
  cost?: number
  [key: string]: any
}

export class TextToVideoService extends FALService {
  private mapParametersToModel(params: TextToVideoParams, modelConfig: VideoModelConfig): Record<string, any> {
    const mappedParams: Record<string, any> = {}
    
    // Always include required prompt
    mappedParams.prompt = params.prompt

    // Map parameters based on model configuration
    Object.entries(modelConfig.parameters).forEach(([paramName, paramConfig]) => {
      if (params[paramName] !== undefined) {
        mappedParams[paramName] = params[paramName]
      } else if (paramConfig.default !== undefined) {
        mappedParams[paramName] = paramConfig.default
      }
    })

    // Model-specific parameter mapping
    switch (modelConfig.id) {
      case 'kling':
        // Kling uses specific parameter names
        if (params.aspect_ratio) mappedParams.aspect_ratio = params.aspect_ratio
        if (params.duration) mappedParams.duration = params.duration
        if (params.cfg_scale !== undefined) mappedParams.cfg_scale = params.cfg_scale
        if (params.negative_prompt) mappedParams.negative_prompt = params.negative_prompt
        break

      case 'hailuo':
        // Hailuo uses different parameter structure
        if (params.duration) mappedParams.duration = parseInt(params.duration)
        if (params.prompt_optimizer !== undefined) mappedParams.prompt_optimizer = params.prompt_optimizer
        break

      case 'veo3':
        // Veo3 uses its own parameter structure
        if (params.aspect_ratio) mappedParams.aspect_ratio = params.aspect_ratio
        if (params.resolution) mappedParams.resolution = params.resolution
        if (params.enable_audio !== undefined) mappedParams.enable_audio = params.enable_audio
        if (params.negative_prompt) mappedParams.negative_prompt = params.negative_prompt
        if (params.seed) mappedParams.seed = params.seed
        break
    }

    return mappedParams
  }

  private normalizeResponse(response: any, modelId: string): VideoResult {
    console.log(`🔍 [T2V] Normalizing response for ${modelId}:`, JSON.stringify(response, null, 2))
    
    const result: VideoResult = {
      video: {
        url: '',
        width: 0,
        height: 0,
        duration: 0,
        fps: 24
      }
    }

    // Handle different possible response structures
    const videoData = response.video || response.data?.video || response

    if (!videoData || !videoData.url) {
      console.error(`❌ [T2V] No video URL found in response for ${modelId}`)
      throw new Error(`No video generated - invalid response format for ${modelId}`)
    }

    // Extract video information with fallbacks
    result.video = {
      url: videoData.url,
      width: videoData.width || 1280,
      height: videoData.height || 720,
      duration: videoData.duration || 8,
      fps: videoData.fps || 24
    }

    // Model-specific adjustments and additional data
    switch (modelId) {
      case 'kling':
        result.video.fps = videoData.fps || 24
        result.seed = response.seed
        break

      case 'hailuo':
        result.video.fps = 25 // Hailuo uses 25 fps
        result.cost = response.cost
        break

      case 'veo3':
        result.video.duration = 8 // Veo3 fixed duration
        result.video.fps = 24
        result.seed = response.seed
        result.cost = response.cost
        break
    }

    // Additional response data
    if (response.seed !== undefined) result.seed = response.seed
    if (response.cost !== undefined) result.cost = response.cost

    console.log(`✅ [T2V] Normalized result:`, JSON.stringify(result, null, 2))
    
    return result
  }

  async generateVideo(params: TextToVideoParams): Promise<VideoResult> {
    const modelConfig = getModelById(params.model)
    if (!modelConfig || modelConfig.type !== 'text-to-video') {
      throw new Error(`Invalid text-to-video model: ${params.model}`)
    }

    console.log(`🎬 [T2V] Starting ${modelConfig.name} video generation`)
    console.log(`📝 [T2V] Prompt: ${params.prompt}`)
    console.log(`⚙️ [T2V] Model: ${modelConfig.id} (${modelConfig.endpoint})`)

    // Validate prompt length
    if (params.prompt.length > modelConfig.capabilities.maxPromptLength) {
      throw new Error(`Prompt too long. Maximum ${modelConfig.capabilities.maxPromptLength} characters allowed for ${modelConfig.name}`)
    }

    // Map parameters to model-specific format
    const mappedParams = this.mapParametersToModel(params, modelConfig)
    
    console.log(`🔧 [T2V] Mapped parameters:`, JSON.stringify(mappedParams))

    try {
      const response = await this.callFalAPI(modelConfig.endpoint, mappedParams, true, {
        logs: true,
        onQueueUpdate: (update) => {
          console.log(`🔄 [T2V] Queue update:`, JSON.stringify(update))
          if (update.status) {
            console.log(`📊 [T2V] Status: ${update.status}`)
          }
          if (update.queue_position !== undefined) {
            console.log(`🏃 [T2V] Queue position: ${update.queue_position}`)
          }
        }
      })
      
      console.log(`✅ [T2V] Generation successful for ${modelConfig.name}`)
      console.log(`🎥 [T2V] Video URL:`, response.video?.url)
      console.log(`📋 [T2V] Full response:`, JSON.stringify(response, null, 2))

      return this.normalizeResponse(response, modelConfig.id)
    } catch (error) {
      console.error(`❌ [T2V] Generation failed for ${modelConfig.name}:`, error)
      console.error(`❌ [T2V] Error stack:`, error instanceof Error ? error.stack : 'No stack trace')
      throw error
    }
  }

  // Convenience methods for specific models
  async generateWithKling(prompt: string, options: Partial<TextToVideoParams> = {}): Promise<VideoResult> {
    return this.generateVideo({
      prompt,
      model: 'kling',
      ...options
    })
  }

  async generateWithHailuo(prompt: string, options: Partial<TextToVideoParams> = {}): Promise<VideoResult> {
    return this.generateVideo({
      prompt,
      model: 'hailuo',
      ...options
    })
  }

  async generateWithVeo3(prompt: string, options: Partial<TextToVideoParams> = {}): Promise<VideoResult> {
    return this.generateVideo({
      prompt,
      model: 'veo3',
      ...options
    })
  }

  // Get available models
  static getAvailableModels(): VideoModelConfig[] {
    return TEXT_TO_VIDEO_MODELS
  }

  // Validate parameters for a specific model
  static validateParameters(params: TextToVideoParams): { valid: boolean; errors: string[] } {
    const errors: string[] = []
    const modelConfig = getModelById(params.model)

    if (!modelConfig || modelConfig.type !== 'text-to-video') {
      errors.push(`Invalid model: ${params.model}`)
      return { valid: false, errors }
    }

    // Check required parameters
    Object.entries(modelConfig.parameters).forEach(([paramName, paramConfig]) => {
      if (paramConfig.required && params[paramName] === undefined) {
        errors.push(`Missing required parameter: ${paramName}`)
      }
    })

    // Check prompt length
    if (params.prompt && params.prompt.length > modelConfig.capabilities.maxPromptLength) {
      errors.push(`Prompt too long. Maximum ${modelConfig.capabilities.maxPromptLength} characters allowed`)
    }

    return { valid: errors.length === 0, errors }
  }
}