-- Create storage bucket for VTON assets
-- This migration ensures the storage bucket is created correctly

INSERT INTO storage.buckets (id, name, public)
VALUES ('vton-assets', 'vton-assets', true)
ON CONFLICT (id) DO NOTHING;