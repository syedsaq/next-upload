// pages/upload.js
import { useState, useEffect } from 'react'

export default function UploadPage() {
  const [file, setFile] = useState(null)
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // fetch list on mount
  const fetchList = async () => {
    try {
      const res = await fetch('/api/list')
      const data = await res.json()
      setImages(data.files || [])
    } catch (e) {
      console.error(e)
      setMessage('Could not fetch list')
    }
  }

  useEffect(() => {
    fetchList()
  }, [])

  const handleFileChange = (e) => {
    setFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      setMessage('Choose a file first')
      return
    }
    setLoading(true)
    setMessage('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data?.error || 'Upload failed')
      } else {
        setMessage('Upload successful')
        setFile(null)
        // refresh list
        fetchList()
      }
    } catch (err) {
      console.error(err)
      setMessage('Upload error')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (publicUrl) => {
    // extract filename from URL /uploads/filename.ext
    const filename = publicUrl.split('/').pop()
    if (!confirm(`Delete ${filename}?`)) return

    try {
      const res = await fetch(`/api/delete?filename=${encodeURIComponent(filename)}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data?.error || 'Delete failed')
      } else {
        setMessage('Deleted')
        fetchList()
      }
    } catch (err) {
      console.error(err)
      setMessage('Delete error')
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
      <h1>Upload & Manage Images</h1>

      <form onSubmit={handleUpload} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <input type="file" accept="image/*" onChange={handleFileChange} />
        <button type="submit" disabled={loading}>{loading ? 'Uploading...' : 'Upload'}</button>
        <button type="button" onClick={() => { setFile(null); setMessage('') }}>Reset</button>
      </form>

      {message && <p style={{ color: 'green' }}>{message}</p>}

      <hr style={{ margin: '20px 0' }} />

      <h2>Uploaded Images</h2>
      {images.length === 0 && <p>No images uploaded yet.</p>}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {images.map((img) => {
          const filename = img.split('/').pop()
          return (
            <div key={img} style={{ width: 150, textAlign: 'center', padding: 6, border: '1px solid #ddd', borderRadius: 6 }}>
              <img src={img} alt={filename} style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 4 }} />
              <div style={{ marginTop: 8 }}>
                <button onClick={() => handleDelete(img)} style={{ marginRight: 6 }}>Delete</button>
                <a href={img} target="_blank" rel="noreferrer">Open</a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
