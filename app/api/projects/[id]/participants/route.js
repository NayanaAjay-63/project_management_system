import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request, { params }) {
  try {
    const supabase = await createClient()
    const { id: project_id } = params
    const body = await request.json()
    const { user_id } = body

    const { data, error } = await supabase
      .from('project_participants')
      .insert({ project_id, user_id })
      .select()

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  try {
    const supabase = await createClient()
    const { id: project_id } = params
    const { searchParams } = new URL(request.url)
    const user_id = searchParams.get('userId')

    const { error } = await supabase
      .from('project_participants')
      .delete()
      .match({ project_id, user_id })

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
