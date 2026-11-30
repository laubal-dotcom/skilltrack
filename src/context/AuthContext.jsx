import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = async (userId) => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    if (error) throw error
    setProfile(data)
  }

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return }
    let active = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      setSession(data.session)
      if (data.session?.user) {
        try { await loadProfile(data.session.user.id) } finally { if (active) setLoading(false) }
      } else if (active) setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession)
      if (nextSession?.user) await loadProfile(nextSession.user.id)
      else setProfile(null)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  const value = useMemo(() => ({
    session,
    profile,
    loading,
    user: session?.user ?? null,
    isAdmin: profile?.role === 'admin',
    refreshProfile: () => session?.user ? loadProfile(session.user.id) : Promise.resolve(),
    signOut: () => supabase ? supabase.auth.signOut() : Promise.resolve(),
  }), [session, profile, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
