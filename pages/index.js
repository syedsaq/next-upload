// pages/index.js
import Link from 'next/link'

export default function Home() {
  return (
    <div style={{ padding: 20 }}>
      <h1>Next Upload Demo</h1>
      <p><Link href="/upload">Go to Upload Page</Link></p>
    </div>
  )
}
