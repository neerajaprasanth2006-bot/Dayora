import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthError, Session, User } from '@supabase/supabase-js'
import { supabase, supabaseConfigured } from './supabase'

export type AuthResult = { error: string | null }

type AuthContextValue = {
  configured: boolean
  loading: boolean
  session: Session | null
  user: User | null
  signUp: (input: {
    email: string
    password: string
    firstName: string
    fullName: string
  }) => Promise<AuthResult & { needsEmailConfirmation: boolean }>
  signIn: (input: { email: string; password: string }) => Promise<AuthResult>
  signOut: () => Promise<AuthResult>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function messageFor(error: AuthError | Error | null): string | null {
  if (!error) return null
  // Supabase returns readable messages; keep them but avoid leaking internals.
  return error.message || 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(supabaseConfigured)

  useEffect(() => {
    if (!supabase) return

    let active = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) {
        // A bad/expired session should not break the app; treat as signed out.
        setSession(null)
      } else {
        setSession(data.session ?? null)
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = useCallback<AuthContextValue['signUp']>(async (input) => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.', needsEmailConfirmation: false }
    }

    const email = input.email.trim()
    const password = input.password
    const firstName = input.firstName.trim()
    const fullName = input.fullName.trim() || firstName

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          full_name: fullName,
        },
      },
    })

    if (error) return { error: messageFor(error), needsEmailConfirmation: false }

    // When email confirmation is enabled, Supabase returns a user but no session.
    const needsEmailConfirmation = Boolean(data.user && !data.session)
    return { error: null, needsEmailConfirmation }
  }, [])

  const signIn = useCallback(async (input: { email: string; password: string }) => {
    if (!supabase) return { error: 'Supabase is not configured yet.' }

    const { error } = await supabase.auth.signInWithPassword({
      email: input.email.trim(),
      password: input.password,
    })

    return { error: messageFor(error) }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return { error: 'Supabase is not configured yet.' }
    const { error } = await supabase.auth.signOut()
    return { error: messageFor(error) }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: supabaseConfigured,
      loading,
      session,
      user: session?.user ?? null,
      signUp,
      signIn,
      signOut,
    }),
    [loading, session, signUp, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }
  return context
}
