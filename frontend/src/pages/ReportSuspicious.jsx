import React, { useState } from 'react'
import { api } from '../services/api'

export default function ReportSuspicious() {
  const [form, setForm] = useState({ title: '', description: '', category: 'other', sourceUrl: '' })
  const [err, setErr] = useState(null)
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErr(null)
    setSuccess(null)
    setLoading(true)
    try {
      const response = await api.post('/api/reports', form)
      setSuccess(response.data.message)
      setForm({ title: '', description: '', category: 'other', sourceUrl: '' })
    } catch (error) {
      setErr(error.response?.data?.message || 'Report submission failed.')
    } finally {
      setLoading(false)
    }
  }

  return <div className="page"><div className="card">
    <h3 className="font-semibold text-lg mb-4">Report Suspicious Content</h3>
    <p className="text-sm text-slate-600 mb-4">Reports are community submissions and are not factual determinations of authenticity.</p>
    {err && <div className="alert alert-error">{err}</div>}
    {success && <div className="alert alert-success">{success}</div>}
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="input-group"><label>Title</label><input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Short title" /></div>
      <div className="input-group"><label>Description</label><textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={4} placeholder="Describe why this content seems suspicious" /></div>
      <div className="input-group"><label>Category</label><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
        <option value="other">Other</option><option value="suspected_manipulated_image">Suspected manipulated image</option><option value="suspected_manipulated_video">Suspected manipulated video</option><option value="fake_news">Fake news</option><option value="misleading_information">Misleading information</option>
      </select></div>
      <div className="input-group"><label>Source URL (optional)</label><input type="url" value={form.sourceUrl} onChange={(event) => setForm({ ...form, sourceUrl: event.target.value })} placeholder="https://example.com/content" /></div>
      <button className="btn w-full" type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit Report'}</button>
    </form>
  </div></div>
}
