# Estudo tático — Luis Enrique, Guardiola, Klopp, Ancelotti, Mourinho (23/12/2026)
Regra comum a todos: bloco compacto, 25–35m entre primeira e última linha.
Ninguém parado: o time inteiro sobe, desce e bascula com a bola. Sem espaço no meio.
- Luis Enrique (PSG): 4-3-3 vira 3-2-5 com bola; compactação vertical máx. 35m;
  pivô posicional; pontas cortam pra dentro, lateral dá amplitude; atrai pra progredir.
- Guardiola: jogo de posição, 5 corredores, superioridade numérica/posicional;
  ataca compacto pra já estar perto ao perder (contra-pressão); defesa de descanso 3+1.
- Klopp: gegenpressing — perdeu, cerca em 5-8s; linha defensiva alta sobe junto;
  bloco 25-30m; primeiro passe pra frente, finalizar em até 10s após recuperar.
- Ancelotti: sistema se adapta ao elenco; bloco médio compacto <30m; protege o meio,
  aceita cruzamento; liberdade pros talentos dentro da estrutura; gestão de jogo.
- Mourinho: bloco baixo por zona, meias fechando por dentro e lateral saindo por fora; sinal
  treinado para apertar (bola recuada no goleiro); roubou, sai em poucos passes e com vantagem.
Aplicado na prancheta: bloco inteiro desloca com a bola (sobe no ataque/contra-ataque,
desce defendendo, bascula pro lado), linhas compactadas nas jogadas.

## Setores e ficha
As 67 jogadas estão em oito setores: Simples, Saída de jogo, Triangulações, Ataque, Contra-ataque, Pressão, Defesa e Bola parada.
Dentro do setor, a ordem vai da mais fácil para a mais difícil. `FICHAS`, no `index.html`, guarda de cada uma:
`[setor, nível de 1 a 3, técnico ou vazio, quando usar, grito, erro comum, como treinar]`.
O nome do técnico marca de onde veio o princípio. Os desenhos são nossos, para o nosso losango; nenhum é cópia de jogada dele.

## Fontes lidas
- Pressão ao perder, Klopp e Guardiola: https://spielverlagerung.com/2014/10/07/counter-or-gegenpressing/ e https://www.premierleague.com/en/news/4244321
- Jogo de posição, Guardiola: https://spielverlagerung.com/2014/12/25/juego-de-posicion-under-pep-guardiola/
- Losango no meio: https://learning.coachesvoice.com/?p=60230
- Milan de Ancelotti, 2007: https://sempremilan.com/milan-3-0-manchester-united-tactical-analysis
- Real Madrid de Mourinho, bloco baixo e sinais de pressão: https://www.uefa.com/uefachampionsleague/news/02a9-2190f4091ac2-43a68938ab06-1000--champions-league-performance-insights-how-real-madrid-lai/
- Bloco compacto: https://www.goal.com/en-us/news/the-anatomy-of-a-compact-4-4-2-turning-compactness-into-a-defensive-weapon/blt6d3dfd5622d6922d
- Escanteios: https://www.fifatrainingcentre.com/en/game/tournaments/fifa-womens-world-cup/2023/post-tournament-analysis/more-goals-from-corners-and-the-impact-of-in-swingers.php e https://www.premierleague.com/news/2980214
- Futsal: https://www.fifatrainingcentre.com/en/practice/futsal/block-2/using-the-pivot-to-overcome-the-press.php e https://totalfootballanalysis.com/article/futsal-using-principles-to-coach-rotations-in-football-tactics-analysis

## O que o validador cobra (`node tests/jogadas.js`)
Cada jogada é escrita em metros e passa por regras de um campo de verdade antes de entrar:
- bloco compacto com a bola rolando: no Campo 11, no máximo 35 m entre a primeira e a última linha (menos no Fut7 e no Futsal; bola parada fica de fora);
- ninguém passa da velocidade de um atleta amador, sai do campo ou atropela o companheiro;
- passe sem impedimento e com caminho livre, e gol só quando a bola entra;
- o chute não passa ao alcance do goleiro, e o rival também é gente: não corre mais que um atleta nem ocupa o lugar de um dos nossos;
- toda jogada tem ficha completa, em um setor que existe;
- cada passo tem uma frase curta que diz o que olhar.
Para criar ou mudar uma jogada, edite `BASE_PLAYS` e `FICHAS` no `index.html` e rode o validador.
