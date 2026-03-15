import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ShopDesk — POS & Inventory',
  description: 'Point of Sale and Inventory Management for your small business',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
