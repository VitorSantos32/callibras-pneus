-- Remove client_id references and add client fields directly to sales and services tables
ALTER TABLE public.sales 
  DROP COLUMN IF EXISTS client_id,
  ADD COLUMN IF NOT EXISTS client_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS client_phone TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS vehicle_plate TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_model TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_km INTEGER;

ALTER TABLE public.services
  DROP COLUMN IF EXISTS client_id,
  ADD COLUMN IF NOT EXISTS client_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS client_phone TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS vehicle_plate TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_model TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_km INTEGER;

-- Drop clients table completely
DROP TABLE IF EXISTS public.clients CASCADE;
