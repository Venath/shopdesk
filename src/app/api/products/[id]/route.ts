import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const { name, sku, price, quantity, category, description } = body
    const id = params.id

    const { rows } = await sql`
      UPDATE products
      SET name=${name}, sku=${sku}, price=${price}, quantity=${quantity},
          category=${category || null}, description=${description || null},
          updated_at=NOW()
      WHERE id=${id}
      RETURNING *
    `
    if (rows.length === 0) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    return NextResponse.json({ product: rows[0] })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const { rows } = await sql`
      DELETE FROM products WHERE id=${params.id} RETURNING id
    `
    if (rows.length === 0) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  }
}
