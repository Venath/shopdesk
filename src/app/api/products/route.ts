import { NextResponse } from 'next/server'
import { sql, initializeDatabase } from '@/lib/db'

export async function GET() {
  try {
    await initializeDatabase()
    const { rows } = await sql`
      SELECT * FROM products ORDER BY created_at DESC
    `
    return NextResponse.json({ products: rows })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    await initializeDatabase()
    const body = await req.json()
    const { name, sku, price, quantity, category, description } = body

    if (!name || !sku || price == null || quantity == null) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const { rows } = await sql`
      INSERT INTO products (name, sku, price, quantity, category, description)
      VALUES (${name}, ${sku}, ${price}, ${quantity}, ${category || null}, ${description || null})
      RETURNING *
    `
    return NextResponse.json({ product: rows[0] }, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (message.includes('unique')) {
      return NextResponse.json({ error: 'SKU already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
