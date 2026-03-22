'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function login(formData) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (error) {
    return { error: error.message }
  }

  redirect('/dashboard')
}

export async function signup(formData) {
  const supabase = await createClient()

  const full_name = formData.get('full_name')
  const role = formData.get('role')

  const { data, error } = await supabase.auth.signUp({
    email: formData.get('email'),
    password: formData.get('password'),
    options: {
      data: { full_name, role },
    },
  })

  if (error) {
    return { error: error.message }
  }

  if (data?.user) {
    // Insert profile directly from the server action
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      full_name: full_name || 'New User',
      role: role || 'Intern'
    })

    if (profileError) {
      console.error('Profile insertion failed:', profileError)
      return { error: 'Account created, but profile setup failed. Please contact support.' }
    }
  }

  redirect('/dashboard')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/auth/login')
}
