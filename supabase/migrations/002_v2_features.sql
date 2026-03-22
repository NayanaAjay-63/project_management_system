-- ============================================================
-- Project Chronos V2 — Schema Additions
-- Run this in your Supabase SQL Editor AFTER 001_init.sql
-- ============================================================

-- 1. Add Subtasks to Tasks
ALTER TABLE public.tasks 
ADD COLUMN IF NOT EXISTS subtasks JSONB DEFAULT '[]'::jsonb;


-- 2. Task Comments Table
CREATE TABLE IF NOT EXISTS public.task_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view task comments" ON public.task_comments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.tasks t
      JOIN public.columns c ON c.id = t.column_id
      JOIN public.project_participants pp ON pp.project_id = c.project_id
      WHERE t.id = task_comments.task_id AND pp.user_id = auth.uid()
    )
    OR (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
  );

CREATE POLICY "Participants can insert task comments" ON public.task_comments
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND (
      EXISTS (
        SELECT 1 FROM public.tasks t
        JOIN public.columns c ON c.id = t.column_id
        JOIN public.project_participants pp ON pp.project_id = c.project_id
        WHERE t.id = task_comments.task_id AND pp.user_id = auth.uid()
      )
      OR (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
    )
  );

CREATE POLICY "Users can delete own comments" ON public.task_comments
  FOR DELETE USING (auth.uid() = user_id);

-- Enable Realtime for Comments
ALTER PUBLICATION supabase_realtime ADD TABLE public.task_comments;


-- 3. Supabase Storage: Avatars Bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies
CREATE POLICY "Avatar images are publicly accessible." 
  ON storage.objects FOR SELECT 
  USING ( bucket_id = 'avatars' );

CREATE POLICY "Anyone can upload an avatar." 
  ON storage.objects FOR INSERT 
  WITH CHECK ( bucket_id = 'avatars' );

CREATE POLICY "Users can update their own avatar." 
  ON storage.objects FOR UPDATE 
  USING ( auth.uid() = owner ) WITH CHECK ( bucket_id = 'avatars' );

CREATE POLICY "Users can delete their own avatar." 
  ON storage.objects FOR DELETE 
  USING ( auth.uid() = owner );
