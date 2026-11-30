import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Award, Briefcase, FolderKanban, QrCode, Sparkles, TrendingUp, Users } from 'lucide-react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Badge, Card, PageHeader } from '../components/ui'

const LEVEL = { beginner: 1, intermediate: 2, advanced: 3 }
const levelLabel = (value) => value === 3 ? 'Mahir' : value === 2 ? 'Menengah' : 'Pemula'

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState({ skills: [], goals: [], projects: [], certificates: [], experiences: [] })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [skills, goals, projects, certificates, experiences, categoryRows, assessments] = await Promise.all([
        supabase.from('skills').select('*, skill_categories(name)').eq('user_id', user.id),
        supabase.from('learning_goals').select('*').eq('user_id', user.id),
        supabase.from('projects').select('*').eq('user_id', user.id),
        supabase.from('certificates').select('*').eq('user_id', user.id),
        supabase.from('experiences').select('*').eq('user_id', user.id),
        supabase.from('skill_categories').select('*'),
        supabase.from('skill_assessments').select('skill_id, level, assessment_date').eq('user_id', user.id).order('assessment_date'),
      ])
      const skillLevel = Object.fromEntries((assessments.data || []).map((item) => [item.skill_id, item.level]))
      setData({
        skills: (skills.data || []).map((skill) => ({ ...skill, progress_level: skillLevel[skill.id] || skill.level })),
        goals: goals.data || [], projects: projects.data || [], certificates: certificates.data || [], experiences: experiences.data || []
      })
      setCategories(categoryRows.data || [])
      setLoading(false)
    }
    load()
  }, [user.id])

  if (loading) return <div className="py-20 text-center text-slate-500">Memuat dashboard…</div>

  const average = data.skills.length ? data.skills.reduce((sum, skill) => sum + LEVEL[skill.progress_level], 0) / data.skills.length : 0
  const skillByCategory = categories.map((category) => {
    const items = data.skills.filter((skill) => skill.category_id === category.id)
    return { name: category.name, value: items.length ? items.reduce((sum, skill) => sum + LEVEL[skill.progress_level], 0) / items.length : 0 }
  }).filter((item) => item.value > 0)
  const goalProgress = data.goals.length ? Math.round(data.goals.reduce((sum, goal) => sum + goal.progress, 0) / data.goals.length) : 0
  const stats = [
    { label: 'Total Skill', value: data.skills.length, icon: Sparkles },
    { label: 'Proyek Selesai', value: data.projects.filter((item) => item.status === 'completed').length, icon: FolderKanban },
    { label: 'Sertifikat', value: data.certificates.length, icon: Award },
    { label: 'Pengalaman', value: data.experiences.length, icon: Briefcase },
  ]

  return <>
    <PageHeader eyebrow="Development overview" title="Dashboard Perkembangan" description="Pantau kemampuan, target belajar, proyek, dan portofolio Anda dari satu tempat." action={<Link to="/portfolio/settings" className="rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700">Atur Portofolio Publik <ArrowRight className="ml-2 inline" size={16} /></Link>} />
    <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, icon: Icon }) => <Card key={label} className="p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-navy-950">{value}</p></div><div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-600"><Icon /></div></div></Card>)}
    </div>
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="p-6 xl:col-span-2"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold text-navy-950">Distribusi Skill</h2><p className="text-sm text-slate-500">Rata-rata level per kategori</p></div><Badge tone="violet">{levelLabel(Math.round(average))}</Badge></div><div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={skillByCategory}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis domain={[0, 3]} ticks={[1, 2, 3]} tickFormatter={levelLabel} /><Tooltip formatter={(value) => levelLabel(Math.round(value))} /><Bar dataKey="value" fill="#7c3aed" radius={[7, 7, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
      <Card className="p-6"><div className="mb-5"><h2 className="font-bold text-navy-950">Target Belajar</h2><p className="text-sm text-slate-500">Rata-rata progres aktif</p></div><div className="flex items-center justify-center"><div className="relative h-40 w-40"><svg className="h-full w-full -rotate-90" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="10" /><circle cx="50" cy="50" r="42" fill="none" stroke="#7c3aed" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${goalProgress * 2.64} 264`} /></svg><div className="absolute inset-0 grid place-items-center"><strong className="text-2xl">{goalProgress}%</strong></div></div></div><div className="mt-5 space-y-3">{data.goals.slice(0, 3).map((goal) => <div key={goal.id}><div className="mb-1 flex justify-between text-sm"><span className="truncate">{goal.title}</span><span>{goal.progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-violet-500" style={{ width: `${goal.progress}%` }} /></div></div>)}</div><Link to="/goals" className="mt-5 inline-flex text-sm font-semibold text-violet-700 hover:text-violet-900">Kelola target <TrendingUp className="ml-1 inline" size={15} /></Link></Card>
    </div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2"><Card className="p-6"><h2 className="mb-5 font-bold text-navy-950">Skill Terbaru</h2><div className="space-y-3">{data.skills.slice(0, 5).map((skill) => <div key={skill.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3"><div><p className="font-semibold">{skill.name}</p><p className="text-xs text-slate-500">{skill.skill_categories?.name || 'Umum'}</p></div><Badge tone={skill.progress_level === 'advanced' ? 'green' : skill.progress_level === 'intermediate' ? 'blue' : 'amber'}>{levelLabel(LEVEL[skill.progress_level])}</Badge></div>)}{!data.skills.length && <Empty text="Belum ada skill. Tambahkan skill pertama Anda." />}</div><Link to="/skills" className="mt-5 inline-block text-sm font-semibold text-violet-700">Kelola skills</Link></Card><Card className="p-6"><h2 className="mb-5 font-bold text-navy-950">Proyek Unggulan</h2><div className="space-y-3">{data.projects.slice(0, 4).map((project) => <div key={project.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-50 text-violet-600"><FolderKanban size={18} /></div><div className="min-w-0"><p className="truncate font-semibold">{project.title}</p><p className="text-xs text-slate-500">{project.tech_stack?.join(' · ')}</p></div></div>)}{!data.projects.length && <Empty text="Belum ada proyek." />}</div><Link to="/projects" className="mt-5 inline-block text-sm font-semibold text-violet-700">Kelola proyek</Link></Card></div>
  </>
}

function Empty({ text }) { return <div className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500"><Users className="mb-2 text-violet-500" />{text}</div> }
