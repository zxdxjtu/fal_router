import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { GenerationType, GenerationStatus } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const type = searchParams.get('type') as GenerationType | null
    const status = searchParams.get('status') as GenerationStatus | null
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const where: any = { userId }
    if (type) where.type = type
    if (status) where.status = status

    const generations = await prisma.generation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    const total = await prisma.generation.count({ where })

    return NextResponse.json({
      generations,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    })
  } catch (error) {
    console.error('Error fetching generations:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      userId,
      type,
      prompt,
      negativePrompt,
      model,
      imageUrl,
      imageUrls,
      width,
      height,
      duration,
      fps,
      seed,
      steps,
      guidance,
      creditsCost = 10,
    } = body

    if (!userId || !type || !prompt || !model) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate user has enough credits
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    })

    if (!user || user.credits < creditsCost) {
      return NextResponse.json({ error: 'Insufficient credits' }, { status: 402 })
    }

    const generation = await prisma.generation.create({
      data: {
        userId,
        type: type as GenerationType,
        status: GenerationStatus.PENDING,
        prompt,
        negativePrompt,
        model,
        imageUrl,
        imageUrls: imageUrls || [],
        width,
        height,
        duration,
        fps,
        seed,
        steps,
        guidance,
        creditsCost,
        outputUrls: [],
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    return NextResponse.json(generation, { status: 201 })
  } catch (error) {
    console.error('Error creating generation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
