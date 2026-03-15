'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, Package, BarChart2, Home } from 'lucide-react'

const links = [
  { href: '/',           label: 'Dashboard',  icon: Home },
  { href: '/pos',        label: 'Sell',        icon: ShoppingCart },
  { href: '/inventory',  label: 'Inventory',   icon: Package },
  { href: '/sales',      label: 'Sales Log',   icon: BarChart2 },
]

export default function Sidebar() {
  const path = usePathname()
  return (
    <aside style={{
      width: 220,
      minHeight: '100vh',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem 0',
      position: 'fixed',
      top: 0,
      left: 0,
      bottom: 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ padding: '0 1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: 32, height: 32,
            background: 'var(--accent)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ShoppingCart size={18} color="#0f1117" strokeWidth={2.5} />
          </div>
          <span className="font-display" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text)' }}>
            ShopDesk
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '0 0.75rem' }}>
        {links.map(({ href, label, icon: Icon }) => {
          const active = path === href
          return (
            <Link key={href} href={href} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.9rem',
              borderRadius: 8,
              marginBottom: 2,
              textDecoration: 'none',
              fontWeight: active ? 600 : 400,
              fontSize: '0.92rem',
              color: active ? 'var(--accent)' : 'var(--text-muted)',
              background: active ? 'rgba(74,222,128,0.08)' : 'transparent',
              transition: 'all 0.15s',
            }}>
              <Icon size={18} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        ShopDesk v1.0
      </div>
    </aside>
  )
}
