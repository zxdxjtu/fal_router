# Technical Architecture Design

## FAL AI Video Generation Platform

### Document Information

- **Version**: 1.0
- **Date**: 2025-01-14
- **Author**: Technical Architecture Team
- **Status**: Draft

---

## 1. Executive Summary

This document outlines the technical architecture for the FAL AI Video Generation Platform, a Next.js-based application that integrates with FAL AI's generative models to provide text-to-image, text-to-video, image-to-video, multi-image video, and storyboard generation capabilities.

### Architecture Overview

- **Frontend**: Next.js 14+ with App Router, TypeScript, Tailwind CSS
- **Backend**: Vercel Functions with FAL AI integration
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (optional)
- **Deployment**: Vercel with edge functions
- **Monitoring**: Vercel Analytics + custom telemetry

### Key Design Principles

- **Security First**: API keys never exposed to client
- **Performance**: Edge computing and CDN optimization
- **Scalability**: Serverless architecture with auto-scaling
- **Reliability**: Error handling and retry mechanisms
- **Maintainability**: Clean code architecture and documentation

---

## 2. System Architecture

### 2.1 High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOB[Mobile Browser]
    end

    subgraph "CDN Layer"
        CF[Cloudflare/Vercel CDN]
    end

    subgraph "Application Layer"
        FE[Next.js Frontend]
        API[API Routes]
        MW[Middleware]
    end

    subgraph "External Services"
        FAL[FAL AI Platform]
        UP[Uploadthing]
        AN[Analytics]
    end

    subgraph "Data Layer"
        DB[(PostgreSQL)]
        REDIS[(Redis Cache)]
        FS[File Storage]
    end

    WEB --> CF
    MOB --> CF
    CF --> FE
    FE --> API
    API --> MW
    MW --> FAL
    API --> UP
    API --> DB
    API --> REDIS
    FAL --> FS
    API --> AN
```

### 2.2 Component Architecture

#### Frontend Architecture

```mermaid
graph TD
    subgraph "Next.js App Router"
        APP[app/]
        PAGES[Pages]
        LAYOUT[Layouts]
        COMPONENTS[Components]
    end

    subgraph "State Management"
        CONTEXT[React Context]
        QUERY[TanStack Query]
        STORE[Local Storage]
    end

    subgraph "UI Layer"
        SHADCN[Shadcn/ui]
        TAILWIND[Tailwind CSS]
        ICONS[Lucide Icons]
    end

    PAGES --> LAYOUT
    LAYOUT --> COMPONENTS
    COMPONENTS --> CONTEXT
    COMPONENTS --> QUERY
    CONTEXT --> STORE
    COMPONENTS --> SHADCN
    SHADCN --> TAILWIND
    COMPONENTS --> ICONS
```

#### Backend Architecture

```mermaid
graph TD
    subgraph "API Layer"
        ROUTES[API Routes]
        MW[Middleware]
        AUTH[Auth Handlers]
    end

    subgraph "Service Layer"
        FAL_SVC[FAL Service]
        DB_SVC[Database Service]
        FILE_SVC[File Service]
        EMAIL_SVC[Email Service]
    end

    subgraph "External APIs"
        FAL_API[FAL AI API]
        UPLOAD_API[Upload API]
        WEBHOOK[Webhooks]
    end

    ROUTES --> MW
    MW --> AUTH
    ROUTES --> FAL_SVC
    ROUTES --> DB_SVC
    ROUTES --> FILE_SVC
    FAL_SVC --> FAL_API
    FILE_SVC --> UPLOAD_API
    FAL_API --> WEBHOOK
```

---

## 3. Technology Stack

### 3.1 Frontend Technologies

#### Core Framework

```json
{
  "next": "^14.0.0",
  "react": "^18.0.0",
  "typescript": "^5.0.0",
  "tailwindcss": "^3.4.0"
}
```

#### UI Components

```json
{
  "@radix-ui/react-dialog": "^1.0.5",
  "@radix-ui/react-dropdown-menu": "^2.0.6",
  "@radix-ui/react-progress": "^1.0.3",
  "@radix-ui/react-toast": "^1.1.5",
  "lucide-react": "^0.300.0",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.0.0",
  "tailwind-merge": "^2.0.0"
}
```

#### State Management

```json
{
  "@tanstack/react-query": "^5.0.0",
  "zustand": "^4.4.0",
  "react-hook-form": "^7.48.0",
  "@hookform/resolvers": "^3.3.0",
  "zod": "^3.22.0"
}
```

#### FAL AI Integration

```json
{
  "@fal-ai/client": "^0.13.0",
  "@fal-ai/server-proxy": "^0.8.0",
  "@ai-sdk/fal": "^0.1.0"
}
```

### 3.2 Backend Technologies

#### Database & ORM

```json
{
  "prisma": "^5.7.0",
  "@prisma/client": "^5.7.0",
  "postgresql": "^16.0.0"
}
```

#### Authentication

```json
{
  "next-auth": "^4.24.0",
  "@auth/prisma-adapter": "^1.0.0",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.0"
}
```

#### File Handling

```json
{
  "uploadthing": "^6.0.0",
  "sharp": "^0.33.0",
  "ffmpeg": "^0.0.4"
}
```

#### Utilities

```json
{
  "ioredis": "^5.3.0",
  "nodemailer": "^6.9.0",
  "winston": "^3.11.0",
  "rate-limiter-flexible": "^4.0.0"
}
```

### 3.3 Development Tools

#### Build & Development

```json
{
  "eslint": "^8.0.0",
  "prettier": "^3.0.0",
  "husky": "^8.0.0",
  "lint-staged": "^15.0.0",
  "commitizen": "^4.3.0"
}
```

#### Testing

```json
{
  "jest": "^29.0.0",
  "testing-library/react": "^14.0.0",
  "playwright": "^1.40.0",
  "storybook": "^7.6.0"
}
```

---

## 4. Database Design

### 4.1 Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Generation : creates
    User ||--o{ Project : owns
    Project ||--o{ Generation : contains
    Generation ||--o{ GenerationResult : produces
    Generation ||--o{ GenerationLog : logs

    User {
        string id PK
        string email UK
        string name
        string image
        datetime createdAt
        datetime updatedAt
        json preferences
        int creditsUsed
        int creditsLimit
    }

    Project {
        string id PK
        string userId FK
        string name
        string description
        json settings
        datetime createdAt
        datetime updatedAt
        enum status
    }

    Generation {
        string id PK
        string userId FK
        string projectId FK
        string type
        text prompt
        json settings
        json metadata
        enum status
        datetime createdAt
        datetime updatedAt
        datetime completedAt
        int retryCount
    }

    GenerationResult {
        string id PK
        string generationId FK
        string url
        string thumbnailUrl
        json metadata
        int fileSize
        string mimeType
        datetime createdAt
    }

    GenerationLog {
        string id PK
        string generationId FK
        enum level
        text message
        json context
        datetime timestamp
    }
```

### 4.2 Database Schema

#### User Table

```sql
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "image" TEXT,
    "emailVerified" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "preferences" JSONB DEFAULT '{}',
    "creditsUsed" INTEGER NOT NULL DEFAULT 0,
    "creditsLimit" INTEGER NOT NULL DEFAULT 100,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
```

#### Generation Table

```sql
CREATE TABLE "Generation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectId" TEXT,
    "type" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "metadata" JSONB DEFAULT '{}',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,

    CONSTRAINT "Generation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Generation_userId_idx" ON "Generation"("userId");
CREATE INDEX "Generation_status_idx" ON "Generation"("status");
CREATE INDEX "Generation_type_idx" ON "Generation"("type");
CREATE INDEX "Generation_createdAt_idx" ON "Generation"("createdAt");
```

#### Prisma Schema

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  emailVerified DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  preferences   Json      @default("{}")
  creditsUsed   Int       @default(0)
  creditsLimit  Int       @default(100)

  // Relations
  generations   Generation[]
  projects      Project[]
  accounts      Account[]
  sessions      Session[]

  @@map("users")
}

model Generation {
  id          String    @id @default(cuid())
  userId      String
  projectId   String?
  type        GenerationType
  prompt      String
  settings    Json      @default("{}")
  metadata    Json      @default("{}")
  status      GenerationStatus @default(PENDING)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  completedAt DateTime?
  retryCount  Int       @default(0)
  errorMessage String?

  // Relations
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  project     Project?  @relation(fields: [projectId], references: [id], onDelete: SetNull)
  results     GenerationResult[]
  logs        GenerationLog[]

  @@index([userId])
  @@index([status])
  @@index([type])
  @@index([createdAt])
  @@map("generations")
}

model GenerationResult {
  id           String   @id @default(cuid())
  generationId String
  url          String
  thumbnailUrl String?
  metadata     Json     @default("{}")
  fileSize     Int?
  mimeType     String?
  createdAt    DateTime @default(now())

  // Relations
  generation   Generation @relation(fields: [generationId], references: [id], onDelete: Cascade)

  @@index([generationId])
  @@map("generation_results")
}

enum GenerationType {
  TEXT_TO_IMAGE
  TEXT_TO_VIDEO
  IMAGE_TO_VIDEO
  MULTI_IMAGE_TO_VIDEO
  STORYBOARD_SCRIPT
}

enum GenerationStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  CANCELLED
}
```

---

## 5. API Design

### 5.1 RESTful API Endpoints

#### Authentication Endpoints

```typescript
// POST /api/auth/signin
interface SignInRequest {
  email: string
  password: string
}

interface SignInResponse {
  user: User
  accessToken: string
  refreshToken: string
}

// POST /api/auth/signup
interface SignUpRequest {
  email: string
  password: string
  name: string
}
```

#### Generation Endpoints

```typescript
// POST /api/generations
interface CreateGenerationRequest {
  type: GenerationType
  prompt: string
  settings: GenerationSettings
  files?: File[]
}

interface CreateGenerationResponse {
  id: string
  status: GenerationStatus
  estimatedTime?: number
  queuePosition?: number
}

// GET /api/generations/:id
interface GetGenerationResponse {
  id: string
  type: GenerationType
  prompt: string
  status: GenerationStatus
  progress?: number
  results?: GenerationResult[]
  createdAt: string
  completedAt?: string
}

// GET /api/generations/:id/status
interface GetGenerationStatusResponse {
  status: GenerationStatus
  progress?: number
  queuePosition?: number
  estimatedTime?: number
  error?: string
}

// GET /api/generations/:id/stream
// Server-Sent Events for real-time updates
interface GenerationStatusEvent {
  type: 'status' | 'progress' | 'result' | 'error'
  data: {
    status?: GenerationStatus
    progress?: number
    result?: GenerationResult
    error?: string
  }
}
```

#### FAL AI Proxy Endpoints

```typescript
// POST /api/fal/proxy
interface FALProxyRequest {
  targetUrl: string
  method: 'GET' | 'POST'
  headers?: Record<string, string>
  body?: any
}

// POST /api/fal/text-to-image
interface TextToImageRequest {
  prompt: string
  model?: string
  settings?: {
    imageSize?: string
    numImages?: number
    seed?: number
    guidanceScale?: number
  }
}

// POST /api/fal/text-to-video
interface TextToVideoRequest {
  prompt: string
  model?: string
  settings?: {
    duration?: number
    fps?: number
    resolution?: string
    seed?: number
  }
}

// POST /api/fal/image-to-video
interface ImageToVideoRequest {
  prompt: string
  imageUrl: string
  model?: string
  settings?: {
    duration?: number
    motionStrength?: number
  }
}
```

### 5.2 API Route Implementation

#### Generation API Route

```typescript
// app/api/generations/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { falService } from '@/lib/fal'
import { validateGenerationRequest } from '@/lib/validation'

export async function POST(request: NextRequest) {
  try {
    // Authentication
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Request validation
    const body = await request.json()
    const validatedData = validateGenerationRequest(body)

    // Rate limiting
    await rateLimiter.consume(session.user.id)

    // Credit check
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (user.creditsUsed >= user.creditsLimit) {
      return NextResponse.json({ error: 'Credit limit exceeded' }, { status: 429 })
    }

    // Create generation record
    const generation = await prisma.generation.create({
      data: {
        userId: session.user.id,
        type: validatedData.type,
        prompt: validatedData.prompt,
        settings: validatedData.settings,
        status: 'PENDING',
      },
    })

    // Submit to FAL AI
    const falResult = await falService.submit(generation.id, validatedData)

    // Update generation with FAL request ID
    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        metadata: { falRequestId: falResult.requestId },
        status: 'PROCESSING',
      },
    })

    return NextResponse.json({
      id: generation.id,
      status: 'PROCESSING',
      estimatedTime: falResult.estimatedTime,
      queuePosition: falResult.queuePosition,
    })
  } catch (error) {
    console.error('Generation API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  const type = searchParams.get('type')
  const status = searchParams.get('status')

  const where: any = {
    userId: session.user.id,
  }

  if (type) where.type = type
  if (status) where.status = status

  const generations = await prisma.generation.findMany({
    where,
    include: {
      results: true,
    },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  })

  const total = await prisma.generation.count({ where })

  return NextResponse.json({
    generations,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  })
}
```

#### FAL Proxy Route

```typescript
// app/api/fal/proxy/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  return handleProxyRequest(request, 'GET')
}

export async function POST(request: NextRequest) {
  return handleProxyRequest(request, 'POST')
}

async function handleProxyRequest(request: NextRequest, method: 'GET' | 'POST') {
  // Verify authentication
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Extract target URL
  const targetUrl = request.headers.get('x-fal-target-url')
  if (!targetUrl) {
    return NextResponse.json({ error: 'Missing target URL' }, { status: 400 })
  }

  // Validate FAL domain
  const url = new URL(targetUrl)
  if (!url.hostname.endsWith('.fal.ai') && !url.hostname.endsWith('.fal.run')) {
    return NextResponse.json({ error: 'Invalid target domain' }, { status: 412 })
  }

  // Prepare request
  const body = method === 'POST' ? await request.json() : undefined
  const headers = {
    Authorization: `Key ${process.env.FAL_KEY}`,
    'Content-Type': 'application/json',
    'User-Agent': 'FAL-Platform-Proxy/1.0',
  }

  try {
    // Forward request to FAL
    const response = await fetch(targetUrl, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })

    const data = await response.json()

    // Return response with same status
    return NextResponse.json(data, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  } catch (error) {
    console.error('FAL proxy error:', error)
    return NextResponse.json({ error: 'Proxy request failed' }, { status: 500 })
  }
}
```

---

## 6. Security Architecture

### 6.1 Security Layers

#### Authentication & Authorization

```typescript
// lib/auth.ts
import NextAuth, { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.password) {
          return null
        }

        const isValid = await bcrypt.compare(credentials.password, user.password)

        if (!isValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
    signUp: '/auth/signup',
  },
}

export const { handlers, auth, signIn, signOut } = NextAuth(authOptions)
```

#### Rate Limiting

```typescript
// lib/rate-limiter.ts
import { RateLimiterRedis } from 'rate-limiter-flexible'
import { redis } from './redis'

// Different rate limits for different operations
export const rateLimiters = {
  generation: new RateLimiterRedis({
    storeClient: redis,
    keyPrefix: 'rl_gen',
    points: 10, // Number of generations
    duration: 3600, // Per hour
  }),

  upload: new RateLimiterRedis({
    storeClient: redis,
    keyPrefix: 'rl_upload',
    points: 20, // Number of uploads
    duration: 3600, // Per hour
  }),

  api: new RateLimiterRedis({
    storeClient: redis,
    keyPrefix: 'rl_api',
    points: 100, // Number of API calls
    duration: 3600, // Per hour
  }),
}

export async function checkRateLimit(type: keyof typeof rateLimiters, userId: string) {
  try {
    await rateLimiters[type].consume(userId)
    return { allowed: true }
  } catch (rejRes) {
    return {
      allowed: false,
      resetTime: rejRes.msBeforeNext,
      totalHits: rejRes.totalHits,
      remainingPoints: rejRes.remainingPoints,
    }
  }
}
```

#### Input Validation & Sanitization

```typescript
// lib/validation.ts
import { z } from 'zod'

export const GenerationRequestSchema = z.object({
  type: z.enum([
    'TEXT_TO_IMAGE',
    'TEXT_TO_VIDEO',
    'IMAGE_TO_VIDEO',
    'MULTI_IMAGE_TO_VIDEO',
    'STORYBOARD_SCRIPT',
  ]),
  prompt: z
    .string()
    .min(1, 'Prompt is required')
    .max(2000, 'Prompt too long')
    .refine(val => !containsProfanity(val), 'Prompt contains inappropriate content'),
  settings: z
    .object({
      model: z.string().optional(),
      imageSize: z.string().optional(),
      duration: z.number().min(1).max(30).optional(),
      quality: z.enum(['SD', 'HD', '4K']).optional(),
      seed: z.number().optional(),
    })
    .optional(),
})

export function validateGenerationRequest(data: unknown) {
  return GenerationRequestSchema.parse(data)
}

// Content safety
function containsProfanity(text: string): boolean {
  const profanityList = ['...']
  return profanityList.some(word => text.toLowerCase().includes(word.toLowerCase()))
}

// SQL injection prevention (handled by Prisma)
// XSS prevention
export function sanitizeHtml(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}
```

#### Content Security Policy

```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const response = NextResponse.next()

  // Security headers
  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://vercel.live",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https: blob:",
      "font-src 'self' https://fonts.gstatic.com",
      "connect-src 'self' https://*.fal.ai https://*.fal.run wss://ws.pusher.com",
      "media-src 'self' https: blob:",
      "frame-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      'upgrade-insecure-requests',
    ].join('; ')
  )

  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```

### 6.2 API Security

#### Environment Variables Security

```bash
# .env.local (never commit to git)
DATABASE_URL="postgresql://user:password@localhost:5432/fal_platform"
FAL_KEY="your-fal-api-key-here"
NEXTAUTH_SECRET="your-super-secret-jwt-secret"
NEXTAUTH_URL="http://localhost:3000"
REDIS_URL="redis://localhost:6379"
UPLOADTHING_SECRET="your-uploadthing-secret"
UPLOADTHING_APP_ID="your-uploadthing-app-id"
```

#### API Key Management

```typescript
// lib/config.ts
export const config = {
  fal: {
    apiKey: process.env.FAL_KEY,
    baseUrl: 'https://fal.run/fal-ai',
    timeout: 120000,
    retries: 3,
  },
  database: {
    url: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production',
  },
  auth: {
    secret: process.env.NEXTAUTH_SECRET,
    url: process.env.NEXTAUTH_URL,
  },
}

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL', 'FAL_KEY', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL']

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`)
  }
}
```

#### Webhook Security

```typescript
// app/api/webhooks/fal/route.ts
import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('x-fal-signature')

  // Verify webhook signature
  if (!verifyWebhookSignature(body, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const payload = JSON.parse(body)

  try {
    await handleWebhookEvent(payload)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

function verifyWebhookSignature(body: string, signature: string): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', process.env.FAL_WEBHOOK_SECRET!)
    .update(body)
    .digest('hex')

  return crypto.timingSafeEqual(
    Buffer.from(signature || '', 'hex'),
    Buffer.from(expectedSignature, 'hex')
  )
}
```

---

## 7. Performance Architecture

### 7.1 Caching Strategy

#### Multi-Level Caching

```typescript
// lib/cache.ts
import { Redis } from 'ioredis'

export class CacheManager {
  private redis: Redis

  constructor() {
    this.redis = new Redis(process.env.REDIS_URL!)
  }

  // L1: Memory cache (for frequently accessed data)
  private memoryCache = new Map<string, { data: any; expires: number }>()

  // L2: Redis cache (for shared data across instances)
  async get<T>(key: string): Promise<T | null> {
    // Check memory cache first
    const memCached = this.memoryCache.get(key)
    if (memCached && memCached.expires > Date.now()) {
      return memCached.data
    }

    // Check Redis cache
    const cached = await this.redis.get(key)
    if (cached) {
      const data = JSON.parse(cached)
      // Populate memory cache
      this.memoryCache.set(key, {
        data,
        expires: Date.now() + 60000, // 1 minute
      })
      return data
    }

    return null
  }

  async set(key: string, data: any, ttl: number = 3600): Promise<void> {
    // Set in Redis
    await this.redis.setex(key, ttl, JSON.stringify(data))

    // Set in memory cache
    this.memoryCache.set(key, {
      data,
      expires: Date.now() + Math.min(ttl * 1000, 300000), // Max 5 minutes
    })
  }

  async invalidate(pattern: string): Promise<void> {
    // Clear Redis
    const keys = await this.redis.keys(pattern)
    if (keys.length > 0) {
      await this.redis.del(...keys)
    }

    // Clear memory cache
    for (const key of this.memoryCache.keys()) {
      if (key.match(pattern)) {
        this.memoryCache.delete(key)
      }
    }
  }
}

export const cache = new CacheManager()
```

#### Next.js Caching Configuration

```typescript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'bcryptjs'],
  },
  images: {
    domains: ['fal.media', 'storage.googleapis.com'],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 3600,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  headers: async () => [
    {
      source: '/api/(.*)',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=3600, s-maxage=3600',
        },
      ],
    },
    {
      source: '/(.*)',
      headers: [
        {
          key: 'X-DNS-Prefetch-Control',
          value: 'on',
        },
      ],
    },
  ],
}

module.exports = nextConfig
```

### 7.2 Database Optimization

#### Query Optimization

```typescript
// lib/db/optimized-queries.ts
import { prisma } from '@/lib/prisma'

export class OptimizedQueries {
  // Optimized user generations with pagination
  static async getUserGenerations(
    userId: string,
    page: number = 1,
    limit: number = 10,
    filters?: {
      type?: string
      status?: string
      search?: string
    }
  ) {
    const offset = (page - 1) * limit

    // Build where clause
    const where: any = { userId }
    if (filters?.type) where.type = filters.type
    if (filters?.status) where.status = filters.status
    if (filters?.search) {
      where.prompt = {
        contains: filters.search,
        mode: 'insensitive',
      }
    }

    // Use parallel queries for better performance
    const [generations, total] = await Promise.all([
      prisma.generation.findMany({
        where,
        include: {
          results: {
            select: {
              id: true,
              url: true,
              thumbnailUrl: true,
              metadata: true,
            },
          },
          _count: {
            select: { results: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      prisma.generation.count({ where }),
    ])

    return {
      generations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    }
  }

  // Optimized generation details with all relations
  static async getGenerationDetails(id: string, userId: string) {
    return prisma.generation.findFirst({
      where: { id, userId },
      include: {
        results: true,
        logs: {
          orderBy: { timestamp: 'asc' },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })
  }

  // Bulk operations for better performance
  static async createGenerationBatch(
    userId: string,
    generations: Array<{
      type: string
      prompt: string
      settings: any
    }>
  ) {
    return prisma.generation.createMany({
      data: generations.map(gen => ({
        ...gen,
        userId,
        status: 'PENDING',
      })),
    })
  }
}
```

#### Database Indexes

```sql
-- Performance indexes
CREATE INDEX CONCURRENTLY idx_generations_user_status ON generations(user_id, status);
CREATE INDEX CONCURRENTLY idx_generations_user_type ON generations(user_id, type);
CREATE INDEX CONCURRENTLY idx_generations_created_at_desc ON generations(created_at DESC);
CREATE INDEX CONCURRENTLY idx_generation_results_generation_id ON generation_results(generation_id);

-- Composite indexes for common queries
CREATE INDEX CONCURRENTLY idx_generations_user_status_created ON generations(user_id, status, created_at DESC);
CREATE INDEX CONCURRENTLY idx_generations_search ON generations USING gin(to_tsvector('english', prompt));

-- Partial indexes for active records
CREATE INDEX CONCURRENTLY idx_active_generations ON generations(user_id, created_at DESC)
WHERE status IN ('PENDING', 'PROCESSING');
```

### 7.3 Frontend Performance

#### Code Splitting Strategy

```typescript
// lib/dynamic-imports.ts
import dynamic from 'next/dynamic';

// Feature-based code splitting
export const TextToImageGenerator = dynamic(
  () => import('@/components/features/TextToImage'),
  {
    loading: () => <GenerationSkeleton />,
    ssr: false
  }
);

export const VideoPlayer = dynamic(
  () => import('@/components/ui/VideoPlayer'),
  {
    loading: () => <VideoSkeleton />,
    ssr: false
  }
);

export const AdvancedSettings = dynamic(
  () => import('@/components/features/AdvancedSettings'),
  {
    loading: () => <SettingsSkeleton />
  }
);

// Bundle size optimization
export const HeavyLibraries = {
  ChartJS: dynamic(() => import('chart.js'), { ssr: false }),
  ThreeJS: dynamic(() => import('three'), { ssr: false }),
  VideoEditor: dynamic(() => import('@/components/VideoEditor'), { ssr: false })
};
```

#### React Query Configuration

```typescript
// lib/react-query.ts
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount, error: any) => {
        if (error?.status === 404) return false
        return failureCount < 3
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: 1,
      retryDelay: 1000,
    },
  },
})

// Prefetching strategy
export function prefetchUserData(userId: string) {
  queryClient.prefetchQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
    staleTime: 10 * 60 * 1000, // 10 minutes
  })

  queryClient.prefetchQuery({
    queryKey: ['generations', userId, { page: 1, limit: 10 }],
    queryFn: () => fetchUserGenerations(userId, 1, 10),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}
```

#### Image Optimization

```typescript
// components/ui/OptimizedImage.tsx
import Image from 'next/image';
import { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
      )}
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className={`transition-opacity duration-300 ${
          isLoading ? 'opacity-0' : 'opacity-100'
        }`}
        onLoadingComplete={() => setIsLoading(false)}
        placeholder="blur"
        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    </div>
  );
}
```

---

## 8. Error Handling & Monitoring

### 8.1 Error Handling Strategy

#### Global Error Boundary

```typescript
// components/ErrorBoundary.tsx
'use client';

import React, { ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error boundary caught an error:', error, errorInfo);

    // Report to error tracking service
    if (typeof window !== 'undefined') {
      window.reportError?.(error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Something went wrong
          </h2>
          <p className="text-gray-600 mb-6 text-center max-w-md">
            We're sorry, but something unexpected happened. Please try refreshing
            the page or contact support if the problem persists.
          </p>
          <Button
            onClick={() => window.location.reload()}
            variant="primary"
          >
            Refresh Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

#### API Error Handling

```typescript
// lib/api-client.ts
import { toast } from '@/components/ui/Toast'

export class APIError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message)
    this.name = 'APIError'
  }
}

export async function apiCall<T>(url: string, options: RequestInit = {}): Promise<T> {
  const defaultHeaders = {
    'Content-Type': 'application/json',
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))

      throw new APIError(
        response.status,
        errorData.code || 'UNKNOWN_ERROR',
        errorData.message || 'An unexpected error occurred',
        errorData.details
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof APIError) {
      // Handle specific API errors
      handleAPIError(error)
      throw error
    }

    // Network or other errors
    const networkError = new APIError(0, 'NETWORK_ERROR', 'Network connection failed')
    handleAPIError(networkError)
    throw networkError
  }
}

function handleAPIError(error: APIError) {
  switch (error.status) {
    case 401:
      toast.error('Please sign in to continue')
      // Redirect to login
      window.location.href = '/auth/signin'
      break

    case 403:
      toast.error("You don't have permission for this action")
      break

    case 404:
      toast.error('Resource not found')
      break

    case 429:
      toast.error('Too many requests. Please try again later.')
      break

    case 500:
      toast.error('Server error. Please try again.')
      break

    default:
      toast.error(error.message || 'An unexpected error occurred')
  }
}
```

### 8.2 Logging & Monitoring

#### Structured Logging

```typescript
// lib/logger.ts
import winston from 'winston'

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: {
    service: 'fal-platform',
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
})

if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  )
}

export { logger }

// Usage examples
export const log = {
  info: (message: string, meta?: any) => logger.info(message, meta),
  error: (message: string, error?: Error, meta?: any) =>
    logger.error(message, { error: error?.stack, ...meta }),
  warn: (message: string, meta?: any) => logger.warn(message, meta),
  debug: (message: string, meta?: any) => logger.debug(message, meta),

  // Specific log types
  generation: {
    started: (generationId: string, userId: string, type: string) =>
      logger.info('Generation started', { generationId, userId, type }),
    completed: (generationId: string, duration: number) =>
      logger.info('Generation completed', { generationId, duration }),
    failed: (generationId: string, error: string) =>
      logger.error('Generation failed', { generationId, error }),
  },

  api: {
    request: (method: string, url: string, userId?: string) =>
      logger.info('API request', { method, url, userId }),
    error: (method: string, url: string, error: Error, userId?: string) =>
      logger.error('API error', { method, url, error: error.stack, userId }),
  },
}
```

#### Performance Monitoring

```typescript
// lib/performance.ts
export class PerformanceMonitor {
  private static instance: PerformanceMonitor

  static getInstance() {
    if (!this.instance) {
      this.instance = new PerformanceMonitor()
    }
    return this.instance
  }

  // Track API response times
  trackAPICall(endpoint: string, duration: number, status: number) {
    const metric = {
      type: 'api_call',
      endpoint,
      duration,
      status,
      timestamp: Date.now(),
    }

    this.sendMetric(metric)
  }

  // Track generation times
  trackGeneration(type: string, duration: number, success: boolean) {
    const metric = {
      type: 'generation',
      generationType: type,
      duration,
      success,
      timestamp: Date.now(),
    }

    this.sendMetric(metric)
  }

  // Track user interactions
  trackInteraction(action: string, component: string) {
    const metric = {
      type: 'interaction',
      action,
      component,
      timestamp: Date.now(),
    }

    this.sendMetric(metric)
  }

  private sendMetric(metric: any) {
    // Send to analytics service
    if (typeof window !== 'undefined') {
      // Client-side analytics
      if (window.gtag) {
        window.gtag('event', metric.type, metric)
      }
    } else {
      // Server-side logging
      log.info('Performance metric', metric)
    }
  }
}

export const perf = PerformanceMonitor.getInstance()
```

#### Health Checks

```typescript
// app/api/health/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { redis } from '@/lib/redis'

export async function GET() {
  const checks = {
    timestamp: new Date().toISOString(),
    status: 'healthy',
    checks: {},
  }

  try {
    // Database check
    await prisma.$queryRaw`SELECT 1`
    checks.checks.database = { status: 'healthy' }
  } catch (error) {
    checks.checks.database = {
      status: 'unhealthy',
      error: error.message,
    }
    checks.status = 'unhealthy'
  }

  try {
    // Redis check
    await redis.ping()
    checks.checks.redis = { status: 'healthy' }
  } catch (error) {
    checks.checks.redis = {
      status: 'unhealthy',
      error: error.message,
    }
    checks.status = 'unhealthy'
  }

  try {
    // FAL API check
    const response = await fetch('https://fal.run/fal-ai/health', {
      method: 'GET',
      headers: {
        Authorization: `Key ${process.env.FAL_KEY}`,
      },
    })

    checks.checks.fal = {
      status: response.ok ? 'healthy' : 'unhealthy',
      responseTime: Date.now() - performance.now(),
    }
  } catch (error) {
    checks.checks.fal = {
      status: 'unhealthy',
      error: error.message,
    }
    checks.status = 'unhealthy'
  }

  const statusCode = checks.status === 'healthy' ? 200 : 503
  return NextResponse.json(checks, { status: statusCode })
}
```

---

## 9. Deployment Architecture

### 9.1 Vercel Deployment Configuration

#### Vercel Configuration

```json
{
  "version": 2,
  "build": {
    "env": {
      "NEXT_TELEMETRY_DISABLED": "1"
    }
  },
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 300
    }
  },
  "regions": ["iad1", "sfo1"],
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, s-maxage=3600"
        }
      ]
    }
  ],
  "redirects": [
    {
      "source": "/docs",
      "destination": "/documentation",
      "permanent": true
    }
  ],
  "rewrites": [
    {
      "source": "/api/proxy/:path*",
      "destination": "/api/fal/proxy/:path*"
    }
  ]
}
```

#### Environment Configuration

```bash
# Production Environment Variables
DATABASE_URL="postgresql://user:pass@prod-db.com:5432/fal_platform?sslmode=require"
FAL_KEY="production-fal-key"
NEXTAUTH_SECRET="production-secret"
NEXTAUTH_URL="https://yourdomain.com"
REDIS_URL="rediss://user:pass@prod-redis.com:6380"
UPLOADTHING_SECRET="production-uploadthing-secret"
UPLOADTHING_APP_ID="production-app-id"

# Optional: Analytics & Monitoring
GOOGLE_ANALYTICS_ID="G-XXXXXXXXXX"
SENTRY_DSN="https://xxx@sentry.io/xxx"
VERCEL_ANALYTICS="1"
```

### 9.2 CI/CD Pipeline

#### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main]

env:
  VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
  VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run type check
        run: npm run type-check

      - name: Run linting
        run: npm run lint

      - name: Run tests
        run: npm run test
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test

      - name: Run build
        run: npm run build

  deploy-staging:
    if: github.ref == 'refs/heads/staging'
    needs: test
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Install Vercel CLI
        run: npm install --global vercel@latest

      - name: Pull Vercel Environment Information
        run: vercel pull --yes --environment=preview --token=${{ secrets.VERCEL_TOKEN }}

      - name: Build Project Artifacts
        run: vercel build --token=${{ secrets.VERCEL_TOKEN }}

      - name: Deploy Project Artifacts to Vercel
        run: vercel deploy --prebuilt --token=${{ secrets.VERCEL_TOKEN }}

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Install Vercel CLI
        run: npm install --global vercel@latest

      - name: Pull Vercel Environment Information
        run: vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}

      - name: Build Project Artifacts
        run: vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}

      - name: Deploy Project Artifacts to Vercel
        run: vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }}
```

### 9.3 Database Migration Strategy

#### Prisma Migration Workflow

```bash
# Development migrations
npx prisma migrate dev --name add_generation_metadata

# Production migrations
npx prisma migrate deploy

# Reset development database
npx prisma migrate reset
```

#### Migration Scripts

```typescript
// scripts/migrate.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrate() {
  try {
    console.log('Starting database migration...')

    // Run pending migrations
    await prisma.$executeRaw`
      SELECT pg_advisory_lock(123456789);
    `

    // Custom migration logic if needed
    await customMigrations()

    console.log('Migration completed successfully')
  } catch (error) {
    console.error('Migration failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

async function customMigrations() {
  // Add custom migration logic here
  // Example: data transformations, index creation, etc.
}

migrate()
```

---

## 10. Monitoring & Analytics

### 10.1 Application Monitoring

#### Error Tracking (Sentry)

```typescript
// lib/sentry.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,

  // Performance monitoring
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  // Session replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // Filter sensitive data
  beforeSend(event, hint) {
    // Remove sensitive information
    if (event.request) {
      delete event.request.headers?.authorization
      delete event.request.headers?.cookie
    }

    return event
  },
})

// Custom error reporting
export function reportError(error: Error, context?: any) {
  Sentry.withScope(scope => {
    if (context) {
      scope.setContext('additional', context)
    }
    Sentry.captureException(error)
  })
}
```

#### Analytics Integration

```typescript
// lib/analytics.ts
interface AnalyticsEvent {
  action: string
  category: string
  label?: string
  value?: number
  userId?: string
}

export class Analytics {
  private static instance: Analytics

  static getInstance() {
    if (!this.instance) {
      this.instance = new Analytics()
    }
    return this.instance
  }

  // Track user events
  track(event: AnalyticsEvent) {
    if (typeof window !== 'undefined') {
      // Google Analytics
      if (window.gtag) {
        window.gtag('event', event.action, {
          event_category: event.category,
          event_label: event.label,
          value: event.value,
          user_id: event.userId,
        })
      }

      // Custom analytics
      this.sendToCustomEndpoint(event)
    }
  }

  // Track page views
  pageView(url: string, title: string) {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', process.env.NEXT_PUBLIC_GA_ID!, {
        page_title: title,
        page_location: url,
      })
    }
  }

  // Track generation events
  trackGeneration(type: string, success: boolean, duration?: number) {
    this.track({
      action: 'generation',
      category: 'ai_generation',
      label: type,
      value: duration,
    })

    if (success) {
      this.track({
        action: 'generation_success',
        category: 'ai_generation',
        label: type,
      })
    } else {
      this.track({
        action: 'generation_failure',
        category: 'ai_generation',
        label: type,
      })
    }
  }

  private sendToCustomEndpoint(event: AnalyticsEvent) {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    }).catch(console.error)
  }
}

export const analytics = Analytics.getInstance()
```

### 10.2 Business Metrics

#### Key Performance Indicators

```typescript
// lib/metrics.ts
export interface BusinessMetrics {
  // User metrics
  totalUsers: number
  activeUsers: number
  newUsers: number
  retentionRate: number

  // Generation metrics
  totalGenerations: number
  successfulGenerations: number
  failedGenerations: number
  averageGenerationTime: number

  // Revenue metrics
  totalCreditsUsed: number
  averageCreditsPerUser: number
  conversionRate: number

  // Technical metrics
  apiResponseTime: number
  errorRate: number
  uptime: number
}

export class MetricsCollector {
  async collectDailyMetrics(): Promise<BusinessMetrics> {
    const [userMetrics, generationMetrics, creditMetrics, technicalMetrics] = await Promise.all([
      this.getUserMetrics(),
      this.getGenerationMetrics(),
      this.getCreditMetrics(),
      this.getTechnicalMetrics(),
    ])

    return {
      ...userMetrics,
      ...generationMetrics,
      ...creditMetrics,
      ...technicalMetrics,
    }
  }

  private async getUserMetrics() {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

    const [total, today_new, active_weekly] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: { createdAt: { gte: today } },
      }),
      prisma.user.count({
        where: {
          generations: {
            some: { createdAt: { gte: lastWeek } },
          },
        },
      }),
    ])

    return {
      totalUsers: total,
      newUsers: today_new,
      activeUsers: active_weekly,
      retentionRate: total > 0 ? (active_weekly / total) * 100 : 0,
    }
  }

  private async getGenerationMetrics() {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [total, successful, failed, avgTime] = await Promise.all([
      prisma.generation.count({
        where: { createdAt: { gte: today } },
      }),
      prisma.generation.count({
        where: {
          createdAt: { gte: today },
          status: 'COMPLETED',
        },
      }),
      prisma.generation.count({
        where: {
          createdAt: { gte: today },
          status: 'FAILED',
        },
      }),
      this.getAverageGenerationTime(),
    ])

    return {
      totalGenerations: total,
      successfulGenerations: successful,
      failedGenerations: failed,
      averageGenerationTime: avgTime,
    }
  }

  private async getAverageGenerationTime(): Promise<number> {
    const result = await prisma.generation.aggregate({
      where: {
        status: 'COMPLETED',
        completedAt: { not: null },
      },
      _avg: {
        // Calculate duration from created to completed
        // This would need a computed field or raw query
      },
    })

    return result._avg || 0
  }
}
```

---

## 11. Future Architecture Considerations

### 11.1 Scalability Roadmap

#### Microservices Architecture

```typescript
// Future: Microservices breakdown
interface MicroserviceArchitecture {
  services: {
    userService: 'Handles authentication, user management'
    generationService: 'Manages AI generation requests'
    fileService: 'Handles file uploads and storage'
    notificationService: 'Manages real-time notifications'
    analyticsService: 'Collects and processes metrics'
  }

  communication: {
    synchronous: 'REST APIs, GraphQL'
    asynchronous: 'Message queues (Redis, RabbitMQ)'
    realtime: 'WebSockets, Server-Sent Events'
  }

  dataStores: {
    userService: 'PostgreSQL'
    generationService: 'PostgreSQL + Redis'
    fileService: 'S3-compatible storage'
    analyticsService: 'Time-series DB (InfluxDB)'
  }
}
```

#### Event-Driven Architecture

```typescript
// Future: Event-driven system
interface EventSystem {
  events: {
    'user.registered': UserRegisteredEvent
    'generation.started': GenerationStartedEvent
    'generation.completed': GenerationCompletedEvent
    'generation.failed': GenerationFailedEvent
    'credit.consumed': CreditConsumedEvent
  }

  handlers: {
    onUserRegistered: 'Send welcome email, setup defaults'
    onGenerationCompleted: 'Update UI, send notification, update credits'
    onGenerationFailed: 'Retry logic, error notification'
  }

  infrastructure: {
    eventBus: 'Redis Streams or Apache Kafka'
    eventStore: 'EventStore or custom implementation'
    eventProcessing: 'Background workers'
  }
}
```

### 11.2 Advanced Features

#### Real-time Collaboration

```typescript
// Future: Collaborative features
interface CollaborationSystem {
  realtime: {
    socketServer: 'Socket.IO or WebSocket server'
    presenceSystem: "Show who's online"
    cursorTracking: 'Real-time cursor positions'
    commentSystem: 'Collaborative comments'
  }

  conflictResolution: {
    operationalTransform: 'For text editing'
    lastWriteWins: 'For simple properties'
    mergingStrategies: 'For complex objects'
  }

  permissions: {
    projectOwner: 'Full control'
    collaborator: 'Edit permissions'
    viewer: 'Read-only access'
  }
}
```

#### AI-Powered Features

```typescript
// Future: Advanced AI features
interface AIFeatures {
  smartPrompting: {
    autoComplete: 'Intelligent prompt completion'
    promptOptimization: 'Improve prompt effectiveness'
    styleTransfer: 'Apply artistic styles'
  }

  contentAnalysis: {
    qualityScoring: 'Rate generation quality'
    similarityDetection: 'Find similar content'
    contentModeration: 'Automated safety checks'
  }

  personalization: {
    stylePreferences: 'Learn user preferences'
    recommendedPrompts: 'Suggest relevant prompts'
    adaptiveUI: 'Customize interface based on usage'
  }
}
```

---

## Conclusion

This technical architecture document provides a comprehensive foundation for building a scalable, secure, and performant FAL AI Video Generation Platform. The architecture emphasizes:

### Key Strengths

1. **Security**: API keys protected, comprehensive input validation
2. **Performance**: Multi-level caching, optimized queries, code splitting
3. **Scalability**: Serverless architecture, database optimization
4. **Reliability**: Error handling, monitoring, health checks
5. **Maintainability**: Clean architecture, TypeScript, documentation

### Implementation Priorities

1. **Core Infrastructure**: Database, authentication, FAL integration
2. **Security Layer**: Input validation, rate limiting, content filtering
3. **Performance Optimization**: Caching, query optimization, asset optimization
4. **Monitoring Setup**: Logging, error tracking, analytics
5. **Deployment Pipeline**: CI/CD, environment management

This architecture supports the platform's growth from MVP to enterprise-scale while maintaining code quality and user experience standards.
