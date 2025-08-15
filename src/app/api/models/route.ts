import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { GenerationType } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') as GenerationType | null
    const active = searchParams.get('active') === 'true'

    const where: any = {}
    if (category) where.category = category
    if (active !== undefined) where.isActive = active

    const models = await prisma.modelConfig.findMany({
      where,
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ models })
  } catch (error) {
    console.error('Error fetching models:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      falEndpoint,
      name,
      description,
      category,
      baseCost,
      supportedSizes,
      maxDuration,
      maxResolution,
      maxPromptLength,
      minSteps,
      maxSteps,
    } = body

    if (!falEndpoint || !name || !category || baseCost === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const model = await prisma.modelConfig.create({
      data: {
        falEndpoint,
        name,
        description,
        category: category as GenerationType,
        baseCost,
        supportedSizes: JSON.stringify(supportedSizes || []),
        maxDuration,
        maxResolution,
        maxPromptLength: maxPromptLength || 1000,
        minSteps: minSteps || 1,
        maxSteps: maxSteps || 50,
      },
    })

    return NextResponse.json(model, { status: 201 })
  } catch (error) {
    console.error('Error creating model:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
