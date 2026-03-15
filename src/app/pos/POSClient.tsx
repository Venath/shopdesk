'use client'
import { useState } from 'react'
import { ShoppingCart, Search, Check, RefreshCw, ChevronRight } from 'lucide-react'

type Product = {
  id: number
  name: string
  sku: string
  price: string
  quantity: number
  category: string
}

type SaleResult = {
  product_name: string
  total_amount: number
  change_given: number
  quantity_sold: number
  unit_price: number
}

export default function POSClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products] = useState<Product[]>(initialProducts)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [amountReceived, setAmountReceived] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<SaleResult | null>(null)

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    (p.category || '').toLowerCase().includes(search.toLowerCase())
  )

  const total = selected ? parseFloat(selected.price) * qty : 0
  const change = amountReceived ? parseFloat(amountReceived) - total : null
  const canSell = selected && qty > 0 && qty <= selected.quantity && amountReceived && change !== null && change >= 0

  function selectProduct(p: Product) {
    setSelected(p)
    setQty(1)
    setAmountReceived('')
    setError('')
    setResult(null)
    setSearch('')
  }

  async function handleSell() {
    if (!selected || !canSell) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: selected.id, quantity_sold: qty, amount_received: parseFloat(amountReceived) }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed'); return }
      setResult(data)
      setSelected(null)
      setAmountReceived('')
      setQty(1)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setResult(null)
    setSelected(null)
    setSearch('')
    setAmountReceived('')
    setQty(1)
    setError('')
    // Refresh products
    window.location.reload()
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Point of Sale</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Select a product and process the sale</p>
      </div>

      {/* Sale Result Screen */}
      {result && (
        <div className="card slide-up" style={{
          maxWidth: 480, margin: '0 auto', textAlign: 'center',
          border: '1px solid var(--accent)',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'rgba(74,222,128,0.15)', border: '2px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem',
          }}>
            <Check size={28} color="var(--accent)" strokeWidth={3} />
          </div>
          <h2 className="font-display" style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.5rem' }}>Sale Complete!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {result.quantity_sold}x {result.product_name}
          </p>

          <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Unit Price</span>
              <span>LKR {parseFloat(String(result.unit_price)).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Quantity</span>
              <span>{result.quantity_sold}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total</span>
              <span style={{ fontWeight: 600 }}>LKR {parseFloat(String(result.total_amount)).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700, fontSize: '1rem' }}>Change to Give</span>
              <span style={{
                fontWeight: 800, fontSize: '1.4rem', color: 'var(--accent)',
                fontFamily: 'var(--font-display)',
              }}>
                LKR {parseFloat(String(result.change_given)).toFixed(2)}
              </span>
            </div>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={reset}>
            <RefreshCw size={16} /> New Sale
          </button>
        </div>
      )}

      {/* Main POS Interface */}
      {!result && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem', alignItems: 'start' }}>
          {/* Product Selection */}
          <div>
            <div style={{ marginBottom: '0.75rem', position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" style={{ paddingLeft: '2.5rem' }}
                placeholder="Search products by name, SKU, or category…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem', maxHeight: '65vh', overflowY: 'auto' }}>
              {filtered.map(p => (
                <button key={p.id} onClick={() => selectProduct(p)}
                  style={{
                    background: selected?.id === p.id ? 'rgba(74,222,128,0.1)' : 'var(--surface)',
                    border: `1px solid ${selected?.id === p.id ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 10, padding: '0.9rem', cursor: 'pointer',
                    textAlign: 'left', transition: 'all 0.15s',
                  }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.3rem' }}>{p.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{p.sku}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--accent)', fontWeight: 700 }}>LKR {parseFloat(p.price).toFixed(2)}</span>
                    <span className={`badge ${p.quantity <= 5 ? 'badge-yellow' : 'badge-green'}`}>{p.quantity}</span>
                  </div>
                </button>
              ))}
              {filtered.length === 0 && (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)', padding: '3rem', fontSize: '0.9rem' }}>
                  No products found
                </div>
              )}
            </div>
          </div>

          {/* Order Panel */}
          <div className="card" style={{ position: 'sticky', top: '1rem' }}>
            <h2 style={{ fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingCart size={18} color="var(--accent)" /> Current Sale
            </h2>

            {!selected ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0', fontSize: '0.9rem' }}>
                <ShoppingCart size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
                Select a product from the left
              </div>
            ) : (
              <div>
                {/* Selected Product */}
                <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '0.9rem', marginBottom: '1rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{selected.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>SKU: {selected.sku}</div>
                  <div style={{ color: 'var(--accent)', fontWeight: 700, marginTop: '0.4rem' }}>
                    LKR {parseFloat(selected.price).toFixed(2)} each
                  </div>
                </div>

                {/* Quantity */}
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                    Quantity (max: {selected.quantity})
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '1.1rem' }}
                      onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                    <input className="input" type="number" min="1" max={selected.quantity}
                      value={qty} onChange={e => setQty(Math.min(selected.quantity, Math.max(1, parseInt(e.target.value) || 1)))}
                      style={{ textAlign: 'center', width: 80 }} />
                    <button className="btn btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '1.1rem' }}
                      onClick={() => setQty(q => Math.min(selected.quantity, q + 1))}>+</button>
                  </div>
                </div>

                {/* Total */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: 'var(--bg)', borderRadius: 8, padding: '0.75rem 0.9rem', marginBottom: '1rem',
                }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Amount</span>
                  <span className="font-display" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text)' }}>
                    LKR {total.toFixed(2)}
                  </span>
                </div>

                {/* Amount Received */}
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                    Amount Received from Customer
                  </label>
                  <input className="input" type="number" min={total} step="0.01"
                    placeholder={`Min. LKR ${total.toFixed(2)}`}
                    value={amountReceived} onChange={e => setAmountReceived(e.target.value)} />
                </div>

                {/* Change */}
                {amountReceived && (
                  <div style={{
                    borderRadius: 8, padding: '0.9rem',
                    background: change !== null && change >= 0 ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)',
                    border: `1px solid ${change !== null && change >= 0 ? 'var(--accent)' : 'var(--danger)'}`,
                    marginBottom: '1rem', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '0.78rem', marginBottom: '0.25rem', color: 'var(--text-muted)' }}>
                      {change !== null && change < 0 ? '⚠ Insufficient amount' : 'Change to Give Customer'}
                    </div>
                    <div className="font-display" style={{
                      fontSize: '1.8rem', fontWeight: 800,
                      color: change !== null && change >= 0 ? 'var(--accent)' : 'var(--danger)',
                    }}>
                      LKR {change !== null ? Math.abs(change).toFixed(2) : '0.00'}
                    </div>
                  </div>
                )}

                {error && (
                  <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '0.75rem', textAlign: 'center' }}>
                    {error}
                  </div>
                )}

                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '1rem', padding: '0.8rem' }}
                  onClick={handleSell} disabled={!canSell || loading}>
                  {loading ? 'Processing…' : <><ChevronRight size={18} /> Complete Sale</>}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
