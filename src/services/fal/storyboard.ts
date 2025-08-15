import { FALService } from './base'
import { FALResponse } from '@/types'

export interface StoryboardPanel {
  prompt: string
  duration?: number
  transitionType?: 'fade' | 'dissolve' | 'cut' | 'slide'
}

export interface StoryboardRequest {
  panels: StoryboardPanel[]
  globalPrompt?: string // Overall style/theme for the storyboard
  negativePrompt?: string
  fps?: number
  seed?: number
  guidanceScale?: number
  numInferenceSteps?: number
}

export interface StoryboardResponse extends FALResponse {
  video: {
    url: string
    width: number
    height: number
    content_type: string
  }
  panels?: Array<{
    image_url: string
    prompt: string
    duration: number
  }>
  seed?: number
  timings?: Record<string, number>
  total_duration?: number
}

export class StoryboardService extends FALService {
  async generateStoryboard(
    model: string,
    request: StoryboardRequest,
    options?: {
      onQueueUpdate?: (update: any) => void
    }
  ): Promise<StoryboardResponse> {
    const input = {
      panels: request.panels.map(panel => ({
        prompt: request.globalPrompt ? `${request.globalPrompt}, ${panel.prompt}` : panel.prompt,
        ...(panel.duration && { duration: panel.duration }),
        ...(panel.transitionType && { transition_type: panel.transitionType }),
      })),
      ...(request.negativePrompt && { negative_prompt: request.negativePrompt }),
      ...(request.fps !== undefined && { fps: request.fps }),
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.guidanceScale !== undefined && { guidance_scale: request.guidanceScale }),
      ...(request.numInferenceSteps !== undefined && { num_inference_steps: request.numInferenceSteps }),
    }

    const result = await this.subscribe<StoryboardResponse>(model, input, {
      logs: true,
      onQueueUpdate: options?.onQueueUpdate,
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
      onQueueUpdate?: (update: any) => void
    }
  ): Promise<StoryboardResponse> {
    // Simple script parsing - in a real implementation, you might want to use AI to parse the script
    const scenes = this.parseScript(script)

    const panels: StoryboardPanel[] = scenes.map(scene => ({
      prompt: scene.description,
      duration: scene.duration || 3, // Default 3 seconds per scene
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
      },
      {
        onQueueUpdate: options?.onQueueUpdate,
      }
    )
  }

  private parseScript(script: string): Array<{
    description: string
    duration?: number
    transition?: 'fade' | 'dissolve' | 'cut' | 'slide'
  }> {
    // Basic script parsing - split by lines and extract scene descriptions
    const lines = script.split('\n').filter(line => line.trim())

    return lines.map(line => {
      const trimmedLine = line.trim()

      // Extract duration if specified in format "Scene: description [3s]"
      const durationMatch = trimmedLine.match(/\[(\d+)s\]/)
      const duration = durationMatch ? parseInt(durationMatch[1]) : undefined

      // Extract transition if specified in format "Scene: description (fade)"
      const transitionMatch = trimmedLine.match(/\((fade|dissolve|cut|slide)\)/)
      const transition = transitionMatch
        ? (transitionMatch[1] as 'fade' | 'dissolve' | 'cut' | 'slide')
        : undefined

      // Clean up the description by removing duration and transition markers
      const description = trimmedLine
        .replace(/\[\d+s\]/g, '') // Remove all duration markers
        .replace(/\((fade|dissolve|cut|slide)\)/g, '') // Remove all transition markers
        .replace(/^(Scene\s*\d*:\s*|Opening:\s*|Action:\s*|Resolution:\s*|Ending:\s*|Complex scene:\s*|Final:\s*)/i, '') // Remove scene prefixes
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .trim()

      return {
        description,
        duration,
        transition,
      }
    })
  }
}
