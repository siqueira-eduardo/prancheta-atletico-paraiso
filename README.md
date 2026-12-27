# Prancheta Tática Pro, Atlético Paraíso 2027

Prancheta do Atlético Paraíso (Ouricuri/PE) em um único `index.html`, sem build. Funciona sem internet, instala no celular e no tablet, e guarda os dados no aparelho, com sincronização opcional pela conta Google.

No ar: https://siqueira-eduardo.github.io/prancheta-atletico-paraiso/

## O que tem

- **Campo**: Campo 11, Fut7 e Futsal 5, em tela cheia, com placar e relógio sempre à vista.
- **Jogadas**: 73 jogadas em oito setores (Simples, Saída de jogo, Triangulações, Ataque, Contra-ataque, Pressão, Defesa e Bola parada), animadas em metros de verdade, com rivais, passo a passo, ritmo real, função de cada atleta e GIF para o grupo. Cada uma tem ficha com quando usar, o grito em campo, o erro comum e o treino. Dá para gravar as suas.
- **Jogo**: um botão conduz a partida (1º tempo, intervalo, 2º tempo, fim). Gol, cartão e troca em 2 toques, minuto com acréscimo, rodízio que sugere a troca, rateio, histórico e números por atleta.
- **Elenco**: chamada com um toque por atleta, texto pronto para o grupo, foto com enquadramento.
- **Rivais** e campeonatos.
- **Plano**: três ideias, jogadas marcadas e cobradores. Vira uma preleção em telas.
- **Mais**: imagem da escalação e do resultado para o WhatsApp, estado da nuvem, cópias recuperáveis e backup em arquivo.

## Para quem mexe no código

| Arquivo | O que é |
| --- | --- |
| `index.html` | O app inteiro |
| `sw.js` | Uso sem internet |
| [LICENCA-FONTE.txt](LICENCA-FONTE.txt) | Licença aberta (OFL) da letra do placar, um recorte da Saira Extra Condensed com outro nome, como a licença pede |
| `tests/` | Testes. `node tests/todos.js` roda tudo em menos de 1 min |
| [TATICAS.md](TATICAS.md) | Princípios das jogadas e as regras que o validador cobra |
| [SINCRONIZACAO.md](SINCRONIZACAO.md) | Como a nuvem funciona |
| [AUDITORIA.md](AUDITORIA.md) | O que os testes cobrem e o que só dá para conferir no aparelho |
| [MELHORIAS.md](MELHORIAS.md) | O que já foi feito e o que ficou em aberto |

**Ao publicar**, mude `VERSAO` no `index.html` e `CACHE` no `sw.js` para o mesmo número. É isso que mostra o aviso de versão nova. `tests/offline.js` reprova se os dois não baterem.
