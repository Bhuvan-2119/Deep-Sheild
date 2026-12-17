import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function CommunityReports() {
  const [reports, setReports] = useState([])
  const [voteMsg, setVoteMsg] = useState(null)
  const [error, setError] = useState(null)

  const load = async () => {
    try {
      setError(null)
      const response = await api.get('/api/reports')
      setReports(response.data)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load reports.')
    }
  }

  useEffect(() => { load() }, [])

  const vote = async (reportId, voteType) => {
    try {
      setError(null)
      const response = await api.post('/api/votes', { reportId, voteType })
      setVoteMsg(response.data.message)
      await load()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Vote failed.')
    }
  }

  return <div className="page"><div className="card">
    <h3 className="font-semibold text-lg mb-4">Community Reports</h3>
    <p className="text-sm text-slate-600 mb-4">Votes show community feedback; they do not establish whether content is true or authentic.</p>
    {error && <div className="alert alert-error">{error}</div>}
    {voteMsg && <div className="alert alert-success">{voteMsg}</div>}
    {reports.length === 0 ? <p className="text-slate-500 text-sm">No community reports yet.</p> : <div className="overflow-x-auto"><table>
      <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Community votes</th><th>Your vote</th></tr></thead>
      <tbody>{reports.map((report) => <tr key={report._id}>
        <td className="font-medium">{report.title}</td><td>{report.category}</td><td>{report.status}</td>
        <td>▲ {report.upvotes} &nbsp; ▼ {report.downvotes}</td>
        <td><button className={`btn-outline text-sm mr-2 ${report.myVote === 'upvote' ? 'active-vote' : ''}`} onClick={() => vote(report._id, 'upvote')}>Upvote</button>
        <button className={`btn-outline text-sm ${report.myVote === 'downvote' ? 'active-vote' : ''}`} onClick={() => vote(report._id, 'downvote')}>Downvote</button></td>
      </tr>)}</tbody>
    </table></div>}
  </div></div>
}
