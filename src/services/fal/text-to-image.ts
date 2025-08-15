import { FALService } from './base'
import { FALResponse } from '@/types'

export interface TextToImageRequest {
  prompt: string
  negativePrompt?: string
  imageSize?:
    | 'square'
    | 'landscape'
    | 'portrait'
    | 'square_hd'
    | 'landscape_4_3'
    | 'landscape_16_9'
    | 'portrait_4_3'
    | 'portrait_16_9'
  numImages?: number
  seed?: number
  guidanceScale?: number
  numInferenceSteps?: number
  enableSafetyChecker?: boolean
}

export interface TextToImageResponse extends FALResponse {
  images: Array<{
    url: string
    width: number
    height: number
    content_type: string
  }>
  timings?: Record<string, number>
  seed?: number
  has_nsfw_concepts?: boolean[]
  prompt?: string
}

export class TextToImageService extends FALService {
  async generateImage(
    model: string,
    request: TextToImageRequest,
    options?: {
      onQueueUpdate?: (update: any) => void
    }
  ): Promise<TextToImageResponse> {
    const input = {
      prompt: request.prompt,
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.imageSize && { image_size: request.imageSize }),
      ...(request.numImages && { num_images: request.numImages }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps && { num_inference_steps: request.numInferenceSteps }),
      ...(request.enableSafetyChecker !== undefined && {
        enable_safety_checker: request.enableSafetyChecker,
      }),
    }

    const result = await this.subscribe<TextToImageResponse>(model, input, {
      logs: true,
      onQueueUpdate: options?.onQueueUpdate,
    })

    return result.data
  }

  async generateImageFast(
    model: string,
    request: TextToImageRequest
  ): Promise<TextToImageResponse> {
    const input = {
      prompt: request.prompt,
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.imageSize && { image_size: request.imageSize }),
      ...(request.numImages && { num_images: request.numImages }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps && { num_inference_steps: request.numInferenceSteps }),
      ...(request.enableSafetyChecker !== undefined && {
        enable_safety_checker: request.enableSafetyChecker,
      }),
    }

    const result = await this.run<TextToImageResponse>(model, input)
    return result.data
  }
}
