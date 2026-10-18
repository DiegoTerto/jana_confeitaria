# 01: Configurar a operação da confeitaria

**What to build:** a administradora consegue acessar o painel e configurar as regras que determinam quando a confeitaria aceita encomendas e quanto cobra pela entrega.

**Blocked by:** None (can start immediately).

**Status:** ready-for-human

**Resolution:** resolved

**Validation:** pending isolated Supabase configuration

- [x] A administradora autenticada consegue configurar a taxa de entrega; o valor inicial é R$ 15,00 e só se aplica a pedidos para entrega.
- [x] A administradora consegue abrir ou fechar cada dia da semana e definir a janela de atendimento de cada dia; inicialmente, segunda-feira está fechada e os demais dias atendem das 08:00 às 18:00.
- [x] A antecedência mínima para encomendas é de dois dias.
- [x] As configurações permanecem salvas quando a administradora retorna ao painel.
- [x] Clientes não autenticados como administradores não conseguem acessar ou alterar essas configurações.

## Answer

Implementado em `82d0d34`, integrado por `072c7fc`: Next.js/TypeScript, autenticação administrativa Supabase e tabela de autorização, RLS e formulário de agenda/taxa salvo por RPC transacional. Migração `20261003010000_operation.sql` configura R$ 15,00, segunda-feira fechada e demais dias 08:00–18:00. A regra de datas usa dois dias de calendário no fuso de São Paulo; aplicação da taxa à entrega segue no ticket 03.

Validação: TypeScript e build passaram; teste de proteção administrativa no navegador passou. O cenário de persistência está preparado e foi ignorado explicitamente nesta sessão, pois o responsável informou não ter Supabase isolado configurado. Os critérios de integração ainda dependem dessa execução.

Conclusão do escopo: a aplicação da taxa somente à entrega foi implementada no ticket 03. Os critérios acima indicam implementação concluída; a validação com serviço real continua pendente de configuração.
