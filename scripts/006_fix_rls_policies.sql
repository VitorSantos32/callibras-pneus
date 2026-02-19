-- Remove políticas antigas que causam recursão infinita
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can view their own data" ON public.users;
DROP POLICY IF EXISTS "Only admins can delete products" ON public.products;
DROP POLICY IF EXISTS "Only admins can update products" ON public.products;
DROP POLICY IF EXISTS "Only admins can delete sales" ON public.sales;
DROP POLICY IF EXISTS "Only admins can update sales" ON public.sales;
DROP POLICY IF EXISTS "Only admins can delete services" ON public.services;
DROP POLICY IF EXISTS "Only admins can update services" ON public.services;

-- Cria novas políticas usando auth.jwt() para evitar recursão
-- Políticas para users
CREATE POLICY "Users can view their own data" ON public.users
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Políticas para products
CREATE POLICY "Only admins can delete products" ON public.products
  FOR DELETE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Only admins can update products" ON public.products
  FOR UPDATE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Políticas para sales
CREATE POLICY "Only admins can delete sales" ON public.sales
  FOR DELETE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Only admins can update sales" ON public.sales
  FOR UPDATE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Políticas para services
CREATE POLICY "Only admins can delete services" ON public.services
  FOR DELETE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Only admins can update services" ON public.services
  FOR UPDATE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );
