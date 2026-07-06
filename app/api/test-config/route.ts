import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const config = await prisma.eventConfig.findFirst()
  return NextResponse.json(config)
}
