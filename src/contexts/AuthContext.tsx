import React, { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { CreateUserData } from '../types'

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  createUser: (userData: CreateUserData) => Promise<{ user: User | null }>
  users: User[]
  loadUsers: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    // Récupérer la session initiale
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Écouter les changements d'authentification
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    // Compte admin hardcodé
    if (email === 'LPasquier49' && password === 'PFCR1Admin') {
      const adminUser = {
        id: 'admin-hardcoded',
        email: 'LPasquier49',
        user_metadata: {
          role: 'admin',
          full_name: 'Laurent Pasquier',
          username: 'LPasquier49'
        },
        created_at: new Date().toISOString()
      }
      setUser(adminUser as any)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  // Création utilisateur sans client admin (version front sécurisée)
  const createUser = async (userData: CreateUserData) => {
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: {
          role: userData.role,
          full_name: userData.fullName,
          username: userData.username,
          position: userData.position,
          jersey_number: userData.jerseyNumber
        }
      }
    })

    if (error) throw error

    await loadUsers()
    return { user: data.user }
  }

  // Liste des utilisateurs limitée à l'utilisateur connecté
  const loadUsers = async () => {
    const { data: sessionData } = await supabase.auth.getSession()
    if (sessionData?.session?.user) {
      setUsers([sessionData.session.user])
    } else {
      setUsers([])
    }
  }

  const value = {
    user,
    loading,
    signIn,
    signOut,
    createUser,
    users,
    loadUsers
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
