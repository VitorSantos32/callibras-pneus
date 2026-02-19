-- Script para adicionar campo de comissões acumuladas na tabela employees
-- Este campo armazena o total de comissões acumuladas que ainda não foram pagas ao funcionário

-- Adicionar coluna accumulated_commission se não existir
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS accumulated_commission DECIMAL(10, 2) DEFAULT 0;

-- Adicionar coluna last_commission_reset se não existir (para rastrear quando foi resetado)
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS last_commission_reset TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Criar índice para melhorar performance em queries que filtram por comissão
CREATE INDEX IF NOT EXISTS idx_employees_accumulated_commission ON public.employees(accumulated_commission);

-- Função para calcular e atualizar comissões acumuladas de um funcionário
-- Esta função soma todas as comissões dos atendimentos desde o último reset
CREATE OR REPLACE FUNCTION calculate_employee_commission(employee_id UUID)
RETURNS DECIMAL(10, 2) AS $$
DECLARE
  total_commission DECIMAL(10, 2);
  last_reset TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Buscar a data do último reset
  SELECT last_commission_reset INTO last_reset
  FROM employees
  WHERE id = employee_id;
  
  -- Se não encontrar o funcionário, retorna 0
  IF last_reset IS NULL THEN
    RETURN 0;
  END IF;
  
  -- Somar todas as comissões dos serviços onde o funcionário aparece
  -- nos mechanics JSONB array, considerando apenas serviços criados após o último reset
  SELECT COALESCE(SUM(
    (mechanic->>'commission_value')::DECIMAL
  ), 0) INTO total_commission
  FROM services,
  jsonb_array_elements(mechanics) AS mechanic
  WHERE mechanic->>'id' = employee_id::text
  AND services.created_at >= last_reset
  AND services.status = 'completed';
  
  RETURN total_commission;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função trigger para atualizar comissão acumulada quando um serviço é completado
CREATE OR REPLACE FUNCTION update_employee_commission_on_service()
RETURNS TRIGGER AS $$
DECLARE
  mechanic_record JSONB;
  employee_id_val UUID;
  commission_value DECIMAL(10, 2);
BEGIN
  -- Só atualiza se o status mudou para 'completed'
  IF NEW.status = 'completed' AND (TG_OP = 'INSERT' OR OLD.status != 'completed') THEN
    -- Iterar sobre cada mecânico no array mechanics
    FOR mechanic_record IN SELECT * FROM jsonb_array_elements(NEW.mechanics)
    LOOP
      -- Extrair o ID do funcionário e valor da comissão
      employee_id_val := (mechanic_record->>'id')::UUID;
      commission_value := (mechanic_record->>'commission_value')::DECIMAL;
      
      -- Atualizar a comissão acumulada do funcionário
      UPDATE employees
      SET accumulated_commission = accumulated_commission + commission_value
      WHERE id = employee_id_val;
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Criar trigger para atualizar comissões automaticamente
DROP TRIGGER IF EXISTS trigger_update_employee_commission ON services;
CREATE TRIGGER trigger_update_employee_commission
  AFTER INSERT OR UPDATE ON services
  FOR EACH ROW
  EXECUTE FUNCTION update_employee_commission_on_service();

-- Comentários para documentação
COMMENT ON COLUMN public.employees.accumulated_commission IS 'Total de comissões acumuladas que ainda não foram pagas (R$)';
COMMENT ON COLUMN public.employees.last_commission_reset IS 'Data e hora do último reset de comissões';
COMMENT ON FUNCTION calculate_employee_commission(UUID) IS 'Calcula o total de comissões acumuladas de um funcionário desde o último reset';
COMMENT ON FUNCTION update_employee_commission_on_service() IS 'Atualiza automaticamente as comissões acumuladas quando um serviço é completado';
