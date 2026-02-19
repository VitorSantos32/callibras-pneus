-- Script para adicionar campos de mecânicos e comissões na tabela de serviços (atendimentos)
-- Suporta MÚLTIPLOS mecânicos por atendimento, cada um com sua própria comissão
-- Execute este script no seu banco de dados Supabase

-- Adicionar coluna JSONB para armazenar múltiplos mecânicos com suas comissões
-- Estrutura: [{ "id": "uuid", "name": "Nome", "service_description": "Serviço feito", "commission_rate": 5.0, "commission_value": 50.00 }, ...]
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS mechanics JSONB DEFAULT '[]'::jsonb;

-- Adicionar coluna para o total de comissões (soma de todas as comissões dos mecânicos)
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS total_commission DECIMAL(10, 2) DEFAULT 0;

-- Criar índice GIN para melhorar performance nas buscas dentro do JSONB
CREATE INDEX IF NOT EXISTS idx_services_mechanics ON public.services USING GIN (mechanics);

-- Comentários para documentação
COMMENT ON COLUMN public.services.mechanics IS 'Array JSON com mecânicos e suas comissões: [{id, name, service_description, commission_rate, commission_value}]';
COMMENT ON COLUMN public.services.total_commission IS 'Soma total de todas as comissões dos mecânicos neste serviço (R$)';
