// pages/api/upload.js
import formidable from 'formidable'
import fs from 'fs'
import path from 'path'

export const config = {
  api: {
    bodyParser: false, // we use formidable to parse multipart
  },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

  const form = formidable({ multiples: false, uploadDir, keepExtensions: true })

  form.parse(req, (err, fields, files) => {
    if (err) {
      console.error('formidable parse error:', err)
      return res.status(500).json({ error: 'Upload failed' })
    }

    // handle case where files.file may be an array or single
    let file = files.file
    if (!file) {
      return res.status(400).json({ error: 'No file provided (form field must be named \"file\")' })
    }
    if (Array.isArray(file)) file = file[0]

    // filepath property differs between versions: try both
    const tempPath = file.filepath || file.filePath || file.path
    const originalName = file.originalFilename || file.name || 'upload'
    const mime = file.mimetype || file.type || ''

    // only accept images (basic check)
    if (!mime.startsWith('image/')) {
      // remove temp file if present
      try { if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath) } catch (e) {}
      return res.status(400).json({ error: 'Only image uploads are allowed' })
    }

    // create a unique name to avoid collisions
    const safeName = originalName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '')
    const filename = `${Date.now()}_${safeName}`
    const newPath = path.join(uploadDir, filename)

    try {
      fs.renameSync(tempPath, newPath)
    } catch (e) {
      console.error('renameSync error', e)
      return res.status(500).json({ error: 'Could not save file' })
    }

    const publicUrl = `/uploads/${filename}`
    return res.status(200).json({ message: 'Uploaded', file: publicUrl })
  })
}
