import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function ContentRegistration() {
  const [medias, setMedias] = useState([])
  const [fileId, setFileId] = useState('')
  const [msg, setMsg] = useState(null)
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = () => {
    api.get('/api/media').then((r) => setMedias(r.data)).catch(console.error)
  }

  useEffect(() => {
    load()
  }, [])

  const registerMedia = async (id) => {
    setBusy(true)
    setMsg(null)
    setErr(null)
    try {
      const res = await api.post(`/api/media/${id}/register`)
      setMsg(res.data.message)
      load()
    } catch (e) {
      setErr(e.response?.data?.message || 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h3 className="font-semibold text-lg mb-4">Media Records</h3>
        <div className="overflow-x-auto mb-4">
          <table>
            <thead><tr><th>File</th><th>Type</th><th>Hash</th><th>Status</th><th>Register</th></tr></thead>
            <tbody>
              {medias.map((m) => (
                <tr key={m._id}>
                  <td className="font-medium">{m.originalFilename}</td>
                  <td>{m.fileType}</td>
                  <td className="text-xs text-slate-500 font-mono">{m.sha256Hash?.slice(0, 12)}…</td>
                  <td>{m.registrationStatus || 'not_registered'}</td>
                  <td>
                    <button
                      className="btn-outline text-sm"
                      onClick={() => registerMedia(m._id)}
                      disabled={busy || m.registrationStatus === 'registered'}
                    >
                      {m.registrationStatus === 'registered' ? 'Registered' : 'Register'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {msg && <div className="alert alert-success">{msg}</div>}
        {err && <div className="alert alert-error">{err}</div>}
      </div>
    </div>
  )
}