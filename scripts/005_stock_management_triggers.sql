-- Função para diminuir estoque quando uma venda é criada
CREATE OR REPLACE FUNCTION decrease_stock_on_sale()
RETURNS TRIGGER AS $$
BEGIN
  -- Diminui o estoque do produto
  UPDATE products
  SET stock = stock - NEW.quantity
  WHERE id = NEW.product_id;
  
  -- Verifica se há estoque suficiente
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Produto não encontrado';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para restaurar estoque quando uma venda é deletada
CREATE OR REPLACE FUNCTION restore_stock_on_sale_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- Restaura o estoque do produto
  UPDATE products
  SET stock = stock + OLD.quantity
  WHERE id = OLD.product_id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Remove triggers existentes se houver
DROP TRIGGER IF EXISTS trigger_decrease_stock_on_sale ON sales;
DROP TRIGGER IF EXISTS trigger_restore_stock_on_sale_delete ON sales;
DROP TRIGGER IF EXISTS trigger_decrease_stock_on_service ON services;
DROP TRIGGER IF EXISTS trigger_restore_stock_on_service_delete ON services;

-- Remove funções antigas de service se existirem
DROP FUNCTION IF EXISTS decrease_stock_on_service();
DROP FUNCTION IF EXISTS restore_stock_on_service_delete();

-- Cria trigger para diminuir estoque ao criar venda
CREATE TRIGGER trigger_decrease_stock_on_sale
  AFTER INSERT ON sales
  FOR EACH ROW
  EXECUTE FUNCTION decrease_stock_on_sale();

-- Cria trigger para restaurar estoque ao deletar venda
CREATE TRIGGER trigger_restore_stock_on_sale_delete
  BEFORE DELETE ON sales
  FOR EACH ROW
  EXECUTE FUNCTION restore_stock_on_sale_delete();
