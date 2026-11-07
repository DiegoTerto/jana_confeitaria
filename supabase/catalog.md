# Catálogo e fotos

Aplicar `migrations/20261003020000_catalog.sql` após a configuração da operação. Ela cria produtos e o bucket público `product-photos`; somente administradoras autorizadas em `admin_users` podem escrever produtos e fotos. O painel aceita JPG, PNG ou WebP de até 5 MB. O limite da requisição de Server Actions é 6 MB para acomodar o formulário.

O catálogo no banco começa vazio. `demo-catalog.sql` é um seed **opcional**, executado manualmente pelo SQL Editor apenas em ambiente demonstrativo. Os nomes, descrições e preços são identificados como ilustrativos. Não é uma migration e não é aplicado automaticamente.

Sem credenciais Supabase, a home permite consultar os 48 sabores do cardápio oficial fornecido pelo usuário (`src/lib/official-menu.ts`) e montar uma sacola local. Esses registros não são produtos persistidos e não podem ser enviados como pedidos. A seleção usa a chave de sessão `jana-selecao-cardapio-v1`, distinta de `jana-encomenda-v1`, e aceita apenas IDs `official-...`; o rascunho real continua aceitando apenas IDs de produtos UUID. Com o Supabase configurado, a home utiliza exclusivamente os produtos atuais do banco; uma loja vazia ou com falha de conexão não recebe o catálogo de referência como substituto. Não houve importação automática, mudança de esquema ou escrita no banco.

Sem foto, a interface usa uma ilustração SVG identificada. Substitua por fotos e informações reais no painel `/admin/produtos`. Ao editar, a administradora pode substituir ou remover a foto; fotos anteriores são removidas após o produto ser salvo.

O cenário Playwright `admin-catalog.spec.ts` usa uma administradora temporária na instância Supabase isolada, cadastra e edita um produto com foto, e verifica o catálogo e a busca móvel. Esses produtos ficam na instância de testes para permitir inspeção; nunca use a base produtiva. O cenário não é executado enquanto as credenciais isoladas não forem configuradas.
