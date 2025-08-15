import {
  MultiImageVideoService,
  MultiImageVideoRequest,
  MultiImageVideoResponse,
} from '../multi-image-video'
import { FALService } from '../base'

describe('MultiImageVideoService', () => {
  let service: MultiImageVideoService
  let mockSubscribe: jest.Mock
  let mockUploadFile: jest.Mock

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Setup service
    service = new MultiImageVideoService({
      timeout: 90000,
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
    const mockResponse: MultiImageVideoResponse = {
      video: {
        url: 'https://example.com/multi-image-video.mp4',
        width: 1920,
        height: 1080,
        content_type: 'video/mp4',
      },
      seed: 13579,
      timings: {
        inference: 75.2,
        total: 89.6,
      },
      prompt: 'Create a smooth transition between multiple images',
    }

    it('should generate video from multiple image URLs with minimal request', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: [
          'https://example.com/image1.jpg',
          'https://example.com/image2.jpg',
          'https://example.com/image3.jpg',
        ],
        prompt: 'Create a smooth transition between multiple images',
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/video-transitions', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: [
            'https://example.com/image1.jpg',
            'https://example.com/image2.jpg',
            'https://example.com/image3.jpg',
          ],
          prompt: 'Create a smooth transition between multiple images',
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should generate video with all optional parameters', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: [
          'https://example.com/scene1.jpg',
          'https://example.com/scene2.jpg',
          'https://example.com/scene3.jpg',
          'https://example.com/scene4.jpg',
        ],
        prompt: 'Create cinematic transitions with dynamic effects',
        negativePrompt: 'choppy, abrupt, jarring transitions',
        duration: 8,
        fps: 30,
        seed: 24680,
        guidanceScale: 7.5,
        numInferenceSteps: 40,
        transitionDuration: 1.5,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/video-transitions', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: request.imageUrls,
          prompt: 'Create cinematic transitions with dynamic effects',
          negative_prompt: 'choppy, abrupt, jarring transitions',
          duration: 8,
          fps: 30,
          seed: 24680,
          guidance_scale: 7.5,
          num_inference_steps: 40,
          transition_duration: 1.5,
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle onQueueUpdate callback', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: ['https://example.com/img1.jpg', 'https://example.com/img2.jpg'],
        prompt: 'Test with callback',
      }
      const mockCallback = jest.fn()

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/video-transitions', request, {
        onQueueUpdate: mockCallback,
      })

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        expect.any(Object),
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
    })

    it('should exclude undefined optional parameters', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: ['https://example.com/single.jpg'],
        prompt: 'Simple single image to video',
        negativePrompt: undefined,
        duration: undefined,
        fps: undefined,
        seed: undefined,
        guidanceScale: undefined,
        numInferenceSteps: undefined,
        transitionDuration: undefined,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/video-transitions', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: ['https://example.com/single.jpg'],
          prompt: 'Simple single image to video',
        },
        expect.any(Object)
      )
    })

    it('should handle subscription errors', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: ['https://example.com/error.jpg'],
        prompt: 'Error test',
      }

      const error = new Error('Multi-image video generation failed')
      mockSubscribe.mockRejectedValue(error)

      await expect(
        service.generateVideo('fal-ai/video-transitions', request)
      ).rejects.toThrow('Multi-image video generation failed')
    })

    it('should handle zero values for numeric parameters', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: ['https://example.com/zero-test.jpg'],
        prompt: 'Zero values test',
        duration: 0,
        fps: 0,
        seed: 0,
        guidanceScale: 0,
        numInferenceSteps: 0,
        transitionDuration: 0,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateVideo('fal-ai/video-transitions', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: ['https://example.com/zero-test.jpg'],
          prompt: 'Zero values test',
          duration: 0,
          fps: 0,
          seed: 0,
          guidance_scale: 0,
          num_inference_steps: 0,
          transition_duration: 0,
        },
        expect.any(Object)
      )
    })
  })

  describe('uploadImagesAndGenerateVideo', () => {
    const mockResponse: MultiImageVideoResponse = {
      video: {
        url: 'https://example.com/uploaded-multi-video.mp4',
        width: 1280,
        height: 720,
        content_type: 'video/mp4',
      },
      seed: 97531,
    }

    it('should upload multiple files concurrently and generate video', async () => {
      const mockFiles = [
        new File(['image1-content'], 'image1.jpg', { type: 'image/jpeg' }),
        new File(['image2-content'], 'image2.jpg', { type: 'image/jpeg' }),
        new File(['image3-content'], 'image3.jpg', { type: 'image/jpeg' }),
      ]
      const uploadedUrls = [
        'https://fal.storage/image1.jpg',
        'https://fal.storage/image2.jpg',
        'https://fal.storage/image3.jpg',
      ]
      
      const request = {
        prompt: 'Animate uploaded images with smooth transitions',
        duration: 6,
        transitionDuration: 1.0,
      }

      mockUploadFile
        .mockResolvedValueOnce(uploadedUrls[0])
        .mockResolvedValueOnce(uploadedUrls[1])
        .mockResolvedValueOnce(uploadedUrls[2])
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImagesAndGenerateVideo(
        'fal-ai/video-transitions',
        mockFiles,
        request
      )

      expect(mockUploadFile).toHaveBeenCalledTimes(3)
      expect(mockUploadFile).toHaveBeenNthCalledWith(1, mockFiles[0])
      expect(mockUploadFile).toHaveBeenNthCalledWith(2, mockFiles[1])
      expect(mockUploadFile).toHaveBeenNthCalledWith(3, mockFiles[2])
      
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: uploadedUrls,
          prompt: 'Animate uploaded images with smooth transitions',
          duration: 6,
          transition_duration: 1.0,
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle blobs and files with callback', async () => {
      const mockFiles = [
        new Blob(['blob1-content'], { type: 'image/png' }),
        new File(['file2-content'], 'file2.png', { type: 'image/png' }),
      ]
      const uploadedUrls = [
        'https://fal.storage/blob1.png',
        'https://fal.storage/file2.png',
      ]
      
      const request = {
        prompt: 'Mixed blob and file animation',
        fps: 24,
        guidanceScale: 6.0,
      }
      const mockCallback = jest.fn()

      mockUploadFile
        .mockResolvedValueOnce(uploadedUrls[0])
        .mockResolvedValueOnce(uploadedUrls[1])
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImagesAndGenerateVideo(
        'fal-ai/video-transitions',
        mockFiles,
        request,
        { onQueueUpdate: mockCallback }
      )

      expect(mockUploadFile).toHaveBeenCalledTimes(2)
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: uploadedUrls,
          prompt: 'Mixed blob and file animation',
          fps: 24,
          guidance_scale: 6.0,
        },
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle upload errors', async () => {
      const mockFiles = [
        new File(['good-content'], 'good.jpg', { type: 'image/jpeg' }),
        new File(['bad-content'], 'bad.jpg', { type: 'image/jpeg' }),
      ]
      const request = {
        prompt: 'This should fail',
      }

      mockUploadFile
        .mockResolvedValueOnce('https://fal.storage/good.jpg')
        .mockRejectedValueOnce(new Error('Upload failed for second image'))

      await expect(
        service.uploadImagesAndGenerateVideo('fal-ai/video-transitions', mockFiles, request)
      ).rejects.toThrow('Upload failed for second image')

      expect(mockUploadFile).toHaveBeenCalledTimes(2)
      expect(mockSubscribe).not.toHaveBeenCalled()
    })
  })

  describe('uploadImagesSequentiallyAndGenerateVideo', () => {
    const mockResponse: MultiImageVideoResponse = {
      video: {
        url: 'https://example.com/sequential-video.mp4',
        width: 1024,
        height: 1024,
        content_type: 'video/mp4',
      },
      seed: 86420,
    }

    it('should upload images sequentially with progress tracking', async () => {
      const mockFiles = [
        new File(['seq1-content'], 'seq1.jpg', { type: 'image/jpeg' }),
        new File(['seq2-content'], 'seq2.jpg', { type: 'image/jpeg' }),
        new File(['seq3-content'], 'seq3.jpg', { type: 'image/jpeg' }),
      ]
      const uploadedUrls = [
        'https://fal.storage/seq1.jpg',
        'https://fal.storage/seq2.jpg',
        'https://fal.storage/seq3.jpg',
      ]
      
      const request = {
        prompt: 'Sequential upload animation',
        duration: 5,
      }
      const mockCallback = jest.fn()
      const mockProgressCallback = jest.fn()

      mockUploadFile
        .mockResolvedValueOnce(uploadedUrls[0])
        .mockResolvedValueOnce(uploadedUrls[1])
        .mockResolvedValueOnce(uploadedUrls[2])
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImagesSequentiallyAndGenerateVideo(
        'fal-ai/video-transitions',
        mockFiles,
        request,
        {
          onQueueUpdate: mockCallback,
          onImageUpload: mockProgressCallback,
        }
      )

      expect(mockUploadFile).toHaveBeenCalledTimes(3)
      expect(mockProgressCallback).toHaveBeenCalledTimes(3)
      expect(mockProgressCallback).toHaveBeenNthCalledWith(1, 1, 3, uploadedUrls[0])
      expect(mockProgressCallback).toHaveBeenNthCalledWith(2, 2, 3, uploadedUrls[1])
      expect(mockProgressCallback).toHaveBeenNthCalledWith(3, 3, 3, uploadedUrls[2])
      
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: uploadedUrls,
          prompt: 'Sequential upload animation',
          duration: 5,
        },
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle sequential upload without progress callback', async () => {
      const mockFiles = [
        new File(['single-content'], 'single.jpg', { type: 'image/jpeg' }),
      ]
      const uploadedUrl = 'https://fal.storage/single.jpg'
      
      const request = {
        prompt: 'Single image sequential',
      }

      mockUploadFile.mockResolvedValueOnce(uploadedUrl)
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImagesSequentiallyAndGenerateVideo(
        'fal-ai/video-transitions',
        mockFiles,
        request
      )

      expect(mockUploadFile).toHaveBeenCalledTimes(1)
      expect(mockUploadFile).toHaveBeenCalledWith(mockFiles[0])
      
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: [uploadedUrl],
          prompt: 'Single image sequential',
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle sequential upload errors', async () => {
      const mockFiles = [
        new File(['first-ok'], 'first.jpg', { type: 'image/jpeg' }),
        new File(['second-fail'], 'second.jpg', { type: 'image/jpeg' }),
        new File(['third-never-reached'], 'third.jpg', { type: 'image/jpeg' }),
      ]
      
      const request = {
        prompt: 'This should fail at second upload',
      }
      const mockProgressCallback = jest.fn()

      mockUploadFile
        .mockResolvedValueOnce('https://fal.storage/first.jpg')
        .mockRejectedValueOnce(new Error('Sequential upload failed'))

      await expect(
        service.uploadImagesSequentiallyAndGenerateVideo(
          'fal-ai/video-transitions',
          mockFiles,
          request,
          { onImageUpload: mockProgressCallback }
        )
      ).rejects.toThrow('Sequential upload failed')

      expect(mockUploadFile).toHaveBeenCalledTimes(2)
      expect(mockProgressCallback).toHaveBeenCalledTimes(1)
      expect(mockProgressCallback).toHaveBeenCalledWith(1, 3, 'https://fal.storage/first.jpg')
      expect(mockSubscribe).not.toHaveBeenCalled()
    })
  })

  describe('Input validation and edge cases', () => {
    it('should handle empty image URLs array', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: [],
        prompt: 'Empty array test',
      }

      const mockResponse: MultiImageVideoResponse = {
        video: {
          url: 'https://example.com/empty-fallback.mp4',
          width: 512,
          height: 512,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/video-transitions', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: [],
          prompt: 'Empty array test',
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle single image URL', async () => {
      const request: MultiImageVideoRequest = {
        imageUrls: ['https://example.com/single-image.jpg'],
        prompt: 'Single image animation',
      }

      const mockResponse: MultiImageVideoResponse = {
        video: {
          url: 'https://example.com/single-image-video.mp4',
          width: 1024,
          height: 1024,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/video-transitions', request)

      expect(result).toEqual(mockResponse)
    })

    it('should handle many image URLs', async () => {
      const imageUrls = Array.from({ length: 10 }, (_, i) => `https://example.com/image${i + 1}.jpg`)
      const request: MultiImageVideoRequest = {
        imageUrls,
        prompt: 'Many images slideshow',
        duration: 15,
        transitionDuration: 0.5,
      }

      const mockResponse: MultiImageVideoResponse = {
        video: {
          url: 'https://example.com/many-images-video.mp4',
          width: 1920,
          height: 1080,
          content_type: 'video/mp4',
        },
      }
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateVideo('fal-ai/video-transitions', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: imageUrls,
          prompt: 'Many images slideshow',
          duration: 15,
          transition_duration: 0.5,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle empty files array for upload', async () => {
      const request = {
        prompt: 'Empty files array',
      }

      // Should upload 0 files and still call generateVideo
      mockSubscribe.mockResolvedValue({ data: { video: { url: 'test.mp4', width: 512, height: 512, content_type: 'video/mp4' } } })

      const result = await service.uploadImagesAndGenerateVideo(
        'fal-ai/video-transitions',
        [],
        request
      )

      expect(mockUploadFile).not.toHaveBeenCalled()
      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: [],
          prompt: 'Empty files array',
        },
        expect.any(Object)
      )
    })
  })

  describe('Service configuration', () => {
    it('should use default configuration when none provided', () => {
      const defaultService = new MultiImageVideoService()
      expect(defaultService).toBeInstanceOf(FALService)
      expect(defaultService).toBeInstanceOf(MultiImageVideoService)
    })

    it('should accept custom configuration for large uploads', () => {
      const customService = new MultiImageVideoService({
        timeout: 180000, // 3 minutes for multiple image uploads
        maxRetries: 2,
      })
      expect(customService).toBeInstanceOf(MultiImageVideoService)
    })
  })

  describe('Complex scenarios', () => {
    it('should handle complete workflow with many images and complex parameters', async () => {
      const mockFiles = Array.from({ length: 5 }, (_, i) => 
        new File([`image${i + 1}-content`], `image${i + 1}.jpg`, { type: 'image/jpeg' })
      )
      const uploadedUrls = Array.from({ length: 5 }, (_, i) => 
        `https://fal.storage/image${i + 1}.jpg`
      )
      
      const request = {
        prompt: 'Create an epic cinematic sequence with dramatic transitions',
        negativePrompt: 'choppy, blurry, low quality, artifacts',
        duration: 12,
        fps: 60,
        seed: 999999,
        guidanceScale: 9.0,
        numInferenceSteps: 50,
        transitionDuration: 2.0,
      }

      const mockQueueCallback = jest.fn()
      const mockProgressCallback = jest.fn()
      
      const mockResponse: MultiImageVideoResponse = {
        video: {
          url: 'https://example.com/epic-sequence.mp4',
          width: 3840,
          height: 2160,
          content_type: 'video/mp4',
        },
        seed: 999999,
        timings: {
          upload: 15.3,
          inference: 120.8,
          total: 142.1,
        },
        prompt: request.prompt,
      }

      // Setup mocks for sequential upload
      uploadedUrls.forEach((url, index) => {
        mockUploadFile.mockResolvedValueOnce(url)
      })
      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.uploadImagesSequentiallyAndGenerateVideo(
        'fal-ai/video-transitions',
        mockFiles,
        request,
        {
          onQueueUpdate: mockQueueCallback,
          onImageUpload: mockProgressCallback,
        }
      )

      expect(mockUploadFile).toHaveBeenCalledTimes(5)
      expect(mockProgressCallback).toHaveBeenCalledTimes(5)
      
      // Check that all progress callbacks were called correctly
      for (let i = 0; i < 5; i++) {
        expect(mockProgressCallback).toHaveBeenNthCalledWith(
          i + 1,
          i + 1,
          5,
          uploadedUrls[i]
        )
      }

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/video-transitions',
        {
          image_urls: uploadedUrls,
          prompt: request.prompt,
          negative_prompt: request.negativePrompt,
          duration: request.duration,
          fps: request.fps,
          seed: request.seed,
          guidance_scale: request.guidanceScale,
          num_inference_steps: request.numInferenceSteps,
          transition_duration: request.transitionDuration,
        },
        {
          logs: true,
          onQueueUpdate: mockQueueCallback,
        }
      )
      
      expect(result).toEqual(mockResponse)
      expect(result.seed).toBe(999999)
      expect(result.video.width).toBe(3840)
      expect(result.video.height).toBe(2160)
    })
  })
})