import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Badge, Card, Field, Modal, PageHeader, buttonClass, inputClass, secondaryButtonClass } from '../components/ui'

const empty = { name: '', category_id: '', level: 'beginner', notes: '' }
const labels = { beginner: 'Pemula', intermediate: 'Menengah', advanced: 'Mahir' }

export default function Skills() {
  const { user } = useAuth()
  const [skills, setSkills] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [assessment, setAssessment] = useState({ skill_id: '', level: 'intermediate', notes: '', assessment_date: new Date().toISOString().slice(0, 10) })
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function load() {
    const [skillRows, categoryRows, assessmentRows] = await Promise.all([
      supabase.from('skills').select('*, skill_categories(name)').eq('user_id', user.id),
      supabase.from('skill_categories').select('*'),
      supabase.from('skill_assessments').select('*').eq('user_id', user.id).order('assessment_date', { ascending: false }),
    ])
    setSkills(skillRows.data || [])
    setCategories(categoryRows.data || [])
    setHistory(assessmentRows.data || [])
  }
  useEffect(() => { load() }, [user.id])

  const grouped = useMemo(() => categories.map((category) => ({ ...category, items: skills.filter((skill) => skill.category_id === category.id) })), [categories, skills])

  async function save(event) {
    event.preventDefault(); setLoading(true); setError('')
    const payload = { ...form, user_id: user.id, category_id: form.category_id || null }
    const query = editing ? supabase.from('skills').update(payload).eq('id', editing.id) : supabase.from('skills').insert(payload)
    const { error: saveError } = await query
    setLoading(false)
    if (saveError) return setError(saveError.message)
    setForm(empty); setEditing(null); await load()
  }

  async function assess(event) {
    event.preventDefault(); setLoading(true); setError('')
    const { error: saveError } = await supabase.from('skill_assessments').insert({ ...assessment, user_id: user.id })
    if (!saveError) {
      const latest = skills.find((skill) => skill.id === assessment.skill_id)
      if (latest) await supabase.from('skills').update({ level: assessment.level }).eq('id', latest.id)
    }
    setLoading(false)
    if (saveError) return setError(saveError.message)
    setAssessment({ ...assessment, notes: '' }); await load()
  }

  async function remove(id) {
    if (!confirm('Hapus skill ini beserta riwayat penilaiannya?')) return
    await supabase.from('skills').delete().eq('id', id); await load()
  }

  function edit(skill) { setEditing(skill); setForm({ name: skill.name, category_id: skill.category_id || '', level: skill.level, notes: skill.notes || '' }) }

  return <>
    <PageHeader eyebrow="Capability matrix" title="Manajemen Skill" description="Petakan kemampuan berdasarkan kategori dan evaluasi perkembangan secara berkala." action={<button onClick={() => { setEditing(null); setForm(empty) }} className={buttonClass}><Plus size={18} /> Tambah Skill</button>} />
    {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="p-6 xl:col-span-2"><div className="mb-6"><h2 className="font-bold text-navy-950">Skill berdasarkan kategori</h2><p className="text-sm text-slate-500">Pilih skill untuk mengubah data atau menilai level.</p></div><div className="space-y-7">{grouped.map((category) => <div key={category.id}><div className="mb-3 flex items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ background: category.color }} /><h3 className="font-semibold">{category.name}</h3><Badge>{category.items.length}</Badge></div><div className="grid gap-3 md:grid-cols-2">{category.items.map((skill) => <button key={skill.id} onClick={() => edit(skill)} className="group rounded-2xl border border-slate-200 p-4 text-left transition hover:border-violet-300 hover:shadow-md"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-navy-950">{skill.name}</p><p className="mt-1 line-clamp-2 text-sm text-slate-500">{skill.notes || 'Belum ada catatan.'}</p></div><Badge tone={skill.level === 'advanced' ? 'green' : skill.level === 'intermediate' ? 'blue' : 'amber'}>{labels[skill.level]}</Badge></div><div className="mt-4 flex items-center justify-between text-xs text-slate-400"><span>{category.name}</span><span className="text-violet-600 opacity-0 transition group-hover:opacity-100">Edit skill</span></div></button>)}{!category.items.length && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-400 md:col-span-2">Belum ada skill pada kategori ini.</p>}</div></div>)}</div></Card>
      <div className="space-y-6"><Card className="p-6"><h2 className="mb-4 font-bold text-navy-950">Penilaian mandiri</h2><form onSubmit={assess} className="space-y-4"><Field label="Skill"><select required value={assessment.skill_id} onChange={(e) => setAssessment({ ...assessment, skill_id: e.target.value })} className={inputClass}><option value="">Pilih skill</option>{skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}</select></Field><div className="grid grid-cols-2 gap-3"><Field label="Level"><select value={assessment.level} onChange={(e) => setAssessment({ ...assessment, level: e.target.value })} className={inputClass}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field><Field label="Tanggal"><input type="date" value={assessment.assessment_date} onChange={(e) => setAssessment({ ...assessment, assessment_date: e.target.value })} className={inputClass} /></Field></div><Field label="Catatan"><textarea rows="3" value={assessment.notes} onChange={(e) => setAssessment({ ...assessment, notes: e.target.value })} className={inputClass} /></Field><button disabled={loading} className={buttonClass}><TrendingUp size={17} /> Simpan Penilaian</button></form></Card><Card className="p-6"><h2 className="mb-4 font-bold text-navy-950">Riwayat penilaian</h2><div className="max-h-80 space-y-3 overflow-y-auto">{history.slice(0, 12).map((item) => { const skill = skills.find((s) => s.id === item.skill_id); return <div key={item.id} className="rounded-xl border border-slate-100 p-3 text-sm"><div className="flex justify-between gap-3"><strong>{skill?.name || 'Skill dihapus'}</strong><Badge tone={item.level === 'advanced' ? 'green' : item.level === 'intermediate' ? 'blue' : 'amber'}>{labels[item.level]}</Badge></div><p className="mt-1 text-xs text-slate-400">{item.assessment_date}</p></div> })}{!history.length && <p className="text-sm text-slate-400">Belum ada riwayat.</p>}</div></Card></div>
    </div>
    <Modal open={!!editing || form.name} title={editing ? 'Edit Skill' : 'Tambah Skill'} onClose={() => { setEditing(null); setForm(empty) }}><form onSubmit={save} className="space-y-4"><Field label="Nama skill"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Contoh: React" /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Kategori"><select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className={inputClass}><option value="">Tanpa kategori</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field><Field label="Level awal"><select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className={inputClass}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field></div><Field label="Catatan"><textarea rows="4" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass} placeholder="Teknologi, konteks, atau target skill" /></Field><div className="flex justify-between gap-3"><button type="button" onClick={() => editing && remove(editing.id)} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"><Trash2 size={16} /> Hapus</button><div className="flex gap-3"><button type="button" onClick={() => { setEditing(null); setForm(empty) }} className={secondaryButtonClass}>Batal</button><button disabled={loading} className={buttonClass}>{loading ? 'Menyimpan…' : 'Simpan'}</button></div></div></form></Modal>
  </>
}
