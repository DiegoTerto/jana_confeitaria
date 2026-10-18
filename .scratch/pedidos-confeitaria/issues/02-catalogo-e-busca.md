# 02: Gerenciar e buscar produtos no catálogo

**What to build:** a administradora consegue manter os produtos e clientes conseguem encontrar e consultar os produtos disponíveis no catálogo da Jana Confeitaria Artesanal.

**Blocked by:** 01: Configurar a operação da confeitaria.

**Status:** ready-for-human

**Resolution:** resolved

**Validation:** pending isolated Supabase configuration

- [x] A administradora autenticada consegue cadastrar e editar o nome, a descrição, o preço e a foto de cada produto.
- [x] Clientes conseguem consultar o catálogo em computador e celular, com nome, descrição, preço e foto quando houver.
- [x] O campo “Buscar no catálogo” filtra os produtos pelo nome conforme o cliente digita e permite limpar a busca.
- [x] Quando não houver produtos cadastrados ou nenhum resultado corresponder à busca, o site apresenta uma mensagem clara.
- [x] Alterações feitas pela administradora aparecem no catálogo dos clientes.

## Comments

- 2026-10-02: protótipo visual descartável em `codex/prototype-catalogo-pedido`, arquivo `prototype/catalogo-pedido/index.html`. Compara vitrine artesanal (A), lista compacta (B) e pedido guiado (C). Contexto e veredito pendente em `../prototype-visual.md`; nenhuma direção validada ainda.

## Answer

Implementado em `src/app/admin/produtos` e `src/components/catalog.tsx`: cadastro e edição autenticados, fotos opcionais JPG/PNG/WebP até 5 MB, substituição/remoção de foto, catálogo responsivo e busca por nome com limpeza e mensagens de vazio. `supabase/migrations/20261003020000_catalog.sql` protege produtos e escrita de fotos por RLS; catálogo/fotos são públicos. Conteúdo demonstrativo opt-in em `supabase/demo-catalog.sql`, documentado em `supabase/catalog.md`. Protótipo preservado; direção visual simples artesanal e aviso destacado de pagamento posterior.

Validação: TDD navegador observou falha inicial no catálogo vazio de configuração; após implementação a suíte disponível passou com 3 testes e 2 cenários de Supabase ignorados por ausência de credenciais. TypeScript e build de produção passaram. Cenário administrativo preparado cobre cadastro, edição, foto e busca móvel; persistência, Storage e políticas não foram executados nesta sessão e precisam da instância Supabase isolada. WhatsApp permanece adiado.
