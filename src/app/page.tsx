import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          FAL Video Platform
        </p>
      </div>

      <div className="relative flex place-items-center">
        <h1 className="text-4xl font-bold text-center">Welcome to FAL Video Platform</h1>
      </div>

      <div className="mb-32 grid text-center lg:max-w-5xl lg:w-full lg:mb-0 lg:grid-cols-4 lg:text-left">
        <Link href="/text-to-image" className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30 cursor-pointer">
          <h2 className="mb-3 text-2xl font-semibold">Text to Image</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">
            Generate images from text descriptions using advanced AI models
          </p>
        </Link>

        <Link href="/text-to-video" className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30 cursor-pointer">
          <h2 className="mb-3 text-2xl font-semibold">Text to Video</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">
            Create videos from text prompts with Kling, Hailuo, and Veo3 models
          </p>
          <span className="text-xs text-green-600">✓ Available</span>
        </Link>

        <Link href="/image-to-video" className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30 cursor-pointer">
          <h2 className="mb-3 text-2xl font-semibold">Image to Video</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">
            Transform static images into dynamic video content with AI
          </p>
          <span className="text-xs text-green-600">✓ Available</span>
        </Link>

        <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30 opacity-50 cursor-not-allowed">
          <h2 className="mb-3 text-2xl font-semibold">Multi-Image Video</h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-50">
            Create videos from multiple images with smooth transitions
          </p>
          <span className="text-xs text-gray-500">Coming Soon</span>
        </div>
      </div>
    </main>
  )
}
