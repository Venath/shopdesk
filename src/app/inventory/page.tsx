import AppLayout from '@/components/AppLayout'
import InventoryClient from './InventoryClient'
import { sql, initializeDatabase } from '@/lib/db'

async function getProducts() {
  try {
    await initializeDatabase()
    const { rows } = await sql`SELECT * FROM products ORDER BY created_at DESC`
    return rows
  } catch {
    return []
  }
}

export default async function InventoryPage() {
  const products = await getProducts()
  return (
    <AppLayout>
      <InventoryClient initialProducts={products} />
    </AppLayout>
  )
}
