import { NextResponse } from 'next/server'

import { getAllCategories } from '@/lib/actions/product.actions'

export async function GET() {
  try {
    const categories =
      await getAllCategories()

    return NextResponse.json(categories)
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        error: 'Failed to load categories',
      },
      {
        status: 500,
      }
    )
  }
}