# Sincronização futura da prancheta (v8)

Decisão do Eduardo em 19/12/2026: quando fizer a sincronização, usar **outro banco gratuito**, não o Supabase do portal.

## Recomendação: Firebase Firestore (plano Spark, grátis)

- Offline embutido no SDK web: salva no aparelho sem internet e sincroniza sozinho quando a conexão volta — exatamente o uso no campo.
- Grátis sem cartão: 1 GiB de dados, 50 mil leituras e 20 mil escritas por dia — a prancheta usa uma fração disso.
- Sem pausa por inatividade (diferente de Supabase/Appwrite Free, que pausam após ~1 semana).
- Login com a conta Google que ele já tem; regra de segurança: só o dono lê/escreve o documento dele.

Ressalvas: é NoSQL (documento JSON, combina com o estado atual da prancheta), exportação completa é limitada no plano grátis (manter o backup .json como saída), e fica preso ao ecossistema Google.

## Alternativas descartadas

- **Appwrite Cloud Free**: pausa após 7 dias sem atividade no console e apaga após 90 dias pausado.
- **Turso Free**: generoso (5 GB), mas sem login pronto nem sincronização offline web pronta; foi adquirido pela Supabase em out/2026.
- **Supabase**: ele decidiu não usar o do portal para isso; além disso pausa por inatividade no Free.

## Desenho quando implementar

1. Estado atual (localStorage `ap2027_prancheta_v7`) vira um documento por usuário no Firestore.
2. Offline primeiro: aparelho é a fonte imediata; Firestore sincroniza em segundo plano.
3. Conflito entre aparelhos: última alteração vence (uso de uma pessoa só).
4. Manter exportar/importar .json como backup manual e saída.
5. Testar: mexer offline no tablet, abrir no celular com internet e conferir que igualou.
