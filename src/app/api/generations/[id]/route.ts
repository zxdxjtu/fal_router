import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { GenerationStatus } from '@prisma/client'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    const generation = await prisma.generation.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    if (!generation) {
      return NextResponse.json({ error: 'Generation not found' }, { status: 404 })
    }

    return NextResponse.json(generation)
  } catch (error) {
    console.error('Error fetching generation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    const generation = await prisma.generation.findUnique({
      where: { id },
    })

    if (!generation) {
      return NextResponse.json({ error: 'Generation not found' }, { status: 404 })
    }

    const updatedGeneration = await prisma.generation.update({
      where: { id },
      data: {
        ...body,
        updatedAt: new Date(),
        ...(body.status === GenerationStatus.COMPLETED && {
          completedAt: new Date(),
        }),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    // If generation completed, deduct credits from user
    if (
      body.status === GenerationStatus.COMPLETED &&
      generation.status !== GenerationStatus.COMPLETED
    ) {
      await prisma.user.update({
        where: { id: generation.userId },
        data: {
          credits: {
            decrement: generation.creditsCost,
          },
        },
      })
    }

    return NextResponse.json(updatedGeneration)
  } catch (error) {
    console.error('Error updating generation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    const generation = await prisma.generation.findUnique({
      where: { id },
    })

    if (!generation) {
      return NextResponse.json({ error: 'Generation not found' }, { status: 404 })
    }

    // Only allow deletion of pending or failed generations
    if (![GenerationStatus.PENDING, GenerationStatus.FAILED].includes(generation.status)) {
      return NextResponse.json(
        { error: 'Cannot delete generation in current status' },
        { status: 400 }
      )
    }

    await prisma.generation.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting generation:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
