import AppLayout from '@/components/AppLayout'
import { sql, initializeDatabase } from '@/lib/db'
import { Package, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

async function getStats() {
  try {
    await initializeDatabase()
    const { rows: products } = await sql`SELECT COUNT(*) as count, SUM(quantity) as total_qty FROM products`
    const { rows: sales } = await sql`SELECT COUNT(*) as count, COALESCE(SUM(total_amount),0) as revenue FROM sales WHERE sold_at > NOW() - INTERVAL '30 days'`
    const { rows: lowStock } = await sql`SELECT * FROM products WHERE quantity <= 5 ORDER BY quantity ASC LIMIT 5`
    const { rows: recentSales } = await sql`SELECT * FROM sales ORDER BY sold_at DESC LIMIT 5`
    return {
      productCount: products[0].count,
      totalQty: products[0].total_qty || 0,
      salesCount: sales[0].count,
      revenue: parseFloat(sales[0].revenue).toFixed(2),
      lowStock,
      recentSales,
    }
  } catch {
    return { productCount: 0, totalQty: 0, salesCount: 0, revenue: '0.00', lowStock: [], recentSales: [] }
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const statCards = [
    { label: 'Total Products', value: stats.productCount, icon: Package, color: '#4ade80' },
    { label: 'Items in Stock', value: stats.totalQty, icon: Package, color: '#60a5fa' },
    { label: 'Sales (30 days)', value: stats.salesCount, icon: ShoppingCart, color: '#f472b6' },
    { label: 'Revenue (30 days)', value: `LKR ${stats.revenue}`, icon: TrendingUp, color: '#fbbf24' },
  ]

  return (
    <AppLayout>
      <div className="fade-in">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Welcome back. Here's what's happening in your store.
          </p>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {statCards.map((s, i) => (
            <div key={i} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `${s.color}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <s.icon size={22} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{s.label}</div>
                <div className="font-display" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Low Stock Warning */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <AlertTriangle size={18} color="var(--warning)" />
              <h2 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Low Stock Alerts</h2>
            </div>
            {stats.lowStock.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>All products are well stocked ✓</p>
            ) : (
              <div>
                {(stats.lowStock as {name: string, quantity: number, sku: string}[]).map((p) => (
                  <div key={p.sku} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '0.5rem 0', borderBottom: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: '0.9rem' }}>{p.name}</span>
                    <span className={`badge ${p.quantity === 0 ? 'badge-red' : 'badge-yellow'}`}>
                      {p.quantity} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Sales */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Recent Sales</h2>
              <Link href="/sales" style={{ fontSize: '0.8rem', color: 'var(--accent)', textDecoration: 'none' }}>View all →</Link>
            </div>
            {stats.recentSales.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No sales yet. <Link href="/pos" style={{ color: 'var(--accent)' }}>Make your first sale →</Link></p>
            ) : (
              <div>
                {(stats.recentSales as {product_name: string, total_amount: string, sold_at: string, quantity_sold: number}[]).map((s, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '0.5rem 0', borderBottom: '1px solid var(--border)',
                  }}>
                    <div>
                      <div style={{ fontSize: '0.88rem' }}>{s.product_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty: {s.quantity_sold}</div>
                    </div>
                    <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.9rem' }}>
                      LKR {parseFloat(s.total_amount).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
          <Link href="/pos" className="btn btn-primary">
            <ShoppingCart size={16} /> New Sale
          </Link>
          <Link href="/inventory" className="btn btn-secondary">
            <Package size={16} /> Manage Inventory
          </Link>
        </div>
      </div>
    </AppLayout>
  )
}
