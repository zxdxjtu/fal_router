import { FALService } from './base'
import { getModelById, IMAGE_TO_VIDEO_MODELS, VideoModelConfig } from '@/config/video-models'
import { VideoResult } from './text-to-video'

export interface ImageToVideoParams {
  prompt: string
  model: string
  image_url: string
  duration?: string
  resolution?: string
  aspect_ratio?: string
  negative_prompt?: string
  enable_audio?: boolean
  prompt_optimizer?: boolean
  cfg_scale?: number
  seed?: number
  [key: string]: any
}

export class ImageToVideoService extends FALService {
  private mapParametersToModel(params: ImageToVideoParams, modelConfig: VideoModelConfig): Record<string, any> {
    const mappedParams: Record<string, any> = {}
    
    // Always include required parameters
    mappedParams.prompt = params.prompt
    mappedParams.image_url = params.image_url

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
      case 'kling-i2v':
        // Kling image-to-video parameters
        if (params.duration) mappedParams.duration = parseInt(params.duration)
        if (params.aspect_ratio) mappedParams.aspect_ratio = params.aspect_ratio
        if (params.negative_prompt) mappedParams.negative_prompt = params.negative_prompt
        if (params.cfg_scale !== undefined) mappedParams.cfg_scale = parseFloat(params.cfg_scale.toString())
        break

      case 'hailuo-i2v':
        // Hailuo image-to-video uses different parameter structure
        if (params.duration) mappedParams.duration = parseInt(params.duration)
        if (params.resolution) mappedParams.resolution = params.resolution
        if (params.prompt_optimizer !== undefined) mappedParams.prompt_optimizer = params.prompt_optimizer
        break

      case 'veo3-i2v':
        // Veo3 image-to-video parameters
        if (params.resolution) mappedParams.resolution = params.resolution
        if (params.enable_audio !== undefined) mappedParams.enable_audio = params.enable_audio
        if (params.negative_prompt) mappedParams.negative_prompt = params.negative_prompt
        if (params.seed) mappedParams.seed = params.seed
        break
    }

    return mappedParams
  }

  private normalizeResponse(response: any, modelId: string): VideoResult {
    const result: VideoResult = {
      video: {
        url: '',
        width: 0,
        height: 0,
        duration: 0,
        fps: 24
      }
    }

    // Model-specific response parsing
    switch (modelId) {
      case 'kling-i2v':
        if (response.video) {
          result.video = {
            url: response.video.url,
            width: response.video.width || 1280,
            height: response.video.height || 720,
            duration: response.video.duration || 5,
            fps: 25 // Kling uses 25 fps
          }
          result.cost = response.cost
        }
        break

      case 'hailuo-i2v':
        if (response.video) {
          result.video = {
            url: response.video.url,
            width: response.video.width || 1280,
            height: response.video.height || 768,
            duration: response.video.duration,
            fps: 25 // Hailuo uses 25 fps
          }
          result.cost = response.cost
        }
        break

      case 'veo3-i2v':
        if (response.video) {
          result.video = {
            url: response.video.url,
            width: response.video.width,
            height: response.video.height,
            duration: 8, // Fixed 8 seconds for Veo3
            fps: 24
          }
          result.seed = response.seed
          result.cost = response.cost
        }
        break

      default:
        // Generic fallback
        if (response.video) {
          result.video = response.video
        }
    }

    return result
  }

  async generateVideo(params: ImageToVideoParams): Promise<VideoResult> {
    const modelConfig = getModelById(params.model)
    if (!modelConfig || modelConfig.type !== 'image-to-video') {
      throw new Error(`Invalid image-to-video model: ${params.model}`)
    }

    console.log(`🎬 [I2V] Starting ${modelConfig.name} video generation`)
    console.log(`📝 [I2V] Prompt: ${params.prompt}`)
    console.log(`🖼️ [I2V] Image URL: ${params.image_url}`)
    console.log(`⚙️ [I2V] Model: ${modelConfig.id} (${modelConfig.endpoint})`)

    // Validate prompt length
    if (params.prompt.length > modelConfig.capabilities.maxPromptLength) {
      throw new Error(`Prompt too long. Maximum ${modelConfig.capabilities.maxPromptLength} characters allowed for ${modelConfig.name}`)
    }

    // Validate image requirements
    if (modelConfig.capabilities.imageRequirements) {
      const requirements = modelConfig.capabilities.imageRequirements
      console.log(`🔍 [I2V] Image requirements: max ${requirements.maxSizeMB}MB, formats: ${requirements.formats.join(', ')}`)
    }

    // Map parameters to model-specific format
    const mappedParams = this.mapParametersToModel(params, modelConfig)
    
    console.log(`🔧 [I2V] Mapped parameters:`, JSON.stringify(mappedParams))

    try {
      const response = await this.callFalAPI(modelConfig.endpoint, mappedParams, true, {
        logs: true,
        onQueueUpdate: (update) => {
          console.log(`🔄 [I2V] Queue update:`, JSON.stringify(update))
          if (update.status) {
            console.log(`📊 [I2V] Status: ${update.status}`)
          }
          if (update.queue_position !== undefined) {
            console.log(`🏃 [I2V] Queue position: ${update.queue_position}`)
          }
        }
      })
      
      console.log(`✅ [I2V] Generation successful for ${modelConfig.name}`)
      console.log(`🎥 [I2V] Video URL:`, response.video?.url)
      console.log(`📋 [I2V] Full response:`, JSON.stringify(response, null, 2))

      return this.normalizeResponse(response, modelConfig.id)
    } catch (error) {
      console.error(`❌ [I2V] Generation failed for ${modelConfig.name}:`, error)
      console.error(`❌ [I2V] Error stack:`, error instanceof Error ? error.stack : 'No stack trace')
      throw error
    }
  }

  // Convenience methods for specific models
  async generateWithKling(prompt: string, imageUrl: string, options: Partial<ImageToVideoParams> = {}): Promise<VideoResult> {
    return this.generateVideo({
      prompt,
      image_url: imageUrl,
      model: 'kling-i2v',
      ...options
    })
  }

  async generateWithHailuo(prompt: string, imageUrl: string, options: Partial<ImageToVideoParams> = {}): Promise<VideoResult> {
    return this.generateVideo({
      prompt,
      image_url: imageUrl,
      model: 'hailuo-i2v',
      ...options
    })
  }

  async generateWithVeo3(prompt: string, imageUrl: string, options: Partial<ImageToVideoParams> = {}): Promise<VideoResult> {
    return this.generateVideo({
      prompt,
      image_url: imageUrl,
      model: 'veo3-i2v',
      ...options
    })
  }

  // Upload image file and get URL
  async uploadImage(file: File): Promise<string> {
    console.log(`📤 [I2V] Uploading image: ${file.name} (${file.size} bytes)`)
    
    const imageUrl = await this.uploadFile(file)
    
    console.log(`✅ [I2V] Image uploaded: ${imageUrl}`)
    return imageUrl
  }

  // Generate video from uploaded file
  async generateFromFile(params: Omit<ImageToVideoParams, 'image_url'> & { imageFile: File }): Promise<VideoResult> {
    const imageUrl = await this.uploadImage(params.imageFile)
    
    return this.generateVideo({
      ...params,
      image_url: imageUrl
    })
  }

  // Get available models
  static getAvailableModels(): VideoModelConfig[] {
    return IMAGE_TO_VIDEO_MODELS
  }

  // Validate parameters for a specific model
  static validateParameters(params: ImageToVideoParams): { valid: boolean; errors: string[] } {
    const errors: string[] = []
    const modelConfig = getModelById(params.model)

    if (!modelConfig || modelConfig.type !== 'image-to-video') {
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

    // Validate image URL
    if (!params.image_url) {
      errors.push('Image URL is required')
    }

    return { valid: errors.length === 0, errors }
  }

  // Validate image file
  static validateImageFile(file: File, modelId: string): { valid: boolean; errors: string[] } {
    const errors: string[] = []
    const modelConfig = getModelById(modelId)

    if (!modelConfig?.capabilities.imageRequirements) {
      return { valid: true, errors }
    }

    const requirements = modelConfig.capabilities.imageRequirements

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024)
    if (fileSizeMB > requirements.maxSizeMB) {
      errors.push(`File too large. Maximum size: ${requirements.maxSizeMB}MB`)
    }

    // Check format
    const fileExtension = file.name.split('.').pop()?.toLowerCase()
    if (fileExtension && !requirements.formats.includes(fileExtension)) {
      errors.push(`Unsupported format. Supported formats: ${requirements.formats.join(', ')}`)
    }

    return { valid: errors.length === 0, errors }
  }
}