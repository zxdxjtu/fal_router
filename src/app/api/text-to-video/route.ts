import { NextRequest, NextResponse } from 'next/server'
import { TextToVideoService, TextToVideoParams } from '@/services/fal/text-to-video'
import { getModelById } from '@/config/video-models'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      prompt, 
      model, 
      duration,
      aspect_ratio,
      resolution,
      negative_prompt,
      cfg_scale,
      enable_audio,
      prompt_optimizer,
      seed,
      ...extraParams 
    } = body

    console.log('🎬 [TEXT-TO-VIDEO API] Starting video generation request')
    console.log('📝 [PROMPT] Received prompt:', JSON.stringify(prompt))
    console.log('🎯 [MODEL] Selected model:', model)
    console.log('🔧 [PARAMS] Request body:', JSON.stringify(body))

    // Validate required parameters
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({
        success: false,
        error: 'Prompt is required and must be a string'
      }, { status: 400 })
    }

    if (!model || typeof model !== 'string') {
      return NextResponse.json({
        success: false,
        error: 'Model is required and must be a string'
      }, { status: 400 })
    }

    // Validate model exists
    const modelConfig = getModelById(model)
    if (!modelConfig || modelConfig.type !== 'text-to-video') {
      return NextResponse.json({
        success: false,
        error: `Invalid text-to-video model: ${model}. Available models: ${TextToVideoService.getAvailableModels().map(m => m.id).join(', ')}`
      }, { status: 400 })
    }

    // Build parameters object
    const params: TextToVideoParams = {
      prompt,
      model,
      ...(duration && { duration }),
      ...(aspect_ratio && { aspect_ratio }),
      ...(resolution && { resolution }),
      ...(negative_prompt && { negative_prompt }),
      ...(typeof cfg_scale === 'number' && { cfg_scale }),
      ...(typeof enable_audio === 'boolean' && { enable_audio }),
      ...(typeof prompt_optimizer === 'boolean' && { prompt_optimizer }),
      ...(typeof seed === 'number' && { seed }),
      ...extraParams
    }

    // Validate parameters
    const validation = TextToVideoService.validateParameters(params)
    if (!validation.valid) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        details: validation.errors
      }, { status: 400 })
    }

    console.log('⚙️ [VALIDATION] Parameters validated for model:', modelConfig.name)
    console.log('🚀 [GENERATION] Starting video generation...')

    // Create service and generate video
    const textToVideoService = new TextToVideoService()
    const result = await textToVideoService.generateVideo(params)

    console.log('✅ [SUCCESS] Video generation completed')
    console.log('🎥 [VIDEO] Generated video URL:', result.video?.url)
    console.log('⏱️ [DURATION] Video duration:', result.video?.duration, 'seconds')

    const response = {
      success: true,
      result: {
        ...result,
        model: model,
        modelName: modelConfig.name,
        prompt: prompt,
        parameters: params
      },
      timestamp: new Date().toISOString()
    }

    console.log('📤 [RESPONSE] Sending successful response')

    return NextResponse.json(response)

  } catch (error) {
    console.error('❌ [ERROR] Text-to-video generation failed:', error)
    console.error('❌ [ERROR] Error details:', error instanceof Error ? error.message : 'Unknown error')
    
    // Handle specific FAL errors
    let errorMessage = 'Video generation failed'
    let statusCode = 500

    if (error instanceof Error) {
      errorMessage = error.message
      
      // Map specific error types to HTTP status codes
      if (error.message.includes('validation') || error.message.includes('Invalid')) {
        statusCode = 400
      } else if (error.message.includes('unauthorized') || error.message.includes('API key')) {
        statusCode = 401
      } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
        statusCode = 429
      }
    }

    return NextResponse.json({
      success: false,
      error: errorMessage,
      timestamp: new Date().toISOString()
    }, { status: statusCode })
  }
}

// GET endpoint to retrieve available models and their configurations
export async function GET(request: NextRequest) {
  try {
    const models = TextToVideoService.getAvailableModels()
    
    return NextResponse.json({
      success: true,
      models: models.map(model => ({
        id: model.id,
        name: model.name,
        description: model.description,
        parameters: model.parameters,
        capabilities: model.capabilities
      }))
    })
  } catch (error) {
    console.error('❌ [ERROR] Failed to get text-to-video models:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Failed to retrieve models'
    }, { status: 500 })
  }
}