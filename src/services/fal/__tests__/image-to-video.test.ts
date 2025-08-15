import { ImageToVideoService, ImageToVideoRequest, ImageToVideoResponse } from '../image-to-video'
import { FALService } from '../base'

describe('ImageToVideoService', () => {
  let service: ImageToVideoService
  let mockSubscribe: jest.Mock
  let mockUploadFile: jest.Mock

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Setup service
    service = new ImageToVideoService({
      timeout: 60000,
      maxRetries: 3,
    })
    
    // Access mock functions
    mockSubscribe = jest.fn()
    mockUploadFile = jest.fn()
    
    // Mock the base service methods
    jest.spyOn(service, 'subscribe').mockImplementation(mockSubscribe)
    jest.spyOn(service, 'uploadFile').mockImplementation(mockUploadFile)
  })

  describe('generateVideo', () => {
    const mockResponse: ImageToVideoResponse = {
      video: {
        url: 'https://example.com/generated-video.mp4',
        width: 1024,
        height: 576,
        content_type: 'video/mp4',
      },
      seed: 67890,
      timings: {
        inference: 35.2,
        total: 42.8,
      },
      prompt: 'Animate this image with gentle motion',
    }

    it('should generate video from image URL with minimal request', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/source-image.jpg',
        prompt: 'Animate this image with gentle motion',
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/stable-video-diffusion', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: 'https://example.com/source-image.jpg',
          prompt: 'Animate this image with gentle motion',
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should generate video with all optional parameters', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/detailed-image.jpg',
        prompt: 'Create dynamic movement with flowing elements',
        negativePrompt: 'static, frozen, distorted',
        duration: 4,
        fps: 25,
        seed: 54321,
        guidanceScale: 6.5,
        numInferenceSteps: 30,
        motionBucketId: 127,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/stable-video-diffusion', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: 'https://example.com/detailed-image.jpg',
          prompt: 'Create dynamic movement with flowing elements',
          negative_prompt: 'static, frozen, distorted',
          duration: 4,
          fps: 25,
          seed: 54321,
          guidance_scale: 6.5,
          num_inference_steps: 30,
          motion_bucket_id: 127,
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle onQueueUpdate callback', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/callback-test.jpg',
        prompt: 'Test with callback functionality',
      }
      const mockCallback = jest.fn()

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/stable-video-diffusion', request, {
        onQueueUpdate: mockCallback,
      })

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        expect.any(Object),
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
    })

    it('should exclude undefined optional parameters', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/minimal-test.jpg',
        prompt: 'Simple animation test',
        negativePrompt: undefined,
        duration: undefined,
        fps: undefined,
        seed: undefined,
        guidanceScale: undefined,
        numInferenceSteps: undefined,
        motionBucketId: undefined,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/stable-video-diffusion', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: 'https://example.com/minimal-test.jpg',
          prompt: 'Simple animation test',
        },
        expect.any(Object)
      )
    })

    it('should handle subscription errors', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/error-test.jpg',
        prompt: 'Error test prompt',
      }

      const error = new Error('Image-to-video generation failed')
      mockSubscribe.mockRejectedValue(error)

      await expect(
        service.generateVideo('fal-ai/stable-video-diffusion', request)
      ).rejects.toThrow('Image-to-video generation failed')
    })

    it('should handle zero values for numeric parameters', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/zero-values.jpg',
        prompt: 'Zero values test',
        duration: 0,
        fps: 0,
        seed: 0,
        guidanceScale: 0,
        numInferenceSteps: 0,
        motionBucketId: 0,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/stable-video-diffusion', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: 'https://example.com/zero-values.jpg',
          prompt: 'Zero values test',
          duration: 0,
          fps: 0,
          seed: 0,
          guidance_scale: 0,
          num_inference_steps: 0,
          motion_bucket_id: 0,
        },
        expect.any(Object)
      )
    })
  })

  describe('uploadImageAndGenerateVideo', () => {
    const mockResponse: ImageToVideoResponse = {
      video: {
        url: 'https://example.com/uploaded-video.mp4',
        width: 1280,
        height: 720,
        content_type: 'video/mp4',
      },
      seed: 11111,
    }

    it('should upload image file and generate video', async () => {
      const mockFile = new File(['fake-image-content'], 'test-image.jpg', {
        type: 'image/jpeg',
      })
      const uploadedImageUrl = 'https://fal.storage/uploaded-image.jpg'
      
      const request = {
        prompt: 'Animate the uploaded image',
        duration: 3,
      }

      mockUploadFile.mockResolvedValue(uploadedImageUrl)
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImageAndGenerateVideo(
        'fal-ai/stable-video-diffusion',
        mockFile,
        request
      )

      expect(mockUploadFile).toHaveBeenCalledWith(mockFile)
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: uploadedImageUrl,
          prompt: 'Animate the uploaded image',
          duration: 3,
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should upload blob and generate video with all options', async () => {
      const mockBlob = new Blob(['fake-blob-content'], { type: 'image/png' })
      const uploadedImageUrl = 'https://fal.storage/uploaded-blob.png'
      
      const request = {
        prompt: 'Complex animation from blob',
        negativePrompt: 'static image',
        fps: 24,
        seed: 99999,
        guidanceScale: 7.0,
        numInferenceSteps: 25,
        motionBucketId: 180,
      }

      const mockCallback = jest.fn()

      mockUploadFile.mockResolvedValue(uploadedImageUrl)
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImageAndGenerateVideo(
        'fal-ai/stable-video-diffusion',
        mockBlob,
        request,
        { onQueueUpdate: mockCallback }
      )

      expect(mockUploadFile).toHaveBeenCalledWith(mockBlob)
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: uploadedImageUrl,
          prompt: 'Complex animation from blob',
          negative_prompt: 'static image',
          fps: 24,
          seed: 99999,
          guidance_scale: 7.0,
          num_inference_steps: 25,
          motion_bucket_id: 180,
        },
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle file upload errors', async () => {
      const mockFile = new File(['fake-content'], 'bad-file.jpg', {
        type: 'image/jpeg',
      })
      const request = {
        prompt: 'This should fail',
      }

      const uploadError = new Error('File upload failed')
      mockUploadFile.mockRejectedValue(uploadError)

      await expect(
        service.uploadImageAndGenerateVideo('fal-ai/stable-video-diffusion', mockFile, request)
      ).rejects.toThrow('File upload failed')

      expect(mockUploadFile).toHaveBeenCalledWith(mockFile)
      expect(mockSubscribe).not.toHaveBeenCalled()
    })

    it('should handle video generation errors after successful upload', async () => {
      const mockFile = new File(['fake-content'], 'test.jpg', {
        type: 'image/jpeg',
      })
      const uploadedImageUrl = 'https://fal.storage/uploaded.jpg'
      const request = {
        prompt: 'Generate after upload',
      }

      mockUploadFile.mockResolvedValue(uploadedImageUrl)
      mockSubscribe.mockRejectedValue(new Error('Video generation failed'))

      await expect(
        service.uploadImageAndGenerateVideo('fal-ai/stable-video-diffusion', mockFile, request)
      ).rejects.toThrow('Video generation failed')

      expect(mockUploadFile).toHaveBeenCalledWith(mockFile)
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: uploadedImageUrl,
          prompt: 'Generate after upload',
        },
        expect.any(Object)
      )
    })
  })

  describe('Input validation and edge cases', () => {
    it('should handle invalid image URL', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'not-a-valid-url',
        prompt: 'Test invalid URL',
      }

      // The service should still attempt the call - validation is handled by FAL API
      const mockResponse: ImageToVideoResponse = {
        video: {
          url: 'https://example.com/fallback.mp4',
          width: 512,
          height: 512,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/stable-video-diffusion', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: 'not-a-valid-url',
          prompt: 'Test invalid URL',
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle empty prompt', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/test.jpg',
        prompt: '',
      }

      const mockResponse: ImageToVideoResponse = {
        video: {
          url: 'https://example.com/empty-prompt.mp4',
          width: 512,
          height: 512,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/stable-video-diffusion', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: 'https://example.com/test.jpg',
          prompt: '',
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle very large motion bucket ID', async () => {
      const request: ImageToVideoRequest = {
        imageUrl: 'https://example.com/test.jpg',
        prompt: 'High motion test',
        motionBucketId: 255,
      }

      const mockResponse: ImageToVideoResponse = {
        video: {
          url: 'https://example.com/high-motion.mp4',
          width: 1024,
          height: 576,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/stable-video-diffusion', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: 'https://example.com/test.jpg',
          prompt: 'High motion test',
          motion_bucket_id: 255,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('Service configuration', () => {
    it('should use default configuration when none provided', () => {
      const defaultService = new ImageToVideoService()
      expect(defaultService).toBeInstanceOf(FALService)
      expect(defaultService).toBeInstanceOf(ImageToVideoService)
    })

    it('should accept custom configuration', () => {
      const customService = new ImageToVideoService({
        timeout: 90000,
        maxRetries: 2,
      })
      expect(customService).toBeInstanceOf(ImageToVideoService)
    })
  })

  describe('Complex scenarios', () => {
    it('should handle complete workflow with file upload and complex parameters', async () => {
      const mockFile = new File(['complex-image-data'], 'complex.png', {
        type: 'image/png',
      })
      const uploadedUrl = 'https://fal.storage/complex-image.png'
      
      const request = {
        prompt: 'Create a cinematic animation with dramatic lighting effects',
        negativePrompt: 'static, blurry, low quality, distorted',
        duration: 6,
        fps: 30,
        seed: 123456,
        guidanceScale: 8.5,
        numInferenceSteps: 35,
        motionBucketId: 200,
      }

      const mockCallback = jest.fn()
      const mockResponse: ImageToVideoResponse = {
        video: {
          url: 'https://example.com/cinematic-video.mp4',
          width: 1920,
          height: 1080,
          content_type: 'video/mp4',
        },
        seed: 123456,
        timings: {
          upload: 2.1,
          inference: 55.8,
          total: 62.3,
        },
        prompt: request.prompt,
      }

      mockUploadFile.mockResolvedValue(uploadedUrl)
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImageAndGenerateVideo(
        'fal-ai/stable-video-diffusion',
        mockFile,
        request,
        { onQueueUpdate: mockCallback }
      )

      expect(mockUploadFile).toHaveBeenCalledWith(mockFile)
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/stable-video-diffusion',
        {
          image_url: uploadedUrl,
          prompt: request.prompt,
          negative_prompt: request.negativePrompt,
          duration: request.duration,
          fps: request.fps,
          seed: request.seed,
          guidance_scale: request.guidanceScale,
          num_inference_steps: request.numInferenceSteps,
          motion_bucket_id: request.motionBucketId,
        },
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
      expect(result).toEqual(mockResponse)
      expect(result.seed).toBe(123456)
    })
  })
})