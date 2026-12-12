# Pix simples

A confeiteira acessa `/pix` diretamente após combinar o pedido no WhatsApp. A página é pública e não aparece na navegação do catálogo. Ela informa o valor; o app produz um QR Code estático e seu Pix Copia e Cola, sem chamar banco ou intermediador.

O destinatário vem exclusivamente da configuração local `data/store.json` (`pix.key`, `pix.name`, `pix.city`). Não há campo para o visitante mudar a chave. Dados vazios desativam a geração; configuração parcialmente preenchida ou inválida exige correção pelo desenvolvedor. Validar uma chave aqui significa verificar seu formato, não consultar seu cadastro ou titularidade no banco.

O código usa BR Code, moeda BRL (`986`), valor com duas casas decimais, chave Pix e `txid` não informado (`***`); inclui CRC16/CCITT-FALSE. Nome e cidade são normalizados para o conjunto de caracteres suportado. A chave cadastrada deve ser conferida pelo responsável antes do uso real.

O QR é gerado no navegador, em PNG com margem de quatro módulos e correção de erros M. O código e a imagem ficam apenas no estado da página. Alterar o valor remove o resultado anterior; recarregar remove a cobrança da tela. Códigos já compartilhados não são cancelados por essas ações.

A confeiteira copia o código ou baixa a imagem e compartilha manualmente no WhatsApp. O recebimento deve ser conferido no banco. Não há histórico, prazo de expiração automático, garantia de uso único ou confirmação de pagamento pelo app.

## Verificação

`pnpm test` verifica checksum contra o exemplo oficial e limites de valores. `pnpm test:e2e` verifica o destinatário e o valor no BR Code, copia o código e decodifica o PNG baixado usando `jsqr`, uma biblioteca independente da geração. A suíte também verifica que configuração ausente não gera um código fictício. Isso não equivale a validação de recebimento em uma conta real.

## Referência

[Manual de Padrões para Iniciação do Pix, Banco Central](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf), seções de QR Code estático e exemplo de CRC. A geração da imagem usa [node-qrcode](https://github.com/soldair/node-qrcode).

## Integração anterior

O Mercado Pago e sua rota de webhook foram removidos do app ativo conforme o [ADR-0001](adr/0001-pedidos-no-whatsapp-e-pix-local.md). As notas históricas em `integration-notes.md`, migrações SQL e especificação antiga não descrevem o fluxo atual. Nenhum recurso externo foi apagado; se houver webhook configurado em um ambiente anterior, sua desativação é uma tarefa da operação desse ambiente.
