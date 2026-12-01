export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="mb-1 text-sm font-semibold uppercase tracking-[0.14em] text-violet-600">{eyebrow}</p><h1 className="text-3xl font-bold tracking-tight text-navy-950">{title}</h1><p className="mt-2 max-w-2xl text-slate-500">{description}</p></div>
      {action}
    </div>
  )
}

export function Card({ children, className = '' }) {
  return <section className={`min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</section>
}

export function Badge({ children, tone = 'violet' }) {
  const tones = { violet: 'bg-violet-50 text-violet-700', green: 'bg-emerald-50 text-emerald-700', blue: 'bg-blue-50 text-blue-700', amber: 'bg-amber-50 text-amber-700', slate: 'bg-slate-100 text-slate-600' }
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>
}

export function Field({ label, children, hint }) {
  return <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}</label>
}

export const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100'
export const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50'
export const secondaryButtonClass = 'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition hover:border-violet-400 hover:text-violet-700'

export function Modal({ open, title, children, onClose }) {
  if (!open) return null
  return <div className="fixed inset-0 z-50 grid place-items-center bg-navy-950/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"><div className="mb-6 flex items-center justify-between"><h2 className="text-xl font-bold text-navy-950">{title}</h2><button onClick={onClose} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100">Tutup</button></div>{children}</div></div>
}
