import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import { UploadCloud, FileSearch, AlertTriangle, Users } from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState({ uploads: 0, reports: 0, votes: 0 })
  const [recentUploads, setRecentUploads] = useState([])
  const [recentReports, setRecentReports] = useState([])

  useEffect(() => {
    api.get('/api/dashboard/stats').then((r) => setStats(r.data)).catch(console.error)
    api.get('/api/dashboard/activity').then((r) => {
      setRecentUploads(r.data.recentUploads || [])
      setRecentReports(r.data.recentReports || [])
    }).catch(console.error)
  }, [])

  const statCards = [
    { icon: UploadCloud, label: 'Media Uploads', value: stats.totalUploads },
    { icon: FileSearch, label: 'Reports Filed', value: stats.totalReports },
    { icon: Users, label: 'Votes Cast', value: stats.votes },
  ]

  return (
    <div className="page">
      <div className="stat-grid">
        {statCards.map(({ icon: Icon, label, value }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 rounded-xl"><Icon className="w-6 h-6 text-emerald-600" /></div>
              <div>
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="font-semibold text-lg mb-4">Recent Uploads</h3>
          {recentUploads.length === 0 ? (
            <p className="text-slate-500 text-sm">No uploads yet. <a href="/verify" className="text-emerald-600 underline">Verify a file</a></p>
          ) : (
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>File</th><th>Type</th><th>Size</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {recentUploads.map((u) => (
                    <tr key={u._id}>
                      <td className="font-medium">{u.originalFilename}</td>
                      <td>{u.fileType}</td>
                      <td>{(u.fileSize / 1024).toFixed(1)} KB</td>
                      <td><span className={`px-2 py-1 rounded text-xs ${u.verificationStatus === 'unique' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{u.verificationStatus}</span></td>
                      <td className="text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold text-lg mb-4">Recent Reports</h3>
          {recentReports.length === 0 ? (
            <p className="text-slate-500 text-sm">No reports yet. <a href="/report" className="text-emerald-600 underline">Report suspicious content</a></p>
          ) : (
            <div className="overflow-x-auto">
              <table>
                <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {recentReports.map((r) => (
                    <tr key={r._id}>
                      <td className="font-medium">{r.title}</td>
                      <td>{r.category}</td>
                      <td><span className={`px-2 py-1 rounded text-xs ${r.status === 'pending' ? 'bg-amber-100 text-amber-700' : r.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{r.status}</span></td>
                      <td className="text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}