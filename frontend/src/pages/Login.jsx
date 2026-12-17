import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [err, setErr] = useState(null)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErr(null)
    try {
      await login(form)
      navigate('/dashboard')
    } catch (e) {
      setErr(e.response?.data?.msg || e.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="text-slate-600 mt-1">Sign in to DeepShield.</p>
        </div>
        {err && <div className="alert alert-error">{err}</div>}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="input-group">
              <label>Email address</label>
              <input
                required type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                required type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button className="btn w-full" type="submit">Sign in</button>
          </form>
        </div>
        <p className="text-center text-sm text-slate-600 mt-4">
          Don't have an account? <button onClick={() => navigate('/register')} className="text-emerald-600 font-semibold underline underline-offset-2">Register</button>
        </p>
      </div>
    </div>
  )
}
