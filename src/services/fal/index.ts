export * from './base'
export * from './text-to-image'
export * from './text-to-video'
export * from './image-to-video'
export * from './multi-image-video'
export * from './storyboard'

import { TextToImageService } from './text-to-image'
import { TextToVideoService } from './text-to-video'
import { ImageToVideoService } from './image-to-video'
import { MultiImageVideoService } from './multi-image-video'
import { StoryboardService } from './storyboard'
import { FALServiceOptions } from './base'

export class FALServices {
  public readonly textToImage: TextToImageService
  public readonly textToVideo: TextToVideoService
  public readonly imageToVideo: ImageToVideoService
  public readonly multiImageVideo: MultiImageVideoService
  public readonly storyboard: StoryboardService

  constructor(options?: FALServiceOptions) {
    this.textToImage = new TextToImageService(options)
    this.textToVideo = new TextToVideoService(options)
    this.imageToVideo = new ImageToVideoService(options)
    this.multiImageVideo = new MultiImageVideoService(options)
    this.storyboard = new StoryboardService(options)
  }
}

// Default instance
export const falServices = new FALServices()
