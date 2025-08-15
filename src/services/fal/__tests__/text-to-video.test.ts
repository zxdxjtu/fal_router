import { TextToVideoService, TextToVideoRequest, TextToVideoResponse } from '../text-to-video'
import { FALService } from '../base'

describe('TextToVideoService', () => {
  let service: TextToVideoService
  let mockSubscribe: jest.Mock

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Setup service
    service = new TextToVideoService({
      timeout: 60000,
      maxRetries: 3,
    })
    
    // Access mock functions
    mockSubscribe = jest.fn()
    
    // Mock the base service methods
    jest.spyOn(service, 'subscribe').mockImplementation(mockSubscribe)
  })

  describe('generateVideo', () => {
    const mockResponse: TextToVideoResponse = {
      video: {
        url: 'https://example.com/video.mp4',
        width: 1280,
        height: 720,
        content_type: 'video/mp4',
      },
      seed: 12345,
      timings: {
        inference: 25.5,
        total: 30.2,
      },
      prompt: 'A peaceful ocean sunset with gentle waves',
    }

    it('should generate video with minimal request', async () => {
      const request: TextToVideoRequest = {
        prompt: 'A peaceful ocean sunset with gentle waves',
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: 'A peaceful ocean sunset with gentle waves',
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should generate video with all optional parameters', async () => {
      const request: TextToVideoRequest = {
        prompt: 'A bustling city street at night with neon lights',
        negativePrompt: 'blurry, distorted, low quality',
        videoSize: 'landscape',
        duration: 5,
        fps: 24,
        seed: 98765,
        guidanceScale: 7.5,
        numInferenceSteps: 50,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: 'A bustling city street at night with neon lights',
          negative_prompt: 'blurry, distorted, low quality',
          video_size: 'landscape',
          duration: 5,
          fps: 24,
          seed: 98765,
          guidance_scale: 7.5,
          num_inference_steps: 50,
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle onQueueUpdate callback', async () => {
      const request: TextToVideoRequest = {
        prompt: 'Test video generation with callback',
      }
      const mockCallback = jest.fn()

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/cogvideox-5b', request, {
        onQueueUpdate: mockCallback,
      })

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        expect.any(Object),
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
    })

    it('should exclude undefined optional parameters', async () => {
      const request: TextToVideoRequest = {
        prompt: 'Simple video test',
        negativePrompt: undefined,
        videoSize: undefined,
        duration: undefined,
        fps: undefined,
        seed: undefined,
        guidanceScale: undefined,
        numInferenceSteps: undefined,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: 'Simple video test',
        },
        expect.any(Object)
      )
    })

    it('should handle subscription errors', async () => {
      const request: TextToVideoRequest = {
        prompt: 'Error test prompt',
      }

      const error = new Error('Video generation failed')
      mockSubscribe.mockRejectedValue(error)

      await expect(service.generateVideo('fal-ai/cogvideox-5b', request)).rejects.toThrow(
        'Video generation failed'
      )
    })

    it('should handle zero values for numeric parameters', async () => {
      const request: TextToVideoRequest = {
        prompt: 'Zero values test',
        duration: 0,
        fps: 0,
        seed: 0,
        guidanceScale: 0,
        numInferenceSteps: 0,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: 'Zero values test',
          duration: 0,
          fps: 0,
          seed: 0,
          guidance_scale: 0,
          num_inference_steps: 0,
        },
        expect.any(Object)
      )
    })
  })

  describe('Input validation and edge cases', () => {
    it('should handle empty prompt', async () => {
      const request: TextToVideoRequest = {
        prompt: '',
      }

      const mockResponse: TextToVideoResponse = {
        video: {
          url: 'https://example.com/empty-prompt.mp4',
          width: 512,
          height: 512,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        { prompt: '' },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle very long prompt', async () => {
      const longPrompt = 'A cinematic scene with dramatic lighting and complex composition. '.repeat(20)
      const request: TextToVideoRequest = {
        prompt: longPrompt,
      }

      const mockResponse: TextToVideoResponse = {
        video: {
          url: 'https://example.com/long-prompt.mp4',
          width: 1920,
          height: 1080,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(result).toEqual(mockResponse)
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        { prompt: longPrompt },
        expect.any(Object)
      )
    })

    it('should handle maximum duration', async () => {
      const request: TextToVideoRequest = {
        prompt: 'Long duration video test',
        duration: 10,
      }

      const mockResponse: TextToVideoResponse = {
        video: {
          url: 'https://example.com/long-video.mp4',
          width: 1024,
          height: 576,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: 'Long duration video test',
          duration: 10,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle high fps value', async () => {
      const request: TextToVideoRequest = {
        prompt: 'High fps video test',
        fps: 60,
      }

      const mockResponse: TextToVideoResponse = {
        video: {
          url: 'https://example.com/high-fps.mp4',
          width: 1280,
          height: 720,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: 'High fps video test',
          fps: 60,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('Different video sizes', () => {
    const videoSizes = ['square', 'landscape', 'portrait'] as const

    it.each(videoSizes)('should handle video size: %s', async (videoSize) => {
      const request: TextToVideoRequest = {
        prompt: `Test video with ${videoSize} orientation`,
        videoSize,
      }

      const mockResponse: TextToVideoResponse = {
        video: {
          url: `https://example.com/${videoSize}-video.mp4`,
          width: videoSize === 'landscape' ? 1280 : videoSize === 'portrait' ? 720 : 1024,
          height: videoSize === 'landscape' ? 720 : videoSize === 'portrait' ? 1280 : 1024,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: `Test video with ${videoSize} orientation`,
          video_size: videoSize,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('Service configuration', () => {
    it('should use default configuration when none provided', () => {
      const defaultService = new TextToVideoService()
      expect(defaultService).toBeInstanceOf(FALService)
      expect(defaultService).toBeInstanceOf(TextToVideoService)
    })

    it('should accept custom timeout configuration for long video generation', () => {
      const customService = new TextToVideoService({
        timeout: 120000, // 2 minutes for video generation
        maxRetries: 2,
      })
      expect(customService).toBeInstanceOf(TextToVideoService)
    })
  })

  describe('Complex scenarios', () => {
    it('should handle video generation with multiple parameters and callback', async () => {
      const request: TextToVideoRequest = {
        prompt: 'A futuristic cityscape with flying cars and holographic billboards',
        negativePrompt: 'static, motionless, blurry',
        videoSize: 'landscape',
        duration: 6,
        fps: 30,
        seed: 42,
        guidanceScale: 8.0,
        numInferenceSteps: 40,
      }

      const mockCallback = jest.fn()
      let callbackCount = 0
      mockCallback.mockImplementation((update) => {
        callbackCount++
        expect(update).toBeDefined()
      })

      const mockResponse: TextToVideoResponse = {
        video: {
          url: 'https://example.com/complex-video.mp4',
          width: 1920,
          height: 1080,
          content_type: 'video/mp4',
        },
        seed: 42,
        timings: {
          inference: 45.8,
          total: 52.3,
        },
        prompt: request.prompt,
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/cogvideox-5b', request, {
        onQueueUpdate: mockCallback,
      })

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: request.prompt,
          negative_prompt: request.negativePrompt,
          video_size: request.videoSize,
          duration: request.duration,
          fps: request.fps,
          seed: request.seed,
          guidance_scale: request.guidanceScale,
          num_inference_steps: request.numInferenceSteps,
        },
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
      expect(result).toEqual(mockResponse)
      expect(result.seed).toBe(42)
    })

    it('should handle service timeout during long video generation', async () => {
      const request: TextToVideoRequest = {
        prompt: 'Very complex and detailed animation scene',
        duration: 10,
        numInferenceSteps: 100,
      }

      const timeoutError = new Error('Request timeout')
      mockSubscribe.mockRejectedValue(timeoutError)

      await expect(
        service.generateVideo('fal-ai/cogvideox-5b', request)
      ).rejects.toThrow('Request timeout')

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/cogvideox-5b',
        {
          prompt: 'Very complex and detailed animation scene',
          duration: 10,
          num_inference_steps: 100,
        },
        expect.any(Object)
      )
    })
  })
})