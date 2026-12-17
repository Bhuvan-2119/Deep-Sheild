import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState(null)
  const navigate = useNavigate()
  const { register } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErr(null)
    try {
      await register(form)
      navigate('/dashboard')
    } catch (e) {
      setErr(e.response?.data?.msg || e.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold">Create Account</h2>
          <p className="text-slate-600 mt-1">Join DeepShield to verify and register media.</p>
        </div>
        {err && <div className="alert alert-error">{err}</div>}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="input-group">
              <label>Full name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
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
                minLength={6}
              />
            </div>
            <button className="btn w-full" type="submit">Create account</button>
          </form>
        </div>
        <p className="text-center text-sm text-slate-600 mt-4">
          Already have an account? <button onClick={() => navigate('/login')} className="text-emerald-600 font-semibold underline underline-offset-2">Sign in</button>
        </p>
      </div>
    </div>
  )
}
