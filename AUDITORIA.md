# O que é testado

`node tests/todos.js` roda as treze baterias ao mesmo tempo, no perfil de um celular Android (Pixel 7) e de um tablet (Galaxy Tab S4), em Chromium de verdade. `TUDO=1 node tests/todos.js` mostra cada conferência.

| Bateria | O que garante |
| --- | --- |
| `jogadas` | As 73 jogadas cumprem as regras do [TATICAS.md](TATICAS.md) e todas têm ficha completa |
| `tela-jogada` | Em cada etapa das 73 jogadas a ação cabe na tela e nenhum rival some embaixo de um pino nosso. Jogadas gravadas antigas continuam iguais, GIF, botão voltar do aparelho, outra formação, setores e ficha |
| `campo` | Tela do campo: arrastar, desenhar e desfazer, banco, formação, menu, gol, cartão, troca com a placa, gravador |
| `seletiva` | Lista dos 23 da Seletiva, posições, nomes e troca de campeonato sem apagar ninguém |
| `elenco` | Chamada, quem entra, foto que não some, importar backup e guardar a versão anterior |
| `jogo` | Tempos, acréscimo, trocas, rodízio, faltas do futsal, relógio que segue certo ao fechar e reabrir |
| `plano` | Plano salvo na hora e preleção em que cada tela cabe sem rolar |
| `imagens` | Escalação e resultado nos três formatos |
| `nuvem` | Quem vence, o que fica guardado e quando envia (nuvem simulada) |
| `offline` | Abre sem rede e com sinal fraco, e avisa quando há versão nova |
| `botoes` | Cada botão das listas faz a sua ação no item certo, com apóstrofo e sinais no nome |
| `ataque` | Dados maliciosos em cada campo salvo (backup, nuvem ou cópia) não viram código nem elemento da página |
| `telas` | Todas as abas nos dois temas: largura, contraste, letra e altura dos botões |

## Só dá para conferir no aparelho

- Login com Google no app instalado.
- Leitura com sol forte.
- Vibração, tela acesa durante o jogo e o compartilhar do Android com o WhatsApp.
- Regras de acesso no console do Firebase.

## Regra para quem mexe no código

Todo dado salvo passa por `esc()` antes de entrar no HTML, cor passa por `cor()`, e botão de lista usa `data-faz` e `data-com`. Nunca monte `onclick="..."` com dado dentro: foi assim que, até a 8.0, um backup malicioso conseguia rodar código em 25 campos. `tests/ataque.js` reprova se isso voltar.
