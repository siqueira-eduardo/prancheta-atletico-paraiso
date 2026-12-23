# O que é testado

`node tests/todos.js` roda as nove baterias ao mesmo tempo, no perfil de um celular Android (Pixel 7) e de um tablet (Galaxy Tab S4), em Chromium de verdade. `TUDO=1 node tests/todos.js` mostra cada conferência.

| Bateria | O que garante |
| --- | --- |
| `jogadas` | As 28 jogadas cumprem as regras do [TATICAS.md](TATICAS.md) |
| `tela-jogada` | Jogadas gravadas antigas continuam iguais, GIF, botão voltar do aparelho, outra formação |
| `elenco` | Chamada, quem entra, foto que não some, backup adulterado não executa nada |
| `jogo` | Tempos, acréscimo, trocas, rodízio, faltas do futsal, relógio que segue certo ao fechar e reabrir |
| `plano` | Plano salvo na hora e preleção em que cada tela cabe sem rolar |
| `imagens` | Escalação e resultado nos três formatos |
| `nuvem` | Quem vence, o que fica guardado e quando envia (nuvem simulada) |
| `offline` | Abre sem rede e com sinal fraco, e avisa quando há versão nova |
| `telas` | Todas as abas nos dois temas: largura, contraste, letra e altura dos botões |

## Só dá para conferir no aparelho

- Login com Google no app instalado.
- Leitura com sol forte.
- Vibração, tela acesa durante o jogo e o compartilhar do Android com o WhatsApp.
- Regras de acesso no console do Firebase.
