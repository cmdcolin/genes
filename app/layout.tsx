import Link from 'next/link'
import { organisms } from './organisms'
import './globals.css'

export const metadata = {
  title: {
    default: 'Interesting gene names',
    template: '%s · Interesting gene names',
  },
  description: 'Unusual gene symbols and names from model organism databases',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          {organisms.map(organism => (
            <Link key={organism.slug} href={`/${organism.slug}`}>
              {organism.source.split('/')[0]}
            </Link>
          ))}
        </nav>
        <main>{children}</main>
      </body>
    </html>
  )
}
