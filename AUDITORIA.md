# Auditoria — Prancheta Tática Pro Atlético Paraíso 2027 v7

Data: 19/12/2026. Método: execução automatizada do arquivo em ambiente simulado (jsdom), clicando em todos os controles. Não foi teste visual em navegador real nem no celular.

## Escopo testado
- Carregamento e erros de script na abertura.
- Clique em todos os 133 botões (2 desabilitados de propósito: desfazer/refazer sem histórico).
- Troca de opção nos 25 selects.
- Salvar jogador com nome vazio; conta do rateio; cronômetro; ids duplicados; referências externas.

## Resultado geral
- Abre sem erro. Nenhum botão morto: os 131 clicáveis responderam sem erro de script.
- Rateio confere: R$ 100 + R$ 200 + R$ 50 = R$ 350, R$ 16,67 por pessoa.
- Sem dependência externa: arquivo único, funciona offline, dados no localStorage (`ap2027_prancheta_v7`).
- Cobrador repetido em mais de uma bola parada é desenho da tela, não erro.

## Achados
1. **Possível erro ao salvar modal após remover jogador** (médio): na sequência Remover → Salvar, deu `TypeError: Cannot convert undefined or null to object` nos dois modais de salvar. Salvar normal, inclusive com nome vazio, não deu erro. Precisa confirmar no celular: editar jogador, remover outro, salvar.
2. **PNG e backup .json não puderam ser validados** neste ambiente (canvas/download não existem no simulador). Não é erro confirmado; testar no celular: gerar PNG nos 3 formatos e exportar/importar o backup.
3. **Dados só no aparelho**: localStorage some se limpar o navegador/trocar de celular. O backup .json existe, mas depende de exportar manualmente.

## Não testado
- Layout visual no celular (campo, arrastar jogador, toque), modo Sol/Preleção na tela real, instalação PWA, copiar texto do WhatsApp (clipboard), PNG final.
- Para fechar a auditoria: abrir no celular e passar por campo → elenco → dia de jogo → exportar PNG → backup/importar.
