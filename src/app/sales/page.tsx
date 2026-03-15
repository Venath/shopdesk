import AppLayout from '@/components/AppLayout'
import { sql, initializeDatabase } from '@/lib/db'
import { BarChart2 } from 'lucide-react'

async function getSales() {
  try {
    await initializeDatabase()
    const { rows: sales } = await sql`SELECT * FROM sales ORDER BY sold_at DESC LIMIT 500`
    const { rows: totals } = await sql`SELECT COALESCE(SUM(total_amount),0) as total, COUNT(*) as count FROM sales`
    const { rows: today } = await sql`
      SELECT COALESCE(SUM(total_amount),0) as total, COUNT(*) as count
      FROM sales WHERE sold_at >= CURRENT_DATE
    `
    return { sales, totals: totals[0], today: today[0] }
  } catch {
    return { sales: [], totals: { total: 0, count: 0 }, today: { total: 0, count: 0 } }
  }
}

export default async function SalesPage() {
  const { sales, totals, today } = await getSales()

  type Sale = {
    id: number
    product_name: string
    quantity_sold: number
    unit_price: string
    total_amount: string
    amount_received: string
    change_given: string
    sold_at: string
  }

  return (
    <AppLayout>
      <div className="fade-in">
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Sales Log</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>All transactions recorded</p>
        </div>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: "Today's Sales", value: today.count, sub: `LKR ${parseFloat(today.total).toFixed(2)}` },
            { label: 'Total Sales', value: totals.count, sub: `LKR ${parseFloat(totals.total).toFixed(2)}` },
          ].map((c, i) => (
            <div key={i} className="card">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>{c.label}</div>
              <div className="font-display" style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.2rem' }}>{c.value}</div>
              <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.95rem' }}>{c.sub}</div>
            </div>
          ))}
        </div>

        {/* Sales Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {(sales as Sale[]).length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <BarChart2 size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              No sales recorded yet.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                    <th>Received</th>
                    <th>Change</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>
                <tbody>
                  {(sales as Sale[]).map((s) => (
                    <tr key={s.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>#{s.id}</td>
                      <td style={{ fontWeight: 500 }}>{s.product_name}</td>
                      <td>{s.quantity_sold}</td>
                      <td>LKR {parseFloat(s.unit_price).toFixed(2)}</td>
                      <td style={{ fontWeight: 600, color: 'var(--accent)' }}>LKR {parseFloat(s.total_amount).toFixed(2)}</td>
                      <td>LKR {parseFloat(s.amount_received).toFixed(2)}</td>
                      <td style={{ color: 'var(--warning)' }}>LKR {parseFloat(s.change_given).toFixed(2)}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        {new Date(s.sold_at).toLocaleString('en-LK', {
                          dateStyle: 'medium', timeStyle: 'short'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
