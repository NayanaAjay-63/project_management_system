import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title, description } = body

    const { data: project, error } = await supabase
      .from('projects')
      .insert({ title, description, owner_id: user.id })
      .select()
      .single()

    if (error) throw error

    // Auto-add creator as participant
    await supabase.from('project_participants').insert({
      project_id: project.id,
      user_id: user.id,
    })

    return NextResponse.json(project)
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
