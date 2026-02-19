-- Add vehicle fields to sales table
ALTER TABLE public.sales ADD COLUMN IF NOT EXISTS vehicle_plate TEXT;
ALTER TABLE public.sales ADD COLUMN IF NOT EXISTS vehicle_model TEXT;
ALTER TABLE public.sales ADD COLUMN IF NOT EXISTS vehicle_km INTEGER;

-- Add vehicle fields to services table
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS vehicle_model TEXT;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS vehicle_km INTEGER;

-- Rename license_plate to vehicle_plate for consistency
ALTER TABLE public.services RENAME COLUMN license_plate TO vehicle_plate;
