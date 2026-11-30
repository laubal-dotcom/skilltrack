import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { DashboardLayout } from './components/DashboardLayout'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Skills from './pages/Skills'
import Goals from './pages/Goals'
import Projects from './pages/Projects'
import Certificates from './pages/Certificates'
import Experiences from './pages/Experiences'
import Profile from './pages/Profile'
import CV from './pages/CV'
import PublicPortfolio from './pages/PublicPortfolio'
import PortfolioSearch from './pages/PortfolioSearch'
import Admin from './pages/Admin'

export default function App() {
  return <AuthProvider><BrowserRouter><Routes><Route path="/" element={<Landing />} /><Route path="/auth" element={<Auth />} /><Route path="/portfolios" element={<PortfolioSearch />} /><Route path="/portfolio/:slug" element={<PublicPortfolio />} /><Route element={<ProtectedRoute />}><Route element={<DashboardLayout />}><Route path="/dashboard" element={<Dashboard />} /><Route path="/skills" element={<Skills />} /><Route path="/goals" element={<Goals />} /><Route path="/projects" element={<Projects />} /><Route path="/certificates" element={<Certificates />} /><Route path="/experiences" element={<Experiences />} /><Route path="/portfolio" element={<Navigate to="/portfolio/settings" replace />} /><Route path="/portfolio/settings" element={<Profile />} /><Route path="/cv" element={<CV />} /></Route></Route><Route element={<ProtectedRoute adminOnly />}><Route element={<DashboardLayout />}><Route path="/admin" element={<Admin />} /></Route></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter></AuthProvider>
}
