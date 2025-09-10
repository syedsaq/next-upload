// pages/api/list.js
import fs from 'fs'
import path from 'path'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).end('Method not allowed')
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(uploadDir)) {
    // empty list if folder doesn't exist yet
    return res.status(200).json({ files: [] })
  }

  try {
    const items = fs.readdirSync(uploadDir)
    const files = items.filter((f) => {
      const stat = fs.statSync(path.join(uploadDir, f))
      return stat.isFile()
    }).map((f) => `/uploads/${f}`)

    res.status(200).json({ files })
  } catch (e) {
    console.error('list error', e)
    res.status(500).json({ error: 'Could not list files' })
  }
}
