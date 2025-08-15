import { fal } from '@/lib/fal'
import { FALResponse, FALError } from '@/types'

export interface FALServiceOptions {
  maxRetries?: number
  retryDelay?: number
  timeout?: number
}

export class FALServiceError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: FALError['detail']
  ) {
    super(message)
    this.name = 'FALServiceError'
  }
}

export class FALService {
  private options: Required<FALServiceOptions>

  constructor(options: FALServiceOptions = {}) {
    this.options = {
      maxRetries: options.maxRetries ?? 3,
      retryDelay: options.retryDelay ?? 1000,
      timeout: options.timeout ?? 600000, // 10 minutes for video generation
    }
  }

  protected async executeWithRetry<T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    let lastError: Error

    for (let attempt = 0; attempt <= this.options.maxRetries; attempt++) {
      try {
        return await this.withTimeout(operation(), this.options.timeout)
      } catch (error) {
        lastError = error as Error

        // Don't retry on certain error types
        if (this.shouldNotRetry(error)) {
          throw this.parseError(error, operationName)
        }

        // If this is the last attempt, throw the error
        if (attempt === this.options.maxRetries) {
          throw this.parseError(error, operationName)
        }

        // Wait before retrying
        await this.delay(this.options.retryDelay * Math.pow(2, attempt))
      }
    }

    throw this.parseError(lastError!, operationName)
  }

  private async withTimeout<T>(promise: Promise<T>, timeout: number): Promise<T> {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Operation timed out')), timeout)
    )

    return Promise.race([promise, timeoutPromise])
  }

  private shouldNotRetry(error: any): boolean {
    // Don't retry on validation errors, unauthorized, etc.
    if (error?.detail) {
      const errorTypes = error.detail.map((d: any) => d.type)
      const nonRetryableTypes = [
        'validation_error',
        'content_policy_violation',
        'unsupported_image_format',
        'unsupported_video_format',
        'unsupported_audio_format',
        'feature_not_supported',
      ]

      return errorTypes.some((type: string) => nonRetryableTypes.includes(type))
    }

    return false
  }

  private parseError(error: any, operationName: string): FALServiceError {
    if (error instanceof FALServiceError) {
      return error
    }

    // Log the full error for debugging
    console.error(`🐛 [FAL ERROR] Raw error for ${operationName}:`, JSON.stringify(error, null, 2))
    
    let message = `${operationName} failed`
    let code: string | undefined
    let details: FALError['detail'] | undefined

    // Check different error structures
    if (error?.body?.detail && Array.isArray(error.body.detail)) {
      details = error.body.detail
      message = error.body.detail.map((d: any) => d.msg).join(', ')
      code = error.body.detail[0]?.type
      console.error(`🐛 [FAL ERROR] Parsed from body.detail:`, { message, code, details })
    } else if (error?.detail && Array.isArray(error.detail)) {
      details = error.detail
      message = error.detail.map((d: any) => d.msg).join(', ')
      code = error.detail[0]?.type
      console.error(`🐛 [FAL ERROR] Parsed from detail:`, { message, code, details })
    } else if (error?.message) {
      message = error.message
      console.error(`🐛 [FAL ERROR] Using error message:`, message)
    } else {
      console.error(`🐛 [FAL ERROR] Fallback - no message found`)
    }

    return new FALServiceError(message, code, details)
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  protected async subscribe<T = FALResponse>(
    endpoint: string,
    input: Record<string, any>,
    options?: {
      logs?: boolean
      onQueueUpdate?: (update: any) => void
    }
  ): Promise<{ data: T; requestId: string }> {
    return this.executeWithRetry(async () => {
      const result = await fal.subscribe(endpoint, {
        input,
        logs: options?.logs ?? false,
        onQueueUpdate: options?.onQueueUpdate,
      })

      return result
    }, `Subscribe to ${endpoint}`)
  }

  protected async run<T = FALResponse>(
    endpoint: string,
    input: Record<string, any>
  ): Promise<{ data: T; requestId: string }> {
    return this.executeWithRetry(async () => {
      return await fal.run(endpoint, { input })
    }, `Run ${endpoint}`)
  }

  protected async uploadFile(file: File | Blob): Promise<string> {
    return this.executeWithRetry(async () => {
      return await fal.storage.upload(file)
    }, 'Upload file')
  }

  protected async callFalAPI<T = any>(
    endpoint: string,
    input: Record<string, any>,
    useSubscribe: boolean = true,
    options?: {
      logs?: boolean
      onQueueUpdate?: (update: any) => void
    }
  ): Promise<T> {
    const result = useSubscribe 
      ? await this.subscribe<T>(endpoint, input, {
          logs: options?.logs ?? true, // Enable logs for debugging
          onQueueUpdate: options?.onQueueUpdate
        })
      : await this.run<T>(endpoint, input)
    
    return result.data
  }
}
