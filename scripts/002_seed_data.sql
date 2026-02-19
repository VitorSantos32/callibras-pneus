-- Updated instructions - no users table to seed
-- This file contains instructions for creating users
-- Users must be created through Supabase Auth Dashboard

-- Instructions:
-- 1. Go to Supabase Dashboard > Authentication > Users
-- 2. Click "Add user" and create:
--
--    Admin user:
--    - Email: admin@callibras.com
--    - Password: (choose a secure password)
--    - User Metadata (JSON):
--      {
--        "role": "admin"
--      }
--
--    Employee user:
--    - Email: funcionario@callibras.com  
--    - Password: (choose a secure password)
--    - User Metadata (JSON):
--      {
--        "role": "funcionario"
--      }

-- Sample data for testing
INSERT INTO public.clients (name, email, phone, address) VALUES
  ('João Silva', 'joao@email.com', '(11) 98765-4321', 'Rua A, 123'),
  ('Maria Santos', 'maria@email.com', '(11) 91234-5678', 'Av. B, 456'),
  ('Pedro Oliveira', 'pedro@email.com', '(11) 99999-8888', 'Rua C, 789')
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, category, price, stock, description) VALUES
  ('Pneu Pirelli 195/65 R15', 'Pneus', 450.00, 20, 'Pneu de alta performance'),
  ('Alinhamento', 'Serviços', 150.00, 999, 'Alinhamento computadorizado'),
  ('Balanceamento', 'Serviços', 80.00, 999, 'Balanceamento de rodas'),
  ('Óleo 5W30', 'Lubrificantes', 89.90, 30, 'Óleo sintético premium')
ON CONFLICT DO NOTHING;
