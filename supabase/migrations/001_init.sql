-- ============================================================
-- Project Chronos — Database Schema & RLS Policies
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Role Enumeration
CREATE TYPE user_role AS ENUM (
  'CEO', 'HR', 'Manager', 'TeamLead',
  'Developer', 'Associate', 'Executive', 'Intern', 'Temp'
);

-- ============================================================
-- 1. Profiles (Extends Supabase Auth)
-- ============================================================
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'Intern',
  avatar_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'New User'),
    COALESCE((new.raw_user_meta_data->>'role'), 'Intern')::user_role
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Profiles RLS
CREATE POLICY "Users can view all profiles" ON profiles
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- ============================================================
-- 2. Projects
-- ============================================================
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  owner_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- CEO/HR see all; others see only their assigned projects
CREATE POLICY "Participant View Policy" ON projects
  FOR SELECT USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
    OR EXISTS (
      SELECT 1 FROM project_participants
      WHERE project_participants.project_id = projects.id
      AND project_participants.user_id = auth.uid()
    )
  );

CREATE POLICY "Managers and above can create projects" ON projects
  FOR INSERT WITH CHECK (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR', 'Manager')
  );

CREATE POLICY "Owners can update projects" ON projects
  FOR UPDATE USING (
    owner_id = auth.uid()
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
  );

CREATE POLICY "Owners can delete projects" ON projects
  FOR DELETE USING (
    owner_id = auth.uid()
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
  );

-- ============================================================
-- 3. Project Participants (RBAC Junction)
-- ============================================================
CREATE TABLE project_participants (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, user_id)
);

ALTER TABLE project_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their memberships" ON project_participants
  FOR SELECT USING (
    auth.uid() = user_id
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR', 'Manager')
  );

CREATE POLICY "Admins can manage participants" ON project_participants
  FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR', 'Manager')
  );

-- ============================================================
-- 4. Columns
-- ============================================================
CREATE TABLE columns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE columns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view columns" ON columns
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM project_participants
      WHERE project_participants.project_id = columns.project_id
      AND project_participants.user_id = auth.uid()
    )
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
  );

CREATE POLICY "Participants can manage columns" ON columns
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM project_participants
      WHERE project_participants.project_id = columns.project_id
      AND project_participants.user_id = auth.uid()
    )
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
  );

-- ============================================================
-- 5. Tasks
-- ============================================================
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  column_id UUID REFERENCES columns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  position INT NOT NULL DEFAULT 0,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view tasks" ON tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM columns c
      JOIN project_participants pp ON pp.project_id = c.project_id
      WHERE c.id = tasks.column_id AND pp.user_id = auth.uid()
    )
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
  );

CREATE POLICY "Participants can manage tasks" ON tasks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM columns c
      JOIN project_participants pp ON pp.project_id = c.project_id
      WHERE c.id = tasks.column_id AND pp.user_id = auth.uid()
    )
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('CEO', 'HR')
  );

-- Auto-update updated_at on tasks
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- ============================================================
-- Enable Realtime on tasks and columns
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE columns;
ALTER PUBLICATION supabase_realtime ADD TABLE project_participants;
