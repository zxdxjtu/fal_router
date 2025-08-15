import { TextToImageService, TextToImageRequest, TextToImageResponse } from '../text-to-image'
import { FALService } from '../base'

describe('TextToImageService', () => {
  let service: TextToImageService
  let mockSubscribe: jest.Mock
  let mockRun: jest.Mock

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Setup service
    service = new TextToImageService({
      timeout: 30000,
      maxRetries: 3,
    })
    
    // Access mock functions
    mockSubscribe = jest.fn()
    mockRun = jest.fn()
    
    // Mock the base service methods
    jest.spyOn(service, 'subscribe').mockImplementation(mockSubscribe)
    jest.spyOn(service, 'run').mockImplementation(mockRun)
  })

  describe('generateImage', () => {
    const mockResponse: TextToImageResponse = {
      images: [
        {
          url: 'https://example.com/image.jpg',
          width: 1024,
          height: 1024,
          content_type: 'image/jpeg',
        },
      ],
      timings: {
        inference: 2.5,
      },
      seed: 12345,
      has_nsfw_concepts: [false],
      prompt: 'A beautiful landscape',
    }

    it('should generate image with minimal request', async () => {
      const request: TextToImageRequest = {
        prompt: 'A beautiful landscape',
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        {
          prompt: 'A beautiful landscape',
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should generate image with all optional parameters', async () => {
      const request: TextToImageRequest = {
        prompt: 'A futuristic cityscape',
        negativePrompt: 'blurry, low quality',
        imageSize: 'landscape_16_9',
        numImages: 2,
        seed: 42,
        guidanceScale: 7.5,
        numInferenceSteps: 50,
        enableSafetyChecker: true,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        {
          prompt: 'A futuristic cityscape',
          negative_prompt: 'blurry, low quality',
          image_size: 'landscape_16_9',
          num_images: 2,
          seed: 42,
          guidance_scale: 7.5,
          num_inference_steps: 50,
          enable_safety_checker: true,
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle onQueueUpdate callback', async () => {
      const request: TextToImageRequest = {
        prompt: 'Test prompt',
      }
      const mockCallback = jest.fn()

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateImage('fal-ai/flux/dev', request, {
        onQueueUpdate: mockCallback,
      })

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        expect.any(Object),
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
    })

    it('should exclude undefined optional parameters', async () => {
      const request: TextToImageRequest = {
        prompt: 'Test prompt',
        negativePrompt: undefined,
        imageSize: undefined,
        numImages: undefined,
        seed: undefined,
        guidanceScale: undefined,
        numInferenceSteps: undefined,
        enableSafetyChecker: undefined,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        {
          prompt: 'Test prompt',
        },
        expect.any(Object)
      )
    })

    it('should handle enableSafetyChecker when explicitly set to false', async () => {
      const request: TextToImageRequest = {
        prompt: 'Test prompt',
        enableSafetyChecker: false,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        {
          prompt: 'Test prompt',
          enable_safety_checker: false,
        },
        expect.any(Object)
      )
    })

    it('should handle subscription errors', async () => {
      const request: TextToImageRequest = {
        prompt: 'Test prompt',
      }

      const error = new Error('Subscription failed')
      mockSubscribe.mockRejectedValue(error)

      await expect(service.generateImage('fal-ai/flux/dev', request)).rejects.toThrow(
        'Subscription failed'
      )
    })
  })

  describe('generateImageFast', () => {
    const mockResponse: TextToImageResponse = {
      images: [
        {
          url: 'https://example.com/fast-image.jpg',
          width: 512,
          height: 512,
          content_type: 'image/jpeg',
        },
      ],
      seed: 98765,
    }

    it('should generate image fast with minimal request', async () => {
      const request: TextToImageRequest = {
        prompt: 'Quick test image',
      }

      mockRun.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImageFast('fal-ai/flux/schnell', request)

      expect(mockRun).toHaveBeenCalledWith('fal-ai/flux/schnell', {
        prompt: 'Quick test image',
      })
      expect(result).toEqual(mockResponse)
    })

    it('should generate image fast with all optional parameters', async () => {
      const request: TextToImageRequest = {
        prompt: 'Fast generation test',
        negativePrompt: 'artifacts, distorted',
        imageSize: 'square_hd',
        numImages: 1,
        seed: 123,
        guidanceScale: 3.5,
        numInferenceSteps: 4,
        enableSafetyChecker: false,
      }

      mockRun.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImageFast('fal-ai/flux/schnell', request)

      expect(mockRun).toHaveBeenCalledWith('fal-ai/flux/schnell', {
        prompt: 'Fast generation test',
        negative_prompt: 'artifacts, distorted',
        image_size: 'square_hd',
        num_images: 1,
        seed: 123,
        guidance_scale: 3.5,
        num_inference_steps: 4,
        enable_safety_checker: false,
      })
      expect(result).toEqual(mockResponse)
    })

    it('should handle run method errors', async () => {
      const request: TextToImageRequest = {
        prompt: 'Test prompt',
      }

      const error = new Error('Run method failed')
      mockRun.mockRejectedValue(error)

      await expect(
        service.generateImageFast('fal-ai/flux/schnell', request)
      ).rejects.toThrow('Run method failed')
    })
  })

  describe('Input validation and edge cases', () => {
    it('should handle empty prompt', async () => {
      const request: TextToImageRequest = {
        prompt: '',
      }

      const mockResponse: TextToImageResponse = {
        images: [],
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        { prompt: '' },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle very long prompt', async () => {
      const longPrompt = 'A'.repeat(1000)
      const request: TextToImageRequest = {
        prompt: longPrompt,
      }

      const mockResponse: TextToImageResponse = {
        images: [
          {
            url: 'https://example.com/long-prompt-image.jpg',
            width: 1024,
            height: 1024,
            content_type: 'image/jpeg',
          },
        ],
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImage('fal-ai/flux/dev', request)

      expect(result).toEqual(mockResponse)
    })

    it('should handle zero seed value', async () => {
      const request: TextToImageRequest = {
        prompt: 'Test with zero seed',
        seed: 0,
      }

      const mockResponse: TextToImageResponse = {
        images: [
          {
            url: 'https://example.com/zero-seed.jpg',
            width: 512,
            height: 512,
            content_type: 'image/jpeg',
          },
        ],
        seed: 0,
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        {
          prompt: 'Test with zero seed',
          seed: 0,
        },
        expect.any(Object)
      )
      expect(result.seed).toBe(0)
    })

    it('should handle maximum values for parameters', async () => {
      const request: TextToImageRequest = {
        prompt: 'Maximum parameters test',
        numImages: 4,
        guidanceScale: 20,
        numInferenceSteps: 100,
      }

      const mockResponse: TextToImageResponse = {
        images: Array(4).fill({
          url: 'https://example.com/max-params.jpg',
          width: 1024,
          height: 1024,
          content_type: 'image/jpeg',
        }),
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        {
          prompt: 'Maximum parameters test',
          num_images: 4,
          guidance_scale: 20,
          num_inference_steps: 100,
        },
        expect.any(Object)
      )
      expect(result.images).toHaveLength(4)
    })
  })

  describe('Service configuration', () => {
    it('should use default configuration when none provided', () => {
      const defaultService = new TextToImageService()
      expect(defaultService).toBeInstanceOf(FALService)
      expect(defaultService).toBeInstanceOf(TextToImageService)
    })

    it('should accept custom timeout configuration', () => {
      const customService = new TextToImageService({
        timeout: 60000,
        maxRetries: 5,
      })
      expect(customService).toBeInstanceOf(TextToImageService)
    })
  })

  describe('Different image sizes', () => {
    const imageSizes = [
      'square',
      'landscape',
      'portrait',
      'square_hd',
      'landscape_4_3',
      'landscape_16_9',
      'portrait_4_3',
      'portrait_16_9',
    ] as const

    it.each(imageSizes)('should handle image size: %s', async (imageSize) => {
      const request: TextToImageRequest = {
        prompt: `Test image with ${imageSize} size`,
        imageSize,
      }

      const mockResponse: TextToImageResponse = {
        images: [
          {
            url: `https://example.com/${imageSize}-image.jpg`,
            width: imageSize.includes('landscape') ? 1024 : 512,
            height: imageSize.includes('portrait') ? 1024 : 512,
            content_type: 'image/jpeg',
          },
        ],
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateImage('fal-ai/flux/dev', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/flux/dev',
        {
          prompt: `Test image with ${imageSize} size`,
          image_size: imageSize,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })
  })
})