'use client'

import { useState, useEffect, useRef } from 'react'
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
    imageRequirements?: {
      maxSizeMB: number
      formats: string[]
      aspectRatioRange?: [number, number]
    }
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
    sourceImageUrl: string
    seed?: number
    cost?: number
  }
  error?: string
}

export default function ImageToVideoPage() {
  const [models, setModels] = useState<ModelConfig[]>([])
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [prompt, setPrompt] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('')
  const [parameters, setParameters] = useState<Record<string, any>>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load available models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const response = await fetch('/api/image-to-video')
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
      if (paramConfig.default !== undefined && paramName !== 'image_url' && paramName !== 'prompt') {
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

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setSelectedFile(file)

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    // Clear previous upload
    setUploadedImageUrl('')
    setResult(null)
  }

  const uploadImage = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('image', selectedFile)

      const response = await fetch('/api/image-to-video', {
        method: 'PUT',
        body: formData,
      })

      const data = await response.json()
      if (data.success) {
        setUploadedImageUrl(data.imageUrl)
        return data.imageUrl
      } else {
        throw new Error(data.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload failed:', error)
      throw error
    } finally {
      setIsUploading(false)
    }
  }

  const generateVideo = async () => {
    if (!prompt.trim() || !selectedModel || !selectedFile) return

    setIsGenerating(true)
    setResult(null)

    try {
      // Upload image if not already uploaded
      let imageUrl = uploadedImageUrl
      if (!imageUrl) {
        imageUrl = await uploadImage()
      }

      const requestBody = {
        prompt: prompt.trim(),
        model: selectedModel,
        image_url: imageUrl,
        ...parameters
      }

      const response = await fetch('/api/image-to-video', {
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
            step={0.1}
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
  const canGenerate = prompt.trim() && selectedModel && selectedFile && !isGenerating && !isUploading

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
          <h1 className="text-3xl font-bold mb-2">Image to Video Generation</h1>
          <p className="text-gray-600">Animate static images into dynamic videos using AI</p>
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
                  {selectedModelConfig.capabilities.imageRequirements && (
                    <>
                      <li>Max File Size: {selectedModelConfig.capabilities.imageRequirements.maxSizeMB}MB</li>
                      <li>Formats: {selectedModelConfig.capabilities.imageRequirements.formats.join(', ')}</li>
                    </>
                  )}
                  {selectedModelConfig.capabilities.supportsAudio && <li>✓ Audio Generation</li>}
                </ul>
              </div>
            )}
          </div>

          {/* Image Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Source Image
            </label>
            <div className="flex items-center space-x-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Choose Image
              </button>
              {selectedFile && (
                <span className="text-sm text-gray-600">
                  {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              )}
            </div>

            {imagePreview && (
              <div className="mt-4">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-w-xs h-auto rounded-md border"
                  style={{ maxHeight: '200px' }}
                />
              </div>
            )}

            {selectedFile && !uploadedImageUrl && (
              <button
                onClick={uploadImage}
                disabled={isUploading}
                className="mt-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {isUploading ? 'Uploading...' : 'Upload Image'}
              </button>
            )}

            {uploadedImageUrl && (
              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-800">
                ✅ Image uploaded successfully
              </div>
            )}
          </div>

          {/* Motion Prompt */}
          <div className="mb-6">
            <label htmlFor="prompt" className="block text-sm font-medium mb-2">
              Motion Description {selectedModelConfig && `(${prompt.length}/${selectedModelConfig.capabilities.maxPromptLength})`}
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe how the image should be animated..."
              className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              maxLength={selectedModelConfig?.capabilities.maxPromptLength}
            />
            <p className="mt-1 text-xs text-gray-500">
              💡 Tip: Focus on motion, animation style, and desired effects. Be specific about movement direction and intensity.
            </p>
          </div>

          {/* Dynamic Parameters */}
          {selectedModelConfig && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4">Advanced Parameters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(selectedModelConfig.parameters)
                  .filter(([name]) => name !== 'prompt' && name !== 'image_url')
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
            disabled={!canGenerate}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? '🎬 Generating Video...' : '🎬 Generate Video'}
          </button>

          {!canGenerate && (
            <p className="mt-2 text-sm text-gray-500">
              {!selectedFile ? 'Please select an image' : 
               !prompt.trim() ? 'Please describe the motion' :
               'Ready to generate video'}
            </p>
          )}

          {isGenerating && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-yellow-800">
                ⏳ Video generation in progress... This may take 3-5 minutes depending on the model.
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
                    <strong>Motion Prompt:</strong> {result.result.prompt}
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <h3 className="font-semibold mb-2">Source Image</h3>
                    <img
                      src={result.result.sourceImageUrl}
                      alt="Source"
                      className="max-w-full h-auto rounded-md border"
                      style={{ maxHeight: '300px' }}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Generated Video</h3>
                    <video
                      src={result.result.video.url}
                      controls
                      className="max-w-full h-auto rounded-md border"
                      style={{ maxHeight: '300px' }}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </div>
                
                <div className="text-xs text-gray-500">
                  <p>Video URL: {result.result.video.url}</p>
                  <p>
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