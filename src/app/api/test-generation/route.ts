import { NextRequest, NextResponse } from 'next/server'
import { TextToImageService } from '@/services/fal/text-to-image'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt = 'A cute puppy playing in a sunny garden' } = body

    console.log('🧪 [FAL API] Starting image generation request')
    console.log('📝 [PROMPT] Received prompt:', JSON.stringify(prompt))
    console.log('🔧 [CONFIG] Request body:', JSON.stringify(body))

    const textToImageService = new TextToImageService()
    
    const params = {
      prompt,
      imageSize: 'square',
      numImages: 1,
      numInferenceSteps: 4,
      guidanceScale: 3.5,
      enableSafetyChecker: true,
    }
    
    console.log('⚙️ [PARAMS] Generation parameters:', JSON.stringify(params))

    const result = await textToImageService.generateImage('fal-ai/flux/schnell', params)

    console.log('✅ [SUCCESS] Generation completed')
    console.log('🖼️ [RESULT] Generated image URL:', result.images?.[0]?.url)
    console.log('🎲 [SEED] Generation seed:', result.seed)

    const response = {
      success: true,
      result: {
        images: result.images,
        seed: result.seed,
        prompt,
        model: 'fal-ai/flux/schnell',
        parameters: params
      },
      timestamp: new Date().toISOString()
    }

    console.log('📤 [RESPONSE] Sending response with prompt:', response.result.prompt)

    return NextResponse.json(response)

  } catch (error) {
    console.error('❌ [ERROR] Generation failed:', error)
    console.error('❌ [ERROR] Error details:', error instanceof Error ? error.message : 'Unknown error')
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}