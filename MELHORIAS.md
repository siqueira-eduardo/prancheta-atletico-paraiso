# Auditoria completa de melhorias — Prancheta v7 (19/12/2026)

Base: leitura do código publicado (121 KB, 91 botões, 39 inputs, 19 selects, 36 funções) + auditoria de cliques anterior. Nada implementado ainda; aguardando aprovação do Eduardo por pacote.

## O que já está bom
- Offline de verdade no arquivo único, sem dependências externas.
- Undo/redo, backup .json exportar/importar, rateio conferido, 3 modalidades.
- Modo Sol (tema claro pra campo), Preleção, texto pra WhatsApp, PNG.

## Pacote 1 — Correções e segurança (recomendado primeiro)
1. **Escape de nomes**: nomes de atletas/adversários entram via `innerHTML` sem escape (33 usos, nenhuma função de escape). Um nome com `<` quebra a tela; um backup .json adulterado pode injetar script. Corrigir com função `esc()` em toda renderização de texto do usuário.
2. **Importar backup com validação**: conferir estrutura/versão antes de sobrescrever, e guardar cópia automática do estado anterior pra desfazer importação errada.
3. **Confirmação nas ações destrutivas**: "Restaurar Padrões v7", "Limpar Avulsos" e remover atleta não têm `confirm()` — um toque errado no tablet apaga. Adicionar confirmação + desfazer.
4. **Zoom bloqueado**: `user-scalable=no` impede ampliar no tablet — ruim pra enxergar no sol e pra acessibilidade. Liberar pinça.
5. **Copiar texto**: usa `execCommand` antigo; trocar por `navigator.clipboard` com fallback.

## Pacote 2 — PWA de verdade no tablet
6. **Service worker + ícones PNG 192/512**: hoje o manifest é embutido sem ícones e não há service worker; "adicionar à tela inicial" funciona como atalho, mas instalação completa e abertura offline garantida pedem `sw.js` + ícones no repositório.
7. **Tela não apagar no jogo**: Wake Lock durante Dia de Jogo/cronômetro.
8. **Compartilhar nativo**: botão compartilhar PNG/texto direto pro WhatsApp (`navigator.share`), sem baixar e anexar na mão.
9. **Vibração curta** em gol/substituição (feedback sem olhar pra tela).

## Pacote 3 — Uso no campo (tablet)
10. **Alvos de toque maiores** nos botões críticos do Dia de Jogo (gol, falta, substituição) e fontes mínimas: há textos de 8–11px, pequenos no sol.
11. **Modo Preleção em tela cheia** com trava de toque acidental (só sai com gesto/botão).
12. **Autosave com indicador** "salvo às 19:42" e salvamento ao minimizar o app (`visibilitychange`).
13. **Histórico de jogos**: salvar súmula/placar de cada partida com data e adversário, em vez de sobrescrever o Dia de Jogo.
14. **Estatísticas simples por atleta**: gols, assistências e minutos acumulados a partir das súmulas salvas.

## Pacote 4 — Sincronização (v8, já decidido)
15. Firebase Firestore gratuito, offline primeiro, login Google, última alteração vence. Detalhe em `SINCRONIZACAO.md`.

## Acessibilidade (transversal)
- Só 4 atributos `aria-` em 91 botões; botões só de ícone (↶ ↷ ◀ ▶) sem rótulo pra leitor de tela.
- Contraste do texto secundário no tema escuro conferir no sol (modo Sol ajuda).
