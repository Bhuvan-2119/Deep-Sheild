import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  ShieldCheck,
  FileSearch,
  Upload,
  AlertTriangle,
  Users,
  User,
  LogOut,
  ArrowLeft,
} from 'lucide-react'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/verify', label: 'Media Verification', icon: ShieldCheck },
  { path: '/history', label: 'Verification History', icon: FileSearch },
  { path: '/register-content', label: 'Content Registration', icon: Upload },
  { path: '/report', label: 'Report Suspicious Content', icon: AlertTriangle },
  { path: '/community', label: 'Community Reports', icon: Users },
  { path: '/profile', label: 'Profile', icon: User },
]

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <span className="text-xl font-bold tracking-tight">DeepShield</span>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-emerald-500/20 text-emerald-100' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-300 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-5 h-5" /> Sign out
          </button>
          <p className="text-xs text-slate-400 mt-2 px-2">{user?.email}</p>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-slate-50 p-6 sm:p-8">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{pageTitle()}</h1>
            <p className="text-slate-500 text-sm mt-1">{pageSubtitle()}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-slate-600">
              Welcome, {user?.name || user?.email}
            </span>
          </div>
        </header>
        {children}
      </main>
    </div>
  )
}

function pageTitle() {
  const map = {
    '/dashboard': 'Dashboard',
    '/verify': 'Media Verification',
    '/history': 'Verification History',
    '/register-content': 'Content Registration',
    '/report': 'Report Suspicious Content',
    '/community': 'Community Reports',
    '/profile': 'Profile',
  }
  return map[window.location.pathname] || 'Dashboard'
}

function pageSubtitle() {
  const map = {
    '/dashboard': 'Overview of your uploads, reports, and activity.',
    '/verify': 'Upload a file to check its SHA-256 fingerprint against known records.',
    '/history': 'Your past media verification results.',
    '/register-content': 'Register a file and receive a unique registration reference.',
    '/report': 'Submit suspicious content for review.',
    '/community': 'Community-submitted reports and voting.',
    '/profile': 'Manage your account settings.',
  }
  return map[window.location.pathname] || ''
}
