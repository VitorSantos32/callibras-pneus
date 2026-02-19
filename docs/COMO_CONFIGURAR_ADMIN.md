# Como Configurar o Usuário Admin no Supabase

## Passos para tornar admin@callibras.com um Administrador

### Método 1: Via Dashboard do Supabase (Recomendado)

1. Acesse o Dashboard do Supabase: https://supabase.com/dashboard
2. Selecione seu projeto "Callibras Pneus"
3. No menu lateral, clique em **"Authentication"** > **"Users"**
4. Encontre o usuário **admin@callibras.com** na lista
5. Clique nos **três pontinhos (...)** ao lado do usuário
6. Selecione **"Edit user"**
7. Na seção **"Raw User Meta Data"**, cole o seguinte JSON:

\`\`\`json
{
  "role": "admin"
}
\`\`\`

8. Clique em **"Save"**
9. Pronto! O usuário agora é administrador

### Método 2: Via SQL Editor (Alternativo)

Se preferir usar SQL, siga estes passos:

1. Acesse o Dashboard do Supabase
2. No menu lateral, clique em **"SQL Editor"**
3. Clique em **"New query"**
4. Cole o seguinte código SQL:

\`\`\`sql
-- Atualizar o metadata do usuário admin@callibras.com
UPDATE auth.users
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{role}',
  '"admin"'::jsonb
)
WHERE email = 'admin@callibras.com';
\`\`\`

5. Clique em **"Run"** para executar
6. Verifique se foi atualizado com sucesso

## Criando Usuário Funcionário

Para criar um usuário funcionário, siga os mesmos passos, mas no passo 7 use:

\`\`\`json
{
  "role": "funcionario"
}
\`\`\`

## Permissões de Cada Role

### Admin
- **Visualiza**: Todas as telas (Dashboard, Produtos, Vendas, Atendimentos, Relatórios)
- **Pode**: Criar, editar e excluir produtos, vendas e atendimentos
- **Acesso total** ao sistema

### Funcionário
- **Visualiza**: Apenas Produtos, Vendas e Atendimentos
- **Pode**: Adicionar produtos, vendas e atendimentos
- **Não pode**: Editar ou excluir registros
- **Não acessa**: Relatórios

## Testando as Permissões

1. Faça logout do sistema
2. Faça login com **admin@callibras.com** / **Admin@123**
3. Verifique se tem acesso a todas as funcionalidades
4. Teste criar, editar e excluir um produto
5. Verifique se consegue acessar a aba Relatórios

## Solução de Problemas

### O usuário não está sendo reconhecido como admin

1. Verifique se o metadata foi salvo corretamente:
\`\`\`sql
SELECT email, raw_user_meta_data 
FROM auth.users 
WHERE email = 'admin@callibras.com';
\`\`\`

2. Certifique-se de que o campo é exatamente `"role": "admin"` (minúsculas)

3. Faça logout completo e login novamente para o JWT ser atualizado

### O sistema ainda não mostra todas as abas

1. Limpe o cache do navegador (Ctrl + Shift + Delete)
2. Faça logout e login novamente
3. Verifique se as políticas RLS foram criadas corretamente no banco

## Scripts SQL Necessários

Certifique-se de que os seguintes scripts foram executados no Supabase:

1. ✅ `001_create_tables.sql` - Criar tabelas
2. ✅ `002_seed_data.sql` - Dados iniciais (opcional)
3. ✅ `005_stock_management_triggers.sql` - Triggers de estoque

Todos os scripts estão na pasta `/scripts` do projeto.
