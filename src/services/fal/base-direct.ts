import { fal } from '@fal-ai/client'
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
      timeout: options.timeout ?? 120000, // Extended timeout for real API calls
    }

    // Configure FAL for direct API access
    if (process.env.FAL_KEY) {
      fal.config({
        credentials: process.env.FAL_KEY,
      })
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

    let message = `${operationName} failed`
    let code: string | undefined
    let details: FALError['detail'] | undefined

    if (error?.detail && Array.isArray(error.detail)) {
      details = error.detail
      message = error.detail.map((d: any) => d.msg).join(', ')
      code = error.detail[0]?.type
    } else if (error?.message) {
      message = error.message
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
      console.log(`🔄 Calling FAL API: ${endpoint}`);
      console.log(`📝 Input:`, JSON.stringify(input, null, 2));
      
      const result = await fal.subscribe(endpoint, {
        input,
        logs: options?.logs ?? false,
        onQueueUpdate: options?.onQueueUpdate,
      })

      console.log(`✅ FAL API Response:`, JSON.stringify(result, null, 2));
      
      if (!result) {
        throw new Error('No result returned from FAL API')
      }
      
      // FAL API returns the data directly, not wrapped in { data: ... }
      return {
        data: result as T,
        requestId: (result as any).requestId || 'unknown'
      }
    }, `Subscribe to ${endpoint}`)
  }

  protected async run<T = FALResponse>(
    endpoint: string,
    input: Record<string, any>
  ): Promise<{ data: T; requestId: string }> {
    return this.executeWithRetry(async () => {
      console.log(`🔄 Calling FAL API (run): ${endpoint}`);
      console.log(`📝 Input:`, JSON.stringify(input, null, 2));
      
      const result = await fal.run(endpoint, { input })
      
      console.log(`✅ FAL API Response (run):`, JSON.stringify(result, null, 2));
      
      if (!result) {
        throw new Error('No result returned from FAL API')
      }
      
      return {
        data: result as T,
        requestId: (result as any).requestId || 'unknown'
      }
    }, `Run ${endpoint}`)
  }

  protected async uploadFile(file: File | Blob): Promise<string> {
    return this.executeWithRetry(async () => {
      return await fal.storage.upload(file)
    }, 'Upload file')
  }
}