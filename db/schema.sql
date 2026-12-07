-- PostgreSQL schema for Neon.tech
-- Run this SQL in the Neon SQL Editor to create the prompts table

CREATE TABLE IF NOT EXISTS prompts (
  id SERIAL PRIMARY KEY,
  mode VARCHAR(16) NOT NULL DEFAULT 'image',
  subject TEXT NOT NULL DEFAULT '',
  style VARCHAR(64) NOT NULL DEFAULT 'photorealistic',
  aspect_ratio VARCHAR(16) NOT NULL DEFAULT '9:16',
  is_product_mode BOOLEAN NOT NULL DEFAULT FALSE,
  product_name TEXT NOT NULL DEFAULT '',
  product_highlights TEXT NOT NULL DEFAULT '',
  camera_movement VARCHAR(64) NOT NULL DEFAULT 'slow-push',
  enable_voiceover BOOLEAN NOT NULL DEFAULT FALSE,
  voice_persona VARCHAR(64) NOT NULL DEFAULT '',
  voice_script TEXT NOT NULL DEFAULT '',
  final_prompt TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON prompts (created_at DESC);
