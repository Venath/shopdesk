'use client'
import { useState } from 'react'
import { Package, Plus, Pencil, Trash2, X, Check } from 'lucide-react'

type Product = {
  id: number
  name: string
  sku: string
  price: string
  quantity: number
  category: string
  description: string
}

type FormData = {
  name: string
  sku: string
  price: string
  quantity: string
  category: string
  description: string
}

const emptyForm: FormData = { name: '', sku: '', price: '', quantity: '', category: '', description: '' }

export default function InventoryClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    (p.category || '').toLowerCase().includes(search.toLowerCase())
  )

  function openAdd() {
    setEditProduct(null)
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  function openEdit(p: Product) {
    setEditProduct(p)
    setForm({ name: p.name, sku: p.sku, price: p.price, quantity: String(p.quantity), category: p.category || '', description: p.description || '' })
    setError('')
    setShowModal(true)
  }

  async function handleSubmit() {
    setLoading(true)
    setError('')
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity),
      }
      const url = editProduct ? `/api/products/${editProduct.id}` : '/api/products'
      const method = editProduct ? 'PUT' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed'); return }

      if (editProduct) {
        setProducts(ps => ps.map(p => p.id === editProduct.id ? data.product : p))
      } else {
        setProducts(ps => [data.product, ...ps])
      }
      setShowModal(false)
    } catch {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this product?')) return
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
    if (res.ok) setProducts(ps => ps.filter(p => p.id !== id))
  }

  function stockBadge(qty: number) {
    if (qty === 0) return <span className="badge badge-red">Out of stock</span>
    if (qty <= 5) return <span className="badge badge-yellow">{qty} low</span>
    return <span className="badge badge-green">{qty} in stock</span>
  }

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Inventory</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{products.length} products total</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '1rem' }}>
        <input className="input" placeholder="Search by name, SKU, or category…" value={search}
          onChange={e => setSearch(e.target.value)} style={{ maxWidth: 380 }} />
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Package size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p>No products found. {products.length === 0 && <button className="btn btn-primary" style={{ marginLeft: 8 }} onClick={openAdd}><Plus size={14} />Add your first product</button>}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{p.name}</div>
                      {p.description && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{p.description}</div>}
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: '0.85rem' }}>{p.sku}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.category || '—'}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>LKR {parseFloat(p.price).toFixed(2)}</td>
                    <td>{stockBadge(p.quantity)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem 0.7rem' }} onClick={() => openEdit(p)}>
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.4rem 0.7rem' }} onClick={() => handleDelete(p.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem',
        }}>
          <div className="card slide-up" style={{ width: '100%', maxWidth: 480 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 className="font-display" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                {editProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button className="btn btn-secondary" style={{ padding: '0.4rem 0.7rem' }} onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>

            {error && (
              <div style={{ background: '#450a0a', border: '1px solid #f87171', borderRadius: 8, padding: '0.75rem', marginBottom: '1rem', fontSize: '0.88rem', color: '#f87171' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Product Name *</label>
                  <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Coca Cola 330ml" />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>SKU *</label>
                  <input className="input" value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} placeholder="e.g. COKE-330" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Price (LKR) *</label>
                  <input className="input" type="number" min="0" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0.00" />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Quantity *</label>
                  <input className="input" type="number" min="0" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Category</label>
                <input className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="e.g. Beverages" />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Description</label>
                <input className="input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional notes" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={loading || !form.name || !form.sku || !form.price || !form.quantity}>
                <Check size={16} /> {loading ? 'Saving…' : editProduct ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
