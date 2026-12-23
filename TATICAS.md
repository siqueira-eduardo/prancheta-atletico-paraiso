# Estudo tático — Luis Enrique, Guardiola, Klopp, Ancelotti (20/12/2026)
Regra comum aos quatro: bloco compacto, 25–35m entre primeira e última linha.
Ninguém parado: o time inteiro sobe, desce e bascula com a bola. Sem espaço no meio.
- Luis Enrique (PSG): 4-3-3 vira 3-2-5 com bola; compactação vertical máx. 35m;
  pivô posicional; pontas cortam pra dentro, lateral dá amplitude; atrai pra progredir.
- Guardiola: jogo de posição, 5 corredores, superioridade numérica/posicional;
  ataca compacto pra já estar perto ao perder (contra-pressão); defesa de descanso 3+1.
- Klopp: gegenpressing — perdeu, cerca em 5-8s; linha defensiva alta sobe junto;
  bloco 25-30m; primeiro passe pra frente, finalizar em até 10s após recuperar.
- Ancelotti: sistema se adapta ao elenco; bloco médio compacto <30m; protege o meio,
  aceita cruzamento; liberdade pros talentos dentro da estrutura; gestão de jogo.
Aplicado na prancheta: bloco inteiro desloca com a bola (sobe no ataque/contra-ataque,
desce defendendo, bascula pro lado), linhas compactadas nas jogadas.

## O que o validador cobra (`node tests/jogadas.js`)
Cada jogada é escrita em metros e passa por regras de um campo de verdade antes de entrar:
- bloco compacto com a bola rolando: no Campo 11, no máximo 35 m entre a primeira e a última linha (menos no Fut7 e no Futsal; bola parada fica de fora);
- ninguém passa da velocidade de um atleta amador, sai do campo ou atropela o companheiro;
- passe sem impedimento e com caminho livre, e gol só quando a bola entra;
- cada passo tem uma frase curta que diz o que olhar.
Para criar ou mudar uma jogada, edite `BASE_PLAYS` no `index.html` e rode o validador.
