# Catálogo, solicitação pelo WhatsApp e Pix simples

Status: ready-for-human
Resolution: resolved
Validation: preencher catálogo e dados reais de WhatsApp/Pix e validar os destinos antes do uso em produção; campos mantidos vazios a pedido do responsável.

Escopo confirmado pelo responsável na entrevista de 2026-10-18. Implementação autorizada em seguida, neste chat. O responsável escolheu manter os dados reais de WhatsApp e Pix vazios por enquanto; as respectivas ações devem permanecer indisponíveis até a configuração.

## Objetivo

Permitir ao cliente montar uma solicitação sem login e levá-la ao WhatsApp da confeiteira. A confeiteira organiza os pedidos na conversa, confirma disponibilidade e valor e usa um gerador Pix do próprio app para cobrar, conferindo o recebimento no banco.

## Jornada do cliente

- Consultar e buscar produtos no catálogo, com preços e fotos disponíveis.
- Adicionar produtos e quantidades ao carrinho.
- Informar nome, retirada ou entrega, endereço obrigatório na entrega, data desejada e observações opcionais. Não pedir telefone.
- Aceitar qualquer data futura, sem restrição por dia da semana ou antecedência de dois dias. A data continua sujeita à confirmação da confeiteira.
- Exibir itens, preços, subtotal, taxa de entrega quando aplicável e total estimado, com aviso de confirmação de disponibilidade e valor na conversa.
- Abrir o WhatsApp da confeiteira com o resumo preenchido. O cliente ainda precisa tocar em Enviar no WhatsApp; abrir o link não comprova envio.
- Oferecer também copiar o resumo, inclusive quando o WhatsApp não puder ser aberto.
- Manter o rascunho nesta aba após abrir o WhatsApp e oferecer “Limpar pedido”. Não gravar pedidos no servidor.

## Jornada da confeiteira

- Receber a solicitação no WhatsApp, negociar e confirmar disponibilidade e valor.
- Acessar diretamente `/pix`, página pública sem login e sem link no catálogo.
- Informar o valor combinado e gerar Pix Copia e Cola e QR Code estático para a chave da confeiteira configurada pelo desenvolvedor.
- Copiar o código ou baixar o QR Code para compartilhar manualmente na conversa.
- Conferir o recebimento no aplicativo bancário. O app não acompanha pagamentos nem mantém histórico de cobranças.

## Manutenção

- O desenvolvedor mantém produtos, preços, fotos, taxa de entrega, número de WhatsApp e dados do recebedor necessários ao Pix.
- A taxa inicial permanece R$ 15,00, aplicada somente à entrega; retirada não recebe taxa.
- Retirar o painel administrativo, login do cliente e área “Meus pedidos” do fluxo simplificado.
- Dispensar integrações com Mercado Pago, webhooks de pagamento e códigos de autenticação enviados pelo WhatsApp.
- Não haverá gestão de agenda no painel: a disponibilidade será tratada na conversa.

## Limites e cenários de aceitação

- Entrega sem endereço impede continuar; retirada não exige endereço nem inclui taxa.
- Uma data futura pode ser solicitada mesmo que anteriormente estivesse fechada ou não cumprisse a antecedência de dois dias.
- Fechar o WhatsApp sem enviar não esvazia o carrinho nem exibe confirmação de pedido enviado.
- Alterações negociadas na conversa não precisam ser refletidas no app. O gerador recebe o valor informado pela confeiteira independentemente do total estimado do carrinho.
- Gerar um código não significa pagamento recebido. Não há expiração automática, cobrança de uso único ou atualização automática de status prevista.
- Qualquer pessoa com o endereço pode acessar `/pix`; a página não acessa conta bancária nem permite trocar o destinatário configurado.
- A configuração real do número de WhatsApp e dos dados Pix deve ser obtida antes de disponibilizar o fluxo para clientes. Não usar dados fictícios como destino de pedidos ou pagamentos em produção.

## Relação com o fluxo anterior

Esta especificação substitui o escopo de operação descrito em `../pedidos-confeitaria/spec.md`, conforme confirmação de 2026-10-18. O documento anterior permanece como histórico da implementação existente. A simplificação não autoriza apagar dados ou recursos externos já existentes; uma eventual remoção destrutiva deve ser tratada separadamente.

Decisão de arquitetura: [ADR-0001](../../docs/adr/0001-pedidos-no-whatsapp-e-pix-local.md).

## Answer

Fluxo simplificado implementado em 2026-10-18. Evidências e pendência deliberada de configuração em [01 — Implementar fluxo simplificado](issues/01-implementar-fluxo-simplificado.md). Passaram 3 testes de lógica, 10 testes E2E, TypeScript, build de produção e verificação HTTP com a configuração padrão vazia. Código e QR foram verificados sem movimentação financeira ou mensagem real. O app não depende de Supabase ou Mercado Pago; os recursos externos anteriores não foram alterados.
