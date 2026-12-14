# Ativar o banco de dados (quando a loja contratar)

Hoje o painel roda em **modo demonstração**: os dados ficam salvos no navegador de quem usa.
Serve para apresentar, mas **não é para produção** (cada aparelho tem sua cópia e a checagem
de permissão roda no próprio navegador).

Para produção, o banco fica **na conta Supabase da loja**:

1. Criar o projeto Supabase na conta da Dom Gabriel (região São Paulo, `sa-east-1`).
2. SQL Editor → rodar `supabase/schema.sql` (tabelas, regras de acesso RLS e bucket de fotos).
3. Authentication → criar o usuário do dono (e-mail + senha) e inserir o perfil:
   `insert into public.users (id, store_id, name, email, role) select '<id do auth>', id, 'Nome', 'email', 'admin' from public.stores where slug = 'dom-gabriel';`
4. Preencher `.env.local` a partir de `.env.example` (URL e chave pública) e `NEXT_PUBLIC_DATA_MODE=supabase`.
5. Implementar `src/lib/repo/supabase.ts` seguindo o contrato `Repository` (`src/lib/repo/types.ts`)
   e importar os dados atuais (seed em `src/data/`). Os componentes não mudam.
6. Publicar na Vercel com as mesmas variáveis de ambiente.

Segurança em produção: senhas com hash no Supabase Auth, permissões verificadas no banco (RLS):
editor não consegue alterar aparência nem usuários mesmo chamando a API direto; fotos só podem
ser enviadas por usuários da loja; a chave `service_role` nunca vai para o navegador.
