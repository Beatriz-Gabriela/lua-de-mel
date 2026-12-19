# Configuração do Supabase — LUA

Esta pasta contém a infraestrutura para compartilhar o mesmo planejamento entre os dispositivos do casal.

## 1. Criar o projeto

1. Acesse https://supabase.com/dashboard e entre/crie sua conta administrativa.
2. Crie um projeto chamado `lua-casal`.
3. Escolha a região **South America (São Paulo)**.
4. Defina uma senha forte para o banco de dados e guarde-a no gerenciador de senhas. Ela não é o código que vocês usarão no aplicativo.
5. Aguarde o projeto ficar pronto.

A conta Supabase é apenas para administrar a infraestrutura. Beatriz e Bárbara não precisarão entrar no painel Supabase.

## 2. Criar as tabelas e o armazenamento privado

1. No painel do projeto, abra **SQL Editor**.
2. Crie uma consulta, copie todo o conteúdo de `supabase/schema.sql` e execute.
3. O script cria uma única área de dados compartilhada, protege o acesso direto pelo navegador e cria um bucket privado para anexos.

## 3. Configurar a API protegida

A função `supabase/functions/lua-api/index.ts` é a única porta de acesso aos dados. A chave administrativa do Supabase fica exclusivamente no servidor, nunca no JavaScript publicado no GitHub Pages.

No terminal, com a CLI do Supabase instalada e autenticada:

```bash
supabase link --project-ref SEU_PROJECT_REF
supabase secrets set LUA_SHARED_CODE="ESCOLHA_UM_CODIGO_LONGO_E_UNICO"
supabase functions deploy lua-api
```

O código compartilhado deve ter pelo menos 8 caracteres. Prefiram uma frase-código longa e difícil de adivinhar. Não coloquem esse código no repositório nem o enviem em mensagens.

A função usa automaticamente as variáveis gerenciadas `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` do ambiente de Edge Functions.

## 4. Dados necessários para conectar a interface

No painel do projeto, em **Project Settings → API**, obtenha:
- Project URL
- Publishable key (ou a chave anon legada)

Esses dois valores identificam o projeto e podem ser usados no cliente. **Nunca compartilhe nem publique a secret/service_role key.**

Envie apenas a Project URL e a Publishable/anon key para configurar a interface do LUA. O código compartilhado deve ser digitado diretamente no aplicativo por vocês.

## 5. Migração dos dados existentes

Não apague os dados do navegador em que o LUA já foi utilizado. A primeira sincronização será feita a partir desse dispositivo, enviando roteiro, orçamento, movimentações, reservas e anexos locais para a nuvem. Só depois de conferir os dados na nuvem vocês devem abrir o app no segundo dispositivo.

## Arquitetura e segurança

- O site continua hospedado no GitHub Pages.
- O banco guarda um único estado compartilhado do aplicativo.
- A Edge Function valida o código compartilhado antes de qualquer operação.
- A chave service-role existe somente no ambiente da função.
- A tabela não concede leitura/escrita direta a usuários anônimos ou autenticados.
- Os anexos ficam em bucket privado e são acessados por URLs temporárias.
- A gravação usa controle de versão para detectar edições simultâneas em dispositivos diferentes.

O código de acesso é compartilhado: qualquer pessoa que o conheça poderá ver e alterar os dados. Não usem um código que já utilizam em outros serviços.
