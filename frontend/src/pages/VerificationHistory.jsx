import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function VerificationHistory() {
  const [media, setMedia] = useState([])

  useEffect(() => {
    api.get('/api/media').then((r) => setMedia(r.data)).catch(console.error)
  }, [])

  return (
    <div className="page">
      <div className="card">
        <h3 className="font-semibold text-lg mb-4">Verification History</h3>
        <div className="overflow-x-auto">
          {media.length === 0 ? <p className="text-slate-500 text-sm">No verification records yet.</p> : <table>
            <thead><tr><th>File</th><th>Type</th><th>Fingerprint</th><th>Result</th><th>Date</th></tr></thead>
            <tbody>
              {media.map((item) => (
                <tr key={item._id}>
                  <td className="font-medium">{item.originalFilename}</td>
                  <td>{item.fileType}</td>
                  <td className="font-mono text-xs">{item.sha256Hash.slice(0, 16)}…</td>
                  <td>{item.verificationStatus}</td>
                  <td className="text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>}
        </div>
      </div>
    </div>
  )
}
