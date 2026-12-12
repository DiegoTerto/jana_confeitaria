# Implementar catálogo, WhatsApp e Pix local

Status: ready-for-human
Resolution: resolved
Validation: preencher catálogo e dados reais de WhatsApp/Pix, deliberadamente vazios a pedido do responsável, e conferir os destinos antes do uso em produção.

Implementação autorizada pelo responsável em 2026-10-18, conforme [especificação](../spec.md).

## Critérios de aceitação

- [x] Catálogo e configurações locais mantidos pelo desenvolvedor, sem dependência de serviços externos.
- [x] Carrinho público com dados, revisão, resumo para WhatsApp, cópia e limpeza explícita.
- [x] Gerador Pix estático com valor, Copia e Cola e download do QR Code, sem histórico.
- [x] Remover painel, autenticação, acompanhamento e integrações antigas do app ativo, preservando dados externos.
- [x] Verificar jornada no navegador, código Pix e build; documentar configuração.
- [ ] Validar destinos reais fornecidos pela confeiteira antes de disponibilizar em produção.

## Answer

Implementado em 2026-10-18. `data/store.json` contém catálogo e configurações; os destinos ficam indisponíveis enquanto vazios. Carrinho sem login, data futura sem agenda, resumo com preços estimados, abertura do WhatsApp, cópia automática/manual e limpeza explícita. Gerador em `/pix` com destinatário fixo, código BR Code, QR PNG e conferência manual do recebimento. Painel, autenticação, histórico, integrações e testes do fluxo anterior foram substituídos; SQL e registros históricos preservados, sem acessar ou apagar recursos externos.

Validação: `pnpm test` (3 testes), `pnpm typecheck`, `pnpm test:e2e` (10 testes, nenhum ignorado), `pnpm build` (sem avisos) e verificação HTTP das três páginas no servidor de produção local. Checksum confrontado com exemplo do Banco Central; PNG baixado decodificado por `jsqr` e comparado ao Copia e Cola. Telas de revisão e Pix inspecionadas visualmente em 390px. WhatsApp interceptado nos testes, sem envio real. Rastreamento do build inclui a configuração padrão e não inclui fixtures dos testes.

O preenchimento e a validação de destinos reais permanecem deliberadamente adiados conforme escolha do responsável; não houve cobrança bancária real. Instruções atuais no README e em `docs/payments.md`.
