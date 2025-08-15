import { StoryboardRequest, StoryboardPanel } from '@/services/fal/storyboard'
import { FALService } from '@/services/fal/base-direct'
import * as fs from 'fs/promises'
import * as path from 'path'
import setupRealAPITests from './test-setup'

// Extended StoryboardService for direct API access
class DirectStoryboardService extends FALService {
  async generateStoryboard(
    model: string,
    request: StoryboardRequest
  ) {
    const input = {
      panels: request.panels.map(panel => ({
        prompt: request.globalPrompt ? `${request.globalPrompt}, ${panel.prompt}` : panel.prompt,
        ...(panel.duration !== undefined && { duration: panel.duration }),
        ...(panel.transitionType && { transition_type: panel.transitionType }),
      })),
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.fps !== undefined && { fps: request.fps }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale !== undefined && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps !== undefined && { num_inference_steps: request.numInferenceSteps }),
    }

    const result = await this.subscribe(model, input, {
      logs: true,
    })

    return result.data
  }

  async generateStoryboardFromScript(
    model: string,
    script: string,
    options?: {
      globalPrompt?: string
      negativePrompt?: string
      fps?: number
      seed?: number
      guidanceScale?: number
      numInferenceSteps?: number
    }
  ) {
    const scenes = this.parseScript(script)

    const panels: StoryboardPanel[] = scenes.map(scene => ({
      prompt: scene.description,
      duration: scene.duration || 3,
      transitionType: scene.transition || 'fade',
    }))

    return this.generateStoryboard(
      model,
      {
        panels,
        globalPrompt: options?.globalPrompt,
        negativePrompt: options?.negativePrompt,
        fps: options?.fps,
        seed: options?.seed,
        guidanceScale: options?.guidanceScale,
        numInferenceSteps: options?.numInferenceSteps,
      }
    )
  }

  private parseScript(script: string): Array<{
    description: string
    duration?: number
    transition?: 'fade' | 'dissolve' | 'cut' | 'slide'
  }> {
    const lines = script.split('\n').filter(line => line.trim())

    return lines.map(line => {
      const trimmedLine = line.trim()

      const durationMatch = trimmedLine.match(/\[(\d+)s\]/)
      const duration = durationMatch ? parseInt(durationMatch[1]) : undefined

      const transitionMatch = trimmedLine.match(/\((fade|dissolve|cut|slide)\)/)
      const transition = transitionMatch
        ? (transitionMatch[1] as 'fade' | 'dissolve' | 'cut' | 'slide')
        : undefined

      const description = trimmedLine
        .replace(/\[\d+s\]/g, '')
        .replace(/\((fade|dissolve|cut|slide)\)/g, '')
        .replace(/^(Scene\s*\d*:\s*|Opening:\s*|Action:\s*|Resolution:\s*|Ending:\s*|Complex scene:\s*|Final:\s*)/i, '')
        .replace(/\s+/g, ' ')
        .trim()

      return {
        description,
        duration,
        transition,
      }
    })
  }
}

// Real FAL API integration test
describe('StoryboardService Real API Integration', () => {
  beforeAll(() => {
    setupRealAPITests()
  })
  
  const service = new DirectStoryboardService()
  const testAssetsDir = path.join(process.cwd(), 'src', 'test_assets')

  beforeAll(async () => {
    // Ensure test assets directory exists
    await fs.mkdir(testAssetsDir, { recursive: true })
  })

  it('should generate storyboard from creative script: robot chef adventure', async () => {
    const creativeScript = `Opening: A cheerful robot chef with a tall white hat stands in a futuristic kitchen [3s] (fade)
Action: The robot skillfully tosses colorful vegetables in a glowing pan with sparks flying [4s] (dissolve)
Complex scene: Steam rises dramatically as the robot adds secret spices from floating containers [3s] (cut)
Final: The robot proudly presents a magnificent holographic dish to amazed customers [5s] (slide)`

    const result = await service.generateStoryboardFromScript(
      'fal-ai/runway-gen3/turbo/text-to-video',
      creativeScript,
      {
        globalPrompt: 'Pixar-style 3D animation, vibrant colors, cinematic lighting, highly detailed',
        negativePrompt: 'dark, blurry, low quality, static, boring',
        fps: 30,
        seed: 24680,
        guidanceScale: 9.0,
        numInferenceSteps: 40
      }
    )

    console.log('🤖 Generating robot chef storyboard from script...')
    
    expect(result).toBeDefined()
    expect(result.video).toBeDefined()
    expect(result.video.url).toBeDefined()
    expect(result.video.url).toMatch(/^https?:\/\//)

    // Download and save the generated storyboard video
    const videoUrl = result.video.url
    const response = await fetch(videoUrl)
    const buffer = await response.arrayBuffer()
    const filename = `robot-chef-storyboard-${Date.now()}.mp4`
    const filepath = path.join(testAssetsDir, filename)
    
    await fs.writeFile(filepath, Buffer.from(buffer))
    console.log(`🎥 Robot chef storyboard saved to: ${filepath}`)
    console.log(`📹 Video URL: ${videoUrl}`)
    console.log(`📊 Video dimensions: ${result.video.width}x${result.video.height}`)
    console.log(`🎬 Content type: ${result.video.content_type}`)
    
    if (result.panels) {
      console.log(`📝 Generated panels: ${result.panels.length}`)
      result.panels.forEach((panel, index) => {
        console.log(`Panel ${index + 1}: ${panel.prompt} (${panel.duration}s)`)
      })
    }
    
    if (result.total_duration) {
      console.log(`⏱️ Total duration: ${result.total_duration}s`)
    }
    
    // Verify file was created
    const stats = await fs.stat(filepath)
    expect(stats.size).toBeGreaterThan(0)
  }, 240000) // 240 second timeout for storyboard generation

  it('should generate direct storyboard with panels: space adventure', async () => {
    const request: StoryboardRequest = {
      panels: [
        {
          prompt: 'Astronaut floating peacefully in space station looking at Earth through window',
          duration: 3,
          transitionType: 'fade'
        },
        {
          prompt: 'Sudden alarm sounds as meteor shower approaches the station with dramatic lighting',
          duration: 4,
          transitionType: 'cut'
        },
        {
          prompt: 'Astronaut quickly activates emergency shields with heroic determination',
          duration: 3,
          transitionType: 'dissolve'
        },
        {
          prompt: 'Station safely protected, meteors streak past in spectacular light show',
          duration: 5,
          transitionType: 'slide'
        }
      ],
      globalPrompt: 'Epic space opera cinematography, dramatic lighting, realistic sci-fi',
      negativePrompt: 'cartoon, low quality, blurry, amateur',
      fps: 24,
      seed: 97531,
      guidanceScale: 8.0,
      numInferenceSteps: 30
    }

    console.log('🚀 Generating space adventure storyboard with custom panels...')
    
    const result = await service.generateStoryboard('fal-ai/runway-gen3/turbo/text-to-video', request)
    
    expect(result).toBeDefined()
    expect(result.video).toBeDefined()
    expect(result.video.url).toBeDefined()

    // Download and save the generated storyboard video
    const videoUrl = result.video.url
    const response = await fetch(videoUrl)
    const buffer = await response.arrayBuffer()
    const filename = `space-adventure-storyboard-${Date.now()}.mp4`
    const filepath = path.join(testAssetsDir, filename)
    
    await fs.writeFile(filepath, Buffer.from(buffer))
    console.log(`🎥 Space adventure storyboard saved to: ${filepath}`)
    console.log(`📹 Video URL: ${videoUrl}`)
    console.log(`🚀 Panels processed: ${request.panels.length}`)
    
    // Verify file was created
    const stats = await fs.stat(filepath)
    expect(stats.size).toBeGreaterThan(0)
  }, 240000) // 240 second timeout for storyboard generation
})