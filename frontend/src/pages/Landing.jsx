import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, UploadCloud, FileSignature, AlertTriangle, Users } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <header className="flex items-center justify-between px-8 py-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-emerald-400" />
          <span className="text-xl font-bold">DeepShield</span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="text-slate-300 hover:text-white text-sm font-medium">Login</Link>
          <Link to="/register" className="bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-lg text-sm font-semibold">Sign up</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-extrabold mb-4">Media Authenticity & Verification</h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            Verify uploaded media using SHA-256 fingerprinting, register verified content,
            and let the community flag suspicious files.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-16">
          {[
            { icon: UploadCloud, title: 'Upload & Hash', desc: 'Upload files; compute SHA-256 on actual content and detect duplicates.' },
            { icon: FileSignature, title: 'Register Content', desc: 'Register authentic content for audit trails with unique references.' },
            { icon: AlertTriangle, title: 'Report Suspicious', desc: 'Flag suspicious media; others vote on community reports.' },
            { icon: Users, title: 'Community Voting', desc: 'Vote on reports to surface consensus on suspected content.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-slate-800 rounded-xl p-6">
              <Icon className="w-8 h-8 mb-4 text-emerald-400" />
              <h3 className="text-lg font-semibold mb-2">{title}</h3>
              <p className="text-sm text-slate-400">{desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link to="/register" className="inline-block bg-emerald-500 hover:bg-emerald-600 px-8 py-4 rounded-lg text-lg font-semibold">Get Started</Link>
        </div>
      </main>

      <footer className="text-center text-slate-500 text-sm py-8">
        DeepShield — Media Authenticity & Verification Platform
      </footer>
    </div>
  )
}