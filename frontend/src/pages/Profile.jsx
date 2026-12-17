import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, logout } = useAuth()
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(null)
  const [stats, setStats] = useState({ totalUploads: 0, totalReports: 0 })

  useEffect(() => {
    Promise.all([api.get('/api/auth/profile'), api.get('/api/dashboard/stats')])
      .then(([, statsResponse]) => setStats(statsResponse.data))
      .catch((error) => setErr(error.response?.data?.message || 'Failed to load profile.'))
      .finally(() => setLoading(false))
  }, [])

  return <div className="page"><div className="card">
    <h3 className="font-semibold text-lg mb-4">User Profile</h3>
    {err && <div className="alert alert-error">{err}</div>}
    {loading ? <p>Loading...</p> : <div className="profile-grid">
      <div><p className="text-sm text-slate-500 font-medium">Full name</p><p className="text-xl font-semibold">{user?.name || '—'}</p></div>
      <div><p className="text-sm text-slate-500 font-medium">Email</p><p className="text-xl font-semibold">{user?.email || '—'}</p></div>
      <div><p className="text-sm text-slate-500 font-medium">Uploaded media</p><p className="text-xl font-semibold">{stats.totalUploads}</p></div>
      <div><p className="text-sm text-slate-500 font-medium">Submitted reports</p><p className="text-xl font-semibold">{stats.totalReports}</p></div>
    </div>}
    <button onClick={logout} className="btn btn-danger mt-6">Sign out</button>
  </div></div>
}
