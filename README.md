# SIgo — Frontend SaaS

Base inicial do frontend SIgo, preparado para o projeto Supabase existente.

## Stack
- Next.js 15.3.3 / App Router
- React 19
- Tailwind CSS 4
- Supabase Auth + `@supabase/ssr`
- Zustand para estado global da interface
- Supabase Realtime para presença e atualização de tabelas

## Instalação
1. Instale Node.js 22 ou superior (Bun atual também é compatível).
2. Copie `.env.example` para `.env.local`.
3. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com os valores do projeto Supabase SIgo.
4. Execute `bun install` (ou `npm install`).
5. Execute `bun dev` (ou `npm run dev`).

## Segurança
- O frontend usa apenas a chave publishable/anon.
- Nunca colocar `service_role` ou uma secret key em variáveis `NEXT_PUBLIC_*`.
- A empresa ativa e o papel são obtidos de `public.usuarios` com `usuario_id = auth.uid()`.
- As consultas são feitas com a sessão do utilizador; o isolamento final é responsabilidade das políticas RLS.
- Não usar `user_metadata` para autorizar papéis ou empresas.

## Multi-tenant e subdomínios
O banco atual tem `empresa_mestra` e `usuarios`, mas `empresa_mestra` ainda não tem uma coluna `slug`. O middleware extrai o subdomínio e encaminha-o no header `x-sigo-tenant`. O script `supabase/manual/enable_company_subdomains.sql` prepara a coluna e índice único, mas ainda não foi aplicado. O servidor compara o slug com a empresa autenticada quando a coluna existir; sem esse script aplicado, usar o domínio raiz. A resolução completa do subdomínio só deve ser ativada depois de:
1. Rever e aplicar o script SQL manual.
2. Atribuir um slug único a cada empresa.
3. Configurar DNS wildcard (`*.seudominio`) e domínio wildcard no alojamento.
4. Validar que o slug corresponde à empresa da associação do utilizador autenticado. A associação e RLS continuam a ser a autoridade; o subdomínio nunca concede acesso por si só.

## Módulos
O dashboard usa as views `vw_ocupacao_base`, `vw_disponibilidade_camas` e `vw_faturacao_cliente`, além da tabela `despesa`.
Os módulos consultam tabelas existentes e chamam RPCs já encontradas no banco. A criação de despesas usa INSERT apenas nos campos permitidos; o trigger `preparar_despesa_insert` atribui empresa/utilizador, calcula o total e força os estados iniciais pendentes. Os formulários de aprovação, pagamento de despesas e emissão de faturas só aparecem para papéis autorizados pelas funções existentes. RPCs:
- `registar_checkin(p_reserva_id)`
- `transferir_cama(p_hospedagem_id, p_cama_destino_id, p_motivo)`
- `registar_checkout(p_hospedagem_id, p_motivo)`
- `decidir_despesa(p_despesa_id, p_aprovar, p_motivo)`
- `emitir_fatura_hospedagem(p_hospedagem_id, p_data_vencimento)`
- `registar_pagamento_fatura(p_fatura_id, p_valor, p_metodo, p_referencia, p_observacoes)`
- `registar_pagamento_despesa(p_despesa_id, p_valor, p_metodo, p_referencia, p_observacoes)` (apenas gestão)

## Documentos e fotografias
As tabelas de metadados existem. O Storage do projeto ainda não tem o bucket `sigo-documentos`. Criar o bucket como privado através do Dashboard do Supabase com o nome `sigo-documentos`. As políticas multi-tenant de leitura, upload e remoção já foram criadas em `storage.objects`, restringindo o primeiro segmento do caminho ao UUID da empresa. O bucket ainda não existe. O componente apresenta a mensagem de erro do Storage se o bucket/policies ainda não estiverem preparados.

## Colaboração
A presença usa canais privados por empresa, com políticas RLS em `realtime.messages`. As tabelas operacionais foram adicionadas à publicação `supabase_realtime`; as listas usam Postgres Changes e respeitam RLS. A lixeira com soft delete está disponível para fornecedores e documentos, usando `deleted_at` e `deleted_by`. O seletor rápido de emojis está disponível nos campos de observações de despesas e fornecedores. Cursores e seleção de texto colaborativos devem ser ligados a um editor específico de observações/notas técnicas numa fase seguinte; a otimização otimista das ações também fica para a próxima iteração.

## Estado verificado em 09/12/2026
- O projeto Supabase tem RLS ativo nas 9 tabelas operacionais verificadas.
- `reserva`, `hospedagem`, `movimentacao_cama`, `despesa`, `fornecedor`, `fatura`, `pagamento`, `documento` e `registo_fotografico` foram adicionadas à publicação Realtime.
- Políticas privadas de presença por empresa foram criadas em `realtime.messages`. No Dashboard, confirmar que `Realtime > Settings > Allow public access` está desativado para impor canais privados em produção.
- Permissões RPC foram revistas: funções de trigger/event trigger deixaram de ser executáveis por `anon`/`authenticated`; RPCs de negócio continuam acessíveis apenas a `authenticated`, não a `anon`.
- Foi criado o trigger de preparação de despesas, que calcula `valor_total` e define empresa, autor e estados iniciais sem conceder escrita direta nesses campos.
- Políticas de Storage por empresa foram criadas, mas o bucket `sigo-documentos` ainda não existe.
- Não foi possível instalar dependências nem executar typecheck/build neste ambiente; o `npm install` excedeu o tempo disponível. A aplicação ainda precisa de validação funcional com contas de teste.
- O slug de subdomínio ainda não foi aplicado e precisa de DNS wildcard e domínio wildcard no serviço de alojamento.
- O Supabase Advisor ainda assinala funções `SECURITY DEFINER` intencionalmente acessíveis a `authenticated`, objetos visíveis no schema GraphQL e a proteção contra palavras-passe comprometidas desativada. RLS continua a controlar a leitura das linhas; recomenda-se rever os avisos e ativar a proteção de palavras-passe no painel Auth.
