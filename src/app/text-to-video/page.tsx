'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface ModelConfig {
  id: string
  name: string
  description: string
  parameters: {
    [key: string]: {
      type: 'string' | 'number' | 'boolean' | 'select' | 'file'
      required?: boolean
      default?: any
      options?: string[] | number[]
      min?: number
      max?: number
      description: string
    }
  }
  capabilities: {
    maxDuration: number
    aspectRatios: string[]
    resolutions: string[]
    maxPromptLength: number
    supportsAudio?: boolean
    supportsCameraControl?: boolean
  }
}

interface GenerationResult {
  success: boolean
  result?: {
    video: {
      url: string
      width?: number
      height?: number
      duration?: number
      fps?: number
    }
    model: string
    modelName: string
    prompt: string
    seed?: number
    cost?: number
  }
  error?: string
}

export default function TextToVideoPage() {
  const [models, setModels] = useState<ModelConfig[]>([])
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [prompt, setPrompt] = useState('')
  const [parameters, setParameters] = useState<Record<string, any>>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [loading, setLoading] = useState(true)

  // Load available models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const response = await fetch('/api/text-to-video')
        const data = await response.json()
        
        if (data.success) {
          setModels(data.models)
          if (data.models.length > 0) {
            const firstModel = data.models[0]
            setSelectedModel(firstModel.id)
            initializeParameters(firstModel)
          }
        }
      } catch (error) {
        console.error('Failed to load models:', error)
      } finally {
        setLoading(false)
      }
    }

    loadModels()
  }, [])

  const initializeParameters = (model: ModelConfig) => {
    const params: Record<string, any> = {}
    
    Object.entries(model.parameters).forEach(([paramName, paramConfig]) => {
      if (paramConfig.default !== undefined) {
        params[paramName] = paramConfig.default
      }
    })
    
    setParameters(params)
  }

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId)
    const model = models.find(m => m.id === modelId)
    if (model) {
      initializeParameters(model)
    }
    setResult(null)
  }

  const handleParameterChange = (paramName: string, value: any) => {
    setParameters(prev => ({
      ...prev,
      [paramName]: value
    }))
  }

  const generateVideo = async () => {
    if (!prompt.trim() || !selectedModel) return

    setIsGenerating(true)
    setResult(null)

    try {
      const requestBody = {
        prompt: prompt.trim(),
        model: selectedModel,
        ...parameters
      }

      const response = await fetch('/api/text-to-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Generation failed'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const renderParameterInput = (paramName: string, paramConfig: any) => {
    const currentValue = parameters[paramName]

    switch (paramConfig.type) {
      case 'select':
        return (
          <select
            value={currentValue || ''}
            onChange={(e) => handleParameterChange(paramName, e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {paramConfig.options?.map((option: string) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )

      case 'boolean':
        return (
          <input
            type="checkbox"
            checked={currentValue || false}
            onChange={(e) => handleParameterChange(paramName, e.target.checked)}
            className="rounded focus:ring-blue-500"
          />
        )

      case 'number':
        return (
          <input
            type="number"
            value={currentValue || ''}
            min={paramConfig.min}
            max={paramConfig.max}
            step={paramConfig.type === 'number' ? 0.1 : 1}
            onChange={(e) => handleParameterChange(paramName, parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )

      default: // string
        return (
          <input
            type="text"
            value={currentValue || ''}
            onChange={(e) => handleParameterChange(paramName, e.target.value)}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={paramConfig.description}
          />
        )
    }
  }

  const selectedModelConfig = models.find(m => m.id === selectedModel)

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">Loading models...</div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4">
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold mb-2">Text to Video Generation</h1>
          <p className="text-gray-600">Generate videos from text descriptions using advanced AI models</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          {/* Model Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              AI Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name} - {model.description}
                </option>
              ))}
            </select>
            
            {selectedModelConfig && (
              <div className="mt-2 p-3 bg-blue-50 rounded text-sm">
                <p><strong>Capabilities:</strong></p>
                <ul className="mt-1 text-xs text-gray-600">
                  <li>Max Duration: {selectedModelConfig.capabilities.maxDuration}s</li>
                  <li>Resolutions: {selectedModelConfig.capabilities.resolutions.join(', ')}</li>
                  <li>Max Prompt: {selectedModelConfig.capabilities.maxPromptLength} characters</li>
                  {selectedModelConfig.capabilities.supportsAudio && <li>✓ Audio Generation</li>}
                  {selectedModelConfig.capabilities.supportsCameraControl && <li>✓ Camera Controls</li>}
                </ul>
              </div>
            )}
          </div>

          {/* Prompt Input */}
          <div className="mb-6">
            <label htmlFor="prompt" className="block text-sm font-medium mb-2">
              Prompt {selectedModelConfig && `(${prompt.length}/${selectedModelConfig.capabilities.maxPromptLength})`}
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the video you want to generate..."
              className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              maxLength={selectedModelConfig?.capabilities.maxPromptLength}
            />
            {selectedModelConfig?.capabilities.supportsCameraControl && (
              <p className="mt-1 text-xs text-gray-500">
                💡 Tip: You can include camera movements like [Pan right, Zoom in] for enhanced control
              </p>
            )}
          </div>

          {/* Dynamic Parameters */}
          {selectedModelConfig && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4">Advanced Parameters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(selectedModelConfig.parameters)
                  .filter(([name]) => name !== 'prompt')
                  .map(([paramName, paramConfig]) => (
                    <div key={paramName}>
                      <label className="block text-sm font-medium mb-1 capitalize">
                        {paramName.replace(/_/g, ' ')}
                        {paramConfig.required && <span className="text-red-500">*</span>}
                      </label>
                      {renderParameterInput(paramName, paramConfig)}
                      <p className="mt-1 text-xs text-gray-500">{paramConfig.description}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <button
            onClick={generateVideo}
            disabled={isGenerating || !prompt.trim() || !selectedModel}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? '🎬 Generating Video...' : 'Generate Video'}
          </button>

          {isGenerating && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-yellow-800">
                ⏳ Video generation in progress... This may take 3-5 minutes depending on the model and parameters.
              </p>
            </div>
          )}
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4">Result</h2>
            
            {result.success && result.result ? (
              <div>
                <div className="mb-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm text-gray-700">
                    <strong>Model:</strong> {result.result.modelName}
                  </p>
                  <p className="text-sm text-gray-700">
                    <strong>Prompt:</strong> {result.result.prompt}
                  </p>
                  {result.result.seed && (
                    <p className="text-sm text-gray-700">
                      <strong>Seed:</strong> {result.result.seed}
                    </p>
                  )}
                  {result.result.cost && (
                    <p className="text-sm text-gray-700">
                      <strong>Cost:</strong> ${result.result.cost.toFixed(4)}
                    </p>
                  )}
                </div>
                
                <div className="mb-4">
                  <video
                    src={result.result.video.url}
                    controls
                    className="max-w-full h-auto rounded-md border"
                    style={{ maxHeight: '512px' }}
                  >
                    Your browser does not support the video tag.
                  </video>
                  <p className="text-xs text-gray-500 mt-1">
                    Video URL: {result.result.video.url}
                  </p>
                  <p className="text-xs text-gray-500">
                    Duration: {result.result.video.duration}s | 
                    Size: {result.result.video.width}×{result.result.video.height} |
                    FPS: {result.result.video.fps}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-red-600">
                <p>Error: {result.error || 'Video generation failed'}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}