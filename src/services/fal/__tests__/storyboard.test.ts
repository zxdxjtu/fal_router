import {
  StoryboardService,
  StoryboardRequest,
  StoryboardResponse,
  StoryboardPanel,
} from '../storyboard'
import { FALService } from '../base'

describe('StoryboardService', () => {
  let service: StoryboardService
  let mockSubscribe: jest.Mock

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    
    // Setup service
    service = new StoryboardService({
      timeout: 120000,
      maxRetries: 3,
    })
    
    // Access mock functions
    mockSubscribe = jest.fn()
    
    // Mock the base service methods
    jest.spyOn(service, 'subscribe').mockImplementation(mockSubscribe)
  })

  describe('generateStoryboard', () => {
    const mockResponse: StoryboardResponse = {
      video: {
        url: 'https://example.com/storyboard-video.mp4',
        width: 1920,
        height: 1080,
        content_type: 'video/mp4',
      },
      panels: [
        {
          image_url: 'https://example.com/panel1.jpg',
          prompt: 'Opening scene with sunrise',
          duration: 3,
        },
        {
          image_url: 'https://example.com/panel2.jpg',
          prompt: 'Character walking through forest',
          duration: 4,
        },
      ],
      seed: 45678,
      timings: {
        inference: 95.4,
        total: 108.7,
      },
      total_duration: 7,
    }

    it('should generate storyboard with minimal request', async () => {
      const panels: StoryboardPanel[] = [
        { prompt: 'Opening scene with sunrise' },
        { prompt: 'Character walking through forest' },
      ]

      const request: StoryboardRequest = {
        panels,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: 'Opening scene with sunrise' },
            { prompt: 'Character walking through forest' },
          ],
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should generate storyboard with all optional parameters', async () => {
      const panels: StoryboardPanel[] = [
        {
          prompt: 'Epic battle scene',
          duration: 5,
          transitionType: 'cut',
        },
        {
          prompt: 'Quiet aftermath moment',
          duration: 3,
          transitionType: 'fade',
        },
        {
          prompt: 'Hero walks away',
          duration: 4,
          transitionType: 'dissolve',
        },
      ]

      const request: StoryboardRequest = {
        panels,
        globalPrompt: 'cinematic, high quality, dramatic lighting',
        negativePrompt: 'blurry, low quality, amateur',
        fps: 24,
        seed: 77777,
        guidanceScale: 8.0,
        numInferenceSteps: 45,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            {
              prompt: 'cinematic, high quality, dramatic lighting, Epic battle scene',
              duration: 5,
              transition_type: 'cut',
            },
            {
              prompt: 'cinematic, high quality, dramatic lighting, Quiet aftermath moment',
              duration: 3,
              transition_type: 'fade',
            },
            {
              prompt: 'cinematic, high quality, dramatic lighting, Hero walks away',
              duration: 4,
              transition_type: 'dissolve',
            },
          ],
          negative_prompt: 'blurry, low quality, amateur',
          fps: 24,
          seed: 77777,
          guidance_scale: 8.0,
          num_inference_steps: 45,
        },
        {
          logs: true,
          onQueueUpdate: undefined,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle panels without global prompt', async () => {
      const panels: StoryboardPanel[] = [
        {
          prompt: 'Standalone scene description',
          duration: 2,
          transitionType: 'slide',
        },
      ]

      const request: StoryboardRequest = {
        panels,
        fps: 30,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            {
              prompt: 'Standalone scene description',
              duration: 2,
              transition_type: 'slide',
            },
          ],
          fps: 30,
        },
        expect.any(Object)
      )
    })

    it('should handle onQueueUpdate callback', async () => {
      const request: StoryboardRequest = {
        panels: [{ prompt: 'Test panel' }],
      }
      const mockCallback = jest.fn()

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateStoryboard('fal-ai/storyboard-generator', request, {
        onQueueUpdate: mockCallback,
      })

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        expect.any(Object),
        {
          logs: true,
          onQueueUpdate: mockCallback,
        }
      )
    })

    it('should exclude undefined optional parameters', async () => {
      const panels: StoryboardPanel[] = [
        {
          prompt: 'Simple panel',
          duration: undefined,
          transitionType: undefined,
        },
      ]

      const request: StoryboardRequest = {
        panels,
        globalPrompt: undefined,
        negativePrompt: undefined,
        fps: undefined,
        seed: undefined,
        guidanceScale: undefined,
        numInferenceSteps: undefined,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: 'Simple panel' },
          ],
        },
        expect.any(Object)
      )
    })

    it('should handle subscription errors', async () => {
      const request: StoryboardRequest = {
        panels: [{ prompt: 'Error test' }],
      }

      const error = new Error('Storyboard generation failed')
      mockSubscribe.mockRejectedValue(error)

      await expect(
        service.generateStoryboard('fal-ai/storyboard-generator', request)
      ).rejects.toThrow('Storyboard generation failed')
    })
  })

  describe('generateStoryboardFromScript', () => {
    it('should parse simple script and generate storyboard', async () => {
      const script = `Scene 1: A hero stands on a mountain peak
Scene 2: The hero descends into a dark valley
Scene 3: A monster appears from the shadows`

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/script-storyboard.mp4',
          width: 1280,
          height: 720,
          content_type: 'video/mp4',
        },
        total_duration: 9,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboardFromScript(
        'fal-ai/storyboard-generator',
        script
      )

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: 'A hero stands on a mountain peak', duration: 3, transition_type: 'fade' },
            { prompt: 'The hero descends into a dark valley', duration: 3, transition_type: 'fade' },
            { prompt: 'A monster appears from the shadows', duration: 3, transition_type: 'fade' },
          ],
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should parse script with duration and transition markers', async () => {
      const script = `Scene: Opening shot of the city [5s] (cut)
A character walks down the street [2s] (fade)
Final scene with dramatic music [4s] (dissolve)`

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/complex-script.mp4',
          width: 1920,
          height: 1080,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboardFromScript(
        'fal-ai/storyboard-generator',
        script,
        {
          globalPrompt: 'noir film style',
          fps: 24,
        }
      )

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            {
              prompt: 'noir film style, Opening shot of the city',
              duration: 5,
              transition_type: 'cut',
            },
            {
              prompt: 'noir film style, A character walks down the street',
              duration: 2,
              transition_type: 'fade',
            },
            {
              prompt: 'noir film style, Final scene with dramatic music',
              duration: 4,
              transition_type: 'dissolve',
            },
          ],
          fps: 24,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle script with all options', async () => {
      const script = `Dramatic opening [3s] (cut)
Character development scene [6s] (fade)`

      const options = {
        globalPrompt: 'award-winning cinematography',
        negativePrompt: 'amateur, poor lighting',
        fps: 30,
        seed: 12345,
        guidanceScale: 7.5,
        numInferenceSteps: 50,
        onQueueUpdate: jest.fn(),
      }

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/full-options.mp4',
          width: 2560,
          height: 1440,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboardFromScript(
        'fal-ai/storyboard-generator',
        script,
        options
      )

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            {
              prompt: 'award-winning cinematography, Dramatic opening',
              duration: 3,
              transition_type: 'cut',
            },
            {
              prompt: 'award-winning cinematography, Character development scene',
              duration: 6,
              transition_type: 'fade',
            },
          ],
          negative_prompt: 'amateur, poor lighting',
          fps: 30,
          seed: 12345,
          guidance_scale: 7.5,
          num_inference_steps: 50,
        },
        {
          logs: true,
          onQueueUpdate: options.onQueueUpdate,
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle empty script', async () => {
      const script = ''

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/empty-script.mp4',
          width: 512,
          height: 512,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboardFromScript(
        'fal-ai/storyboard-generator',
        script
      )

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [],
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle script with empty lines and whitespace', async () => {
      const script = `
      
Scene: First scene
   
   
Scene: Second scene   

`

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/whitespace-script.mp4',
          width: 1024,
          height: 576,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboardFromScript(
        'fal-ai/storyboard-generator',
        script
      )

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: 'First scene', duration: 3, transition_type: 'fade' },
            { prompt: 'Second scene', duration: 3, transition_type: 'fade' },
          ],
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('Script parsing edge cases', () => {
    it('should handle script with invalid duration markers', async () => {
      const script = `Scene with invalid duration [abc] (fade)
Scene with no closing bracket [5s
Normal scene [3s] (cut)`

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/invalid-markers.mp4',
          width: 1024,
          height: 1024,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboardFromScript(
        'fal-ai/storyboard-generator',
        script
      )

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: 'Scene with invalid duration [abc]', duration: 3, transition_type: 'fade' },
            { prompt: 'Scene with no closing bracket [5s', duration: 3, transition_type: 'fade' },
            { prompt: 'Normal scene', duration: 3, transition_type: 'cut' },
          ],
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle script with invalid transition types', async () => {
      const script = `Scene with invalid transition (invalid)
Scene with no closing paren (fade
Normal scene (slide)`

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/invalid-transitions.mp4',
          width: 1280,
          height: 720,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateStoryboardFromScript('fal-ai/storyboard-generator', script)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: 'Scene with invalid transition (invalid)', duration: 3, transition_type: 'fade' },
            { prompt: 'Scene with no closing paren (fade', duration: 3, transition_type: 'fade' },
            { prompt: 'Normal scene', duration: 3, transition_type: 'slide' },
          ],
        },
        expect.any(Object)
      )
    })

    it('should handle complex scene descriptions with multiple markers', async () => {
      const script = `Scene 1: A hero [5s] fights a dragon (cut) in the mountains
Complex scene: The battle continues [10s] with epic music (dissolve)
Final: Victory celebration [3s] (fade)`

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/complex-scenes.mp4',
          width: 1920,
          height: 1080,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      await service.generateStoryboardFromScript('fal-ai/storyboard-generator', script)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: 'A hero fights a dragon in the mountains', duration: 5, transition_type: 'cut' },
            { prompt: 'The battle continues with epic music', duration: 10, transition_type: 'dissolve' },
            { prompt: 'Victory celebration', duration: 3, transition_type: 'fade' },
          ],
        },
        expect.any(Object)
      )
    })
  })

  describe('Transition types', () => {
    const transitionTypes = ['fade', 'dissolve', 'cut', 'slide'] as const

    it.each(transitionTypes)('should handle transition type: %s', async (transitionType) => {
      const panels: StoryboardPanel[] = [
        {
          prompt: `Scene with ${transitionType} transition`,
          transitionType,
        },
      ]

      const request: StoryboardRequest = {
        panels,
      }

      const mockResponse: StoryboardResponse = {
        video: {
          url: `https://example.com/${transitionType}-transition.mp4`,
          width: 1024,
          height: 576,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            {
              prompt: `Scene with ${transitionType} transition`,
              transition_type: transitionType,
            },
          ],
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('Input validation and edge cases', () => {
    it('should handle empty panels array', async () => {
      const request: StoryboardRequest = {
        panels: [],
      }

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/empty-panels.mp4',
          width: 512,
          height: 512,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [],
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle very long panel prompts', async () => {
      const longPrompt = 'A very detailed and elaborate scene description that goes on for a long time. '.repeat(10)
      
      const request: StoryboardRequest = {
        panels: [{ prompt: longPrompt }],
        globalPrompt: 'cinematic style',
      }

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/long-prompt.mp4',
          width: 1920,
          height: 1080,
          content_type: 'video/mp4',
        },
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            { prompt: `cinematic style, ${longPrompt}` },
          ],
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle many panels', async () => {
      const panels: StoryboardPanel[] = Array.from({ length: 20 }, (_, i) => ({
        prompt: `Scene ${i + 1}: Dynamic action sequence`,
        duration: 2,
        transitionType: i % 2 === 0 ? 'fade' : 'cut',
      }))

      const request: StoryboardRequest = {
        panels,
        fps: 60,
      }

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/many-panels.mp4',
          width: 2560,
          height: 1440,
          content_type: 'video/mp4',
        },
        total_duration: 40,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboard('fal-ai/storyboard-generator', request)

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: panels.map((panel, i) => ({
            prompt: panel.prompt,
            duration: 2,
            transition_type: i % 2 === 0 ? 'fade' : 'cut',
          })),
          fps: 60,
        },
        expect.any(Object)
      )
      expect(result).toEqual(mockResponse)
      expect(result.total_duration).toBe(40)
    })
  })

  describe('Service configuration', () => {
    it('should use default configuration when none provided', () => {
      const defaultService = new StoryboardService()
      expect(defaultService).toBeInstanceOf(FALService)
      expect(defaultService).toBeInstanceOf(StoryboardService)
    })

    it('should accept custom configuration for long storyboard generation', () => {
      const customService = new StoryboardService({
        timeout: 300000, // 5 minutes for complex storyboards
        maxRetries: 2,
      })
      expect(customService).toBeInstanceOf(StoryboardService)
    })
  })

  describe('Complex scenarios', () => {
    it('should handle complete storyboard workflow with complex script', async () => {
      const complexScript = `
Opening: Sunrise over the kingdom [8s] (fade)
Scene 2: Hero prepares for journey [5s] (dissolve)  
Action: Epic battle with the dark lord [15s] (cut)
Resolution: Peace is restored [6s] (fade)
Ending: Hero returns home [4s] (dissolve)
`

      const options = {
        globalPrompt: 'fantasy epic, cinematic masterpiece, high production value',
        negativePrompt: 'low quality, blurry, amateur',
        fps: 24,
        seed: 555555,
        guidanceScale: 9.0,
        numInferenceSteps: 60,
        onQueueUpdate: jest.fn(),
      }

      const mockResponse: StoryboardResponse = {
        video: {
          url: 'https://example.com/epic-storyboard.mp4',
          width: 3840,
          height: 2160,
          content_type: 'video/mp4',
        },
        panels: [
          { image_url: 'https://example.com/sunrise.jpg', prompt: 'fantasy epic, cinematic masterpiece, high production value, Sunrise over the kingdom', duration: 8 },
          { image_url: 'https://example.com/preparation.jpg', prompt: 'fantasy epic, cinematic masterpiece, high production value, Hero prepares for journey', duration: 5 },
          { image_url: 'https://example.com/battle.jpg', prompt: 'fantasy epic, cinematic masterpiece, high production value, Epic battle with the dark lord', duration: 15 },
          { image_url: 'https://example.com/peace.jpg', prompt: 'fantasy epic, cinematic masterpiece, high production value, Peace is restored', duration: 6 },
          { image_url: 'https://example.com/home.jpg', prompt: 'fantasy epic, cinematic masterpiece, high production value, Hero returns home', duration: 4 },
        ],
        seed: 555555,
        timings: {
          script_parsing: 1.2,
          inference: 180.5,
          total: 198.3,
        },
        total_duration: 38,
      }

      mockSubscribe.mockResolvedValue({ data: mockResponse })

      const result = await service.generateStoryboardFromScript(
        'fal-ai/storyboard-generator',
        complexScript,
        options
      )

      expect(mockSubscribe).toHaveBeenCalledWith(
        'fal-ai/storyboard-generator',
        {
          panels: [
            {
              prompt: 'fantasy epic, cinematic masterpiece, high production value, Sunrise over the kingdom',
              duration: 8,
              transition_type: 'fade',
            },
            {
              prompt: 'fantasy epic, cinematic masterpiece, high production value, Hero prepares for journey',
              duration: 5,
              transition_type: 'dissolve',
            },
            {
              prompt: 'fantasy epic, cinematic masterpiece, high production value, Epic battle with the dark lord',
              duration: 15,
              transition_type: 'cut',
            },
            {
              prompt: 'fantasy epic, cinematic masterpiece, high production value, Peace is restored',
              duration: 6,
              transition_type: 'fade',
            },
            {
              prompt: 'fantasy epic, cinematic masterpiece, high production value, Hero returns home',
              duration: 4,
              transition_type: 'dissolve',
            },
          ],
          negative_prompt: 'low quality, blurry, amateur',
          fps: 24,
          seed: 555555,
          guidance_scale: 9.0,
          num_inference_steps: 60,
        },
        {
          logs: true,
          onQueueUpdate: options.onQueueUpdate,
        }
      )

      expect(result).toEqual(mockResponse)
      expect(result.total_duration).toBe(38)
      expect(result.panels).toHaveLength(5)
      expect(options.onQueueUpdate).toHaveBeenCalledTimes(0) // Not called in test, but passed correctly
    })
  })
})