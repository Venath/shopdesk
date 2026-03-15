import { NextResponse } from 'next/server'
import { sql, initializeDatabase } from '@/lib/db'

export async function GET() {
  try {
    await initializeDatabase()
    const { rows } = await sql`
      SELECT * FROM sales ORDER BY sold_at DESC LIMIT 200
    `
    return NextResponse.json({ sales: rows })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch sales' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    await initializeDatabase()
    const body = await req.json()
    const { product_id, quantity_sold, amount_received } = body

    if (!product_id || !quantity_sold || amount_received == null) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Fetch product
    const { rows: productRows } = await sql`
      SELECT * FROM products WHERE id=${product_id}
    `
    if (productRows.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const product = productRows[0]

    if (product.quantity < quantity_sold) {
      return NextResponse.json({ error: `Only ${product.quantity} units in stock` }, { status: 400 })
    }

    const total_amount = parseFloat(product.price) * quantity_sold
    const change_given = parseFloat(amount_received) - total_amount

    if (change_given < 0) {
      return NextResponse.json({ error: 'Amount received is less than total' }, { status: 400 })
    }

    // Record sale
    const { rows: saleRows } = await sql`
      INSERT INTO sales (product_id, product_name, quantity_sold, unit_price, total_amount, amount_received, change_given)
      VALUES (${product_id}, ${product.name}, ${quantity_sold}, ${product.price}, ${total_amount}, ${amount_received}, ${change_given})
      RETURNING *
    `

    // Deduct inventory
    await sql`
      UPDATE products SET quantity = quantity - ${quantity_sold}, updated_at=NOW() WHERE id=${product_id}
    `

    return NextResponse.json({
      sale: saleRows[0],
      change_given,
      total_amount,
      product_name: product.name,
    }, { status: 201 })

  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to process sale' }, { status: 500 })
  }
}
