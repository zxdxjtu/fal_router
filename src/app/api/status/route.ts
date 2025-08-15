import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Test database connection
    const userCount = await prisma.user.count()
    const modelCount = await prisma.modelConfig.count()
    const generationCount = await prisma.generation.count()

    // Check environment variables
    const hasApiKey = !!process.env.FAL_KEY
    const hasDbUrl = !!process.env.DATABASE_URL
    const hasNextAuthSecret = !!process.env.NEXTAUTH_SECRET

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: {
        connected: true,
        users: userCount,
        models: modelCount,
        generations: generationCount
      },
      environment: {
        hasApiKey,
        hasDbUrl,
        hasNextAuthSecret,
        nodeEnv: process.env.NODE_ENV || 'development'
      },
      services: {
        falApi: hasApiKey ? 'configured' : 'missing_key',
        database: 'connected',
        auth: hasNextAuthSecret ? 'configured' : 'missing_secret'
      }
    })
  } catch (error) {
    console.error('Status check failed:', error)
    return NextResponse.json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}