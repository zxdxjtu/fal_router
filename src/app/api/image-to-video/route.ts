import { NextRequest, NextResponse } from 'next/server'
import { ImageToVideoService, ImageToVideoParams } from '@/services/fal/image-to-video'
import { getModelById } from '@/config/video-models'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      prompt, 
      model,
      image_url,
      duration,
      resolution,
      negative_prompt,
      enable_audio,
      prompt_optimizer,
      seed,
      ...extraParams 
    } = body

    console.log('🎬 [IMAGE-TO-VIDEO API] Starting video generation request')
    console.log('📝 [PROMPT] Received prompt:', JSON.stringify(prompt))
    console.log('🖼️ [IMAGE] Image URL:', image_url)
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

    if (!image_url || typeof image_url !== 'string') {
      return NextResponse.json({
        success: false,
        error: 'Image URL is required and must be a string'
      }, { status: 400 })
    }

    // Validate model exists
    const modelConfig = getModelById(model)
    if (!modelConfig || modelConfig.type !== 'image-to-video') {
      return NextResponse.json({
        success: false,
        error: `Invalid image-to-video model: ${model}. Available models: ${ImageToVideoService.getAvailableModels().map(m => m.id).join(', ')}`
      }, { status: 400 })
    }

    // Build parameters object
    const params: ImageToVideoParams = {
      prompt,
      model,
      image_url,
      ...(duration && { duration }),
      ...(resolution && { resolution }),
      ...(negative_prompt && { negative_prompt }),
      ...(typeof enable_audio === 'boolean' && { enable_audio }),
      ...(typeof prompt_optimizer === 'boolean' && { prompt_optimizer }),
      ...(typeof seed === 'number' && { seed }),
      ...extraParams
    }

    // Validate parameters
    const validation = ImageToVideoService.validateParameters(params)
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
    const imageToVideoService = new ImageToVideoService()
    const result = await imageToVideoService.generateVideo(params)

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
        sourceImageUrl: image_url,
        parameters: params
      },
      timestamp: new Date().toISOString()
    }

    console.log('📤 [RESPONSE] Sending successful response')

    return NextResponse.json(response)

  } catch (error) {
    console.error('❌ [ERROR] Image-to-video generation failed:', error)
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
      } else if (error.message.includes('image') && error.message.includes('format')) {
        statusCode = 400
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
    const models = ImageToVideoService.getAvailableModels()
    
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
    console.error('❌ [ERROR] Failed to get image-to-video models:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Failed to retrieve models'
    }, { status: 500 })
  }
}

// POST endpoint for file upload
export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('image') as File
    
    if (!file) {
      return NextResponse.json({
        success: false,
        error: 'No image file provided'
      }, { status: 400 })
    }

    console.log('📤 [UPLOAD] Starting image upload:', file.name, `(${file.size} bytes)`)

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({
        success: false,
        error: 'File must be an image'
      }, { status: 400 })
    }

    // Create service and upload image
    const imageToVideoService = new ImageToVideoService()
    const imageUrl = await imageToVideoService.uploadImage(file)

    console.log('✅ [UPLOAD] Image uploaded successfully:', imageUrl)

    return NextResponse.json({
      success: true,
      imageUrl,
      fileName: file.name,
      fileSize: file.size,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ [ERROR] Image upload failed:', error)
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    }, { status: 500 })
  }
}