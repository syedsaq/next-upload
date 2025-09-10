// pages/api/delete.js
import fs from 'fs'
import path from 'path'

export default function handler(req, res) {
  if (req.method !== 'DELETE') {
    res.setHeader('Allow', 'DELETE')
    return res.status(405).end('Method not allowed')
  }

  // filename can be in query ?filename=... or in body (JSON)
  const queryFilename = req.query?.filename
  const bodyFilename = req.body?.filename
  const filename = queryFilename || bodyFilename

  if (!filename) {
    return res.status(400).json({ error: 'filename query param required' })
  }

  // sanitize filename - allow only basename (no directories)
  const safeFilename = path.basename(filename)
  const filePath = path.join(process.cwd(), 'public', 'uploads', safeFilename)

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' })
  }

  try {
    fs.unlinkSync(filePath)
    return res.status(200).json({ message: 'Deleted' })
  } catch (e) {
    console.error('delete error', e)
    return res.status(500).json({ error: 'Could not delete file' })
  }
}
