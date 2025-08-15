import { FALService } from './base'
import { FALResponse } from '@/types'

export interface MultiImageVideoRequest {
  imageUrls: string[]
  prompt: string
  negativePrompt?: string
  duration?: number // Duration in seconds
  fps?: number
  seed?: number
  guidanceScale?: number
  numInferenceSteps?: number
  transitionDuration?: number // Transition time between images
}

export interface MultiImageVideoResponse extends FALResponse {
  video: {
    url: string
    width: number
    height: number
    content_type: string
  }
  seed?: number
  timings?: Record<string, number>
  prompt?: string
}

export class MultiImageVideoService extends FALService {
  async generateVideo(
    model: string,
    request: MultiImageVideoRequest,
    options?: {
      onQueueUpdate?: (update: any) => void
    }
  ): Promise<MultiImageVideoResponse> {
    const input = {
      image_urls: request.imageUrls,
      prompt: request.prompt,
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.duration !== undefined && { duration: request.duration }),
      ...(request.fps !== undefined && { fps: request.fps }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale !== undefined && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps !== undefined && { num_inference_steps: request.numInferenceSteps }),
      ...(request.transitionDuration !== undefined && { transition_duration: request.transitionDuration }),
    }

    const result = await this.subscribe<MultiImageVideoResponse>(model, input, {
      logs: true,
      onQueueUpdate: options?.onQueueUpdate,
    })

    return result.data
  }

  async uploadImagesAndGenerateVideo(
    model: string,
    imageFiles: (File | Blob)[],
    request: Omit<MultiImageVideoRequest, 'imageUrls'>,
    options?: {
      onQueueUpdate?: (update: any) => void
    }
  ): Promise<MultiImageVideoResponse> {
    // Upload all images concurrently
    const imageUrls = await Promise.all(imageFiles.map(file => this.uploadFile(file)))

    // Generate the video
    return this.generateVideo(
      model,
      {
        ...request,
        imageUrls,
      },
      options
    )
  }

  async uploadImagesSequentiallyAndGenerateVideo(
    model: string,
    imageFiles: (File | Blob)[],
    request: Omit<MultiImageVideoRequest, 'imageUrls'>,
    options?: {
      onQueueUpdate?: (update: any) => void
      onImageUpload?: (index: number, total: number, url: string) => void
    }
  ): Promise<MultiImageVideoResponse> {
    const imageUrls: string[] = []

    // Upload images one by one with progress tracking
    for (let i = 0; i < imageFiles.length; i++) {
      const url = await this.uploadFile(imageFiles[i])
      imageUrls.push(url)

      if (options?.onImageUpload) {
        options.onImageUpload(i + 1, imageFiles.length, url)
      }
    }

    // Generate the video
    return this.generateVideo(
      model,
      {
        ...request,
        imageUrls,
      },
      options
    )
  }
}
