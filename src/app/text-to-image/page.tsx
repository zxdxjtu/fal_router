'use client'

import { useState } from 'react'
import Link from 'next/link'

interface GenerationResult {
  success: boolean
  result?: {
    images: Array<{ url: string }>
    timings?: { inference: number }
  }
  error?: string
}

export default function TextToImagePage() {
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<GenerationResult | null>(null)

  const generateImage = async () => {
    if (!prompt.trim()) return

    setIsGenerating(true)
    setResult(null)

    try {
      const response = await fetch('/api/test-generation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4">
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold mb-2">Text to Image Generation</h1>
          <p className="text-gray-600">Generate images from text descriptions using FAL AI</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="mb-4">
            <label htmlFor="prompt" className="block text-sm font-medium mb-2">
              Prompt
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to generate..."
              className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>
          
          <button
            onClick={generateImage}
            disabled={isGenerating || !prompt.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? 'Generating...' : 'Generate Image'}
          </button>
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4">Result</h2>
            
            {result.success && result.result ? (
              <div>
                <div className="mb-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm text-gray-700">
                    <strong>Prompt used:</strong> {(result as any).result?.prompt || prompt}
                  </p>
                  <p className="text-sm text-gray-700">
                    <strong>Model:</strong> {(result as any).result?.model || 'fal-ai/flux/schnell'}
                  </p>
                  {(result as any).result?.seed && (
                    <p className="text-sm text-gray-700">
                      <strong>Seed:</strong> {(result as any).result.seed}
                    </p>
                  )}
                </div>
                {result.result.images.map((image, index) => (
                  <div key={index} className="mb-4">
                    <img
                      src={image.url}
                      alt={`Generated image ${index + 1}`}
                      className="max-w-full h-auto rounded-md border"
                      style={{ maxHeight: '512px' }}
                    />
                    <p className="text-xs text-gray-500 mt-1">Image URL: {image.url}</p>
                  </div>
                ))}
                {result.result.timings && (
                  <p className="text-sm text-gray-600 mt-2">
                    Generation time: {result.result.timings.inference}ms
                  </p>
                )}
              </div>
            ) : (
              <div className="text-red-600">
                <p>Error: {result.error || 'Generation failed'}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}