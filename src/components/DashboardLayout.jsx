import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Award, Briefcase, FolderKanban, GraduationCap, Home, LayoutDashboard,
  LogOut, Menu, Settings, Target, UserRound, Users, X
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/skills', label: 'Skills', icon: GraduationCap },
  { to: '/goals', label: 'Target Belajar', icon: Target },
  { to: '/projects', label: 'Proyek', icon: FolderKanban },
  { to: '/certificates', label: 'Sertifikat', icon: Award },
  { to: '/experiences', label: 'Pengalaman', icon: Briefcase },
  { to: '/portfolio', label: 'Portofolio', icon: UserRound },
  { to: '/cv', label: 'CV & PDF', icon: Home },
]

export function DashboardLayout() {
  const { profile, user, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const allLinks = isAdmin ? [...links, { to: '/admin', label: 'Admin', icon: Users }] : links

  async function handleSignOut() { await signOut(); navigate('/auth') }

  function sidebarBody(closeMenu) {
    return (
      <>
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-600 font-bold">S</div>
            <div><p className="font-semibold">SkillTrack</p><p className="text-xs text-slate-400">Skill & Portfolio</p></div>
          </div>
          {closeMenu && <button onClick={closeMenu} aria-label="Tutup menu" className="rounded-lg p-2 text-slate-300 hover:bg-white/10"><X size={20} /></button>}
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {allLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={closeMenu} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${isActive ? 'bg-violet-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate px-2 text-sm font-medium">{profile?.full_name || user?.email}</p>
          <button onClick={handleSignOut} className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/10">
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f8ff] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy-950 text-white lg:flex">
        {sidebarBody(null)}
      </aside>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col bg-navy-950 text-white">
            {sidebarBody(() => setMenuOpen(false))}
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white/90 px-5 py-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(true)} aria-label="Buka menu" className="rounded-xl border border-slate-200 p-2.5 text-navy-950 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button>
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-600">Student Skill Development</p><h1 className="text-lg font-bold text-navy-950">{profile?.full_name || 'Workspace'}</h1></div>
          </div>
          <NavLink to="/portfolio/settings" className="rounded-xl bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"><Settings size={16} className="mr-2 inline" />Portfolio Settings</NavLink>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-7 lg:px-8"><Outlet /></main>
      </div>
    </div>
  )
}
