-- Script para adicionar coluna commission_rate na tabela employees existente
-- Execute este script ANTES do script 007_add_mechanic_to_services.sql

-- Adicionar coluna commission_rate se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'employees' 
    AND column_name = 'commission_rate'
  ) THEN
    ALTER TABLE public.employees ADD COLUMN commission_rate DECIMAL(5, 2) DEFAULT 5.0;
    COMMENT ON COLUMN public.employees.commission_rate IS 'Taxa de comissão padrão do funcionário em percentual (%)';
  END IF;
END $$;

-- Adicionar coluna active se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'employees' 
    AND column_name = 'active'
  ) THEN
    ALTER TABLE public.employees ADD COLUMN active BOOLEAN DEFAULT true;
  END IF;
END $$;

-- Criar índice para melhorar performance (se não existir)
CREATE INDEX IF NOT EXISTS idx_employees_active ON public.employees(active);
CREATE INDEX IF NOT EXISTS idx_employees_name ON public.employees(name);
