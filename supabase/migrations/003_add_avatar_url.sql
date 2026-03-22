-- ============================================================
-- Project Chronos V2 — Add Avatar URL
-- Run this in your Supabase SQL Editor AFTER 002_v2_features.sql
-- ============================================================

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS avatar_url TEXT;
