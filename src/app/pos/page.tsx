import AppLayout from '@/components/AppLayout'
import POSClient from './POSClient'
import { sql, initializeDatabase } from '@/lib/db'

async function getProducts() {
  try {
    await initializeDatabase()
    const { rows } = await sql`SELECT * FROM products WHERE quantity > 0 ORDER BY name ASC`
    return rows
  } catch {
    return []
  }
}

export default async function POSPage() {
  const products = await getProducts()
  return (
    <AppLayout>
      <POSClient initialProducts={products} />
    </AppLayout>
  )
}
