export interface VideoModelConfig {
  id: string
  name: string
  description: string
  endpoint: string
  type: 'text-to-video' | 'image-to-video'
  parameters: {
    [key: string]: {
      type: 'string' | 'number' | 'boolean' | 'select' | 'file'
      required?: boolean
      default?: any
      options?: string[] | number[]
      min?: number
      max?: number
      description: string
    }
  }
  capabilities: {
    maxDuration: number
    aspectRatios: string[]
    resolutions: string[]
    maxPromptLength: number
    supportsCameraControl?: boolean
    supportsAudio?: boolean
    supportsMultipleImages?: boolean
    imageRequirements?: {
      maxSizeMB: number
      formats: string[]
      aspectRatioRange?: [number, number] // [min, max] as decimals
    }
  }
}

export const TEXT_TO_VIDEO_MODELS: VideoModelConfig[] = [
  {
    id: 'kling',
    name: 'Kling v2.1',
    description: 'Top-tier text-to-video with unparalleled motion fluidity and cinematic visuals',
    endpoint: 'fal-ai/kling-video/v2.1/master/text-to-video',
    type: 'text-to-video',
    parameters: {
      prompt: {
        type: 'string',
        required: true,
        description: 'Detailed text description for video generation'
      },
      duration: {
        type: 'select',
        options: ['5', '10'],
        default: '5',
        description: 'Video duration in seconds'
      },
      aspect_ratio: {
        type: 'select',
        options: ['16:9', '9:16', '1:1'],
        default: '16:9',
        description: 'Video aspect ratio'
      },
      negative_prompt: {
        type: 'string',
        default: 'blur, distort, and low quality',
        description: 'What to avoid in the generated video'
      },
      cfg_scale: {
        type: 'number',
        min: 0,
        max: 1,
        default: 0.5,
        description: 'How closely the model follows the prompt'
      }
    },
    capabilities: {
      maxDuration: 10,
      aspectRatios: ['16:9', '9:16', '1:1'],
      resolutions: ['720p'],
      maxPromptLength: 2500,
      supportsCameraControl: true
    }
  },
  {
    id: 'hailuo',
    name: 'Hailuo 02',
    description: 'Advanced motion and storytelling with camera movement controls',
    endpoint: 'fal-ai/minimax/hailuo-02/standard/text-to-video',
    type: 'text-to-video',
    parameters: {
      prompt: {
        type: 'string',
        required: true,
        description: 'Text description with optional camera movements [Movement1, Movement2]'
      },
      duration: {
        type: 'select',
        options: ['6', '10'],
        default: '6',
        description: 'Video duration in seconds (10s not available for 1080p)'
      },
      prompt_optimizer: {
        type: 'boolean',
        default: true,
        description: 'Automatically optimize prompt for better results'
      }
    },
    capabilities: {
      maxDuration: 10,
      aspectRatios: ['16:9'], // Inferred from docs
      resolutions: ['768p', '1080p'],
      maxPromptLength: 2000,
      supportsCameraControl: true
    }
  },
  {
    id: 'veo3',
    name: 'Veo3 Fast',
    description: 'Google\'s Veo 3 - faster and more cost effective with audio generation',
    endpoint: 'fal-ai/veo3/fast',
    type: 'text-to-video',
    parameters: {
      prompt: {
        type: 'string',
        required: true,
        description: 'Descriptive text for video generation'
      },
      aspect_ratio: {
        type: 'select',
        options: ['16:9', '9:16', '1:1'],
        default: '16:9',
        description: 'Video aspect ratio'
      },
      resolution: {
        type: 'select',
        options: ['720p', '1080p'],
        default: '720p',
        description: 'Output video resolution'
      },
      enable_audio: {
        type: 'boolean',
        default: true,
        description: 'Generate audio for the video'
      },
      negative_prompt: {
        type: 'string',
        description: 'What to avoid in the generated video'
      },
      seed: {
        type: 'number',
        description: 'Seed for reproducible generation'
      }
    },
    capabilities: {
      maxDuration: 8,
      aspectRatios: ['16:9', '9:16', '1:1'],
      resolutions: ['720p', '1080p'],
      maxPromptLength: 1000, // Estimated based on examples
      supportsAudio: true
    }
  }
]

export const IMAGE_TO_VIDEO_MODELS: VideoModelConfig[] = [
  {
    id: 'kling-i2v',
    name: 'Kling v2.1 I2V',
    description: 'Premium image-to-video with unparalleled motion fluidity and cinematic visuals',
    endpoint: 'fal-ai/kling-video/v2.1/master/image-to-video',
    type: 'image-to-video',
    parameters: {
      prompt: {
        type: 'string',
        required: true,
        description: 'Detailed description of desired motion and animation'
      },
      image_url: {
        type: 'file',
        required: true,
        description: 'Source image to animate'
      },
      duration: {
        type: 'select',
        options: ['5', '10'],
        default: '5',
        description: 'Video duration in seconds'
      },
      aspect_ratio: {
        type: 'select',
        options: ['16:9', '9:16', '1:1'],
        default: '16:9',
        description: 'Video aspect ratio'
      },
      negative_prompt: {
        type: 'string',
        default: 'blur, distort, and low quality',
        description: 'What to avoid in the generated video'
      },
      cfg_scale: {
        type: 'number',
        min: 0,
        max: 1,
        default: 0.5,
        description: 'How closely the model follows the prompt'
      }
    },
    capabilities: {
      maxDuration: 10,
      aspectRatios: ['16:9', '9:16', '1:1'],
      resolutions: ['720p'],
      maxPromptLength: 2500,
      supportsCameraControl: true,
      imageRequirements: {
        maxSizeMB: 10,
        formats: ['jpg', 'jpeg', 'png', 'webp'],
        aspectRatioRange: [0.5, 2.0]
      }
    }
  },
  {
    id: 'hailuo-i2v',
    name: 'Hailuo 02 I2V',
    description: 'Bring static images to life with professional-quality animation',
    endpoint: 'fal-ai/minimax-video/image-to-video',
    type: 'image-to-video',
    parameters: {
      prompt: {
        type: 'string',
        required: true,
        description: 'Describe the desired motion/animation for the image'
      },
      image_url: {
        type: 'file',
        required: true,
        description: 'Source image to animate'
      },
      duration: {
        type: 'select',
        options: ['6', '10'],
        default: '6',
        description: 'Video duration in seconds'
      },
      resolution: {
        type: 'select',
        options: ['512p', '768p'],
        default: '768p',
        description: 'Output video resolution'
      },
      prompt_optimizer: {
        type: 'boolean',
        default: true,
        description: 'Automatically optimize motion description'
      }
    },
    capabilities: {
      maxDuration: 10,
      aspectRatios: ['flexible'], // 2:5 to 5:2 range
      resolutions: ['512p', '768p'],
      maxPromptLength: 2000,
      imageRequirements: {
        maxSizeMB: 20,
        formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'],
        aspectRatioRange: [0.4, 2.5] // 2:5 to 5:2
      }
    }
  },
  {
    id: 'veo3-i2v',
    name: 'Veo3 I2V',
    description: 'Natural motion and realistic animations with audio generation',
    endpoint: 'fal-ai/veo3/fast/image-to-video',
    type: 'image-to-video',
    parameters: {
      prompt: {
        type: 'string',
        required: true,
        description: 'Describe how the image should be animated'
      },
      image_url: {
        type: 'file',
        required: true,
        description: 'Input image to animate'
      },
      resolution: {
        type: 'select',
        options: ['720p', '1080p'],
        default: '720p',
        description: 'Output video resolution'
      },
      enable_audio: {
        type: 'boolean',
        default: true,
        description: 'Generate audio for the video'
      },
      negative_prompt: {
        type: 'string',
        description: 'What to avoid in the animation'
      },
      seed: {
        type: 'number',
        description: 'Seed for reproducible generation'
      }
    },
    capabilities: {
      maxDuration: 8,
      aspectRatios: ['16:9'], // Will crop to 16:9
      resolutions: ['720p', '1080p'],
      maxPromptLength: 1000,
      supportsAudio: true,
      imageRequirements: {
        maxSizeMB: 8,
        formats: ['jpg', 'jpeg', 'png', 'webp'],
        aspectRatioRange: [0.5, 2.0] // Will crop to 16:9
      }
    }
  }
]

export const ALL_VIDEO_MODELS = [...TEXT_TO_VIDEO_MODELS, ...IMAGE_TO_VIDEO_MODELS]

export function getModelById(id: string): VideoModelConfig | undefined {
  return ALL_VIDEO_MODELS.find(model => model.id === id)
}

export function getModelsByType(type: 'text-to-video' | 'image-to-video'): VideoModelConfig[] {
  return ALL_VIDEO_MODELS.filter(model => model.type === type)
}