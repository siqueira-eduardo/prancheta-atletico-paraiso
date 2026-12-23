# CLAUDE.md — Prancheta Tática Pro (Atlético Paraíso 2027)

Instruções do projeto para o Claude Code. Definidas pelo Eduardo (dono do projeto).

## Regras de trabalho

- **Responder sempre em pt-BR.**
- **Plano antes de codar:** explorar o repositório, propor um plano e aguardar a aprovação do Eduardo antes de alterar código.
- **Mudanças pequenas, verificáveis e testadas antes de publicar.** Um commit por item.
- **Abrir PR em rascunho (draft)** para revisão.
- **Merge e publicação no GitHub Pages só com ok explícito do Eduardo.**
- Se um item falhar no teste ou exigir decisão nova: parar, explicar e aguardar orientação.

## Padrões do produto

- **Fotos dos jogadores no padrão Enrique** (enquadramento definido pelo Eduardo; as fotos do grupo ficam embutidas em `FOTOS_GRUPO` no `index.html`, já recortadas).
- **Campo em tela cheia** (modo `body.focus`, campo em `100dvh`).
- **Jogadas didáticas com bloco compacto** (ver `TATICAS.md`: 25–35 m entre a primeira e a última linha).

## Contexto do projeto

- **Prancheta Tática Pro do Atlético Paraíso**: app em um único `index.html`, sem build.
- **PWA offline**: `sw.js` (network-first com fallback de cache) e `manifest.webmanifest`.
- **Sincronização Firebase** (Firestore + login Google), documento `pranchetas/{uid}` com `{estado, ts}`; última alteração vence. Antes de aplicar o remoto, o estado local é guardado em `ap2027_prancheta_v7_antes_sync`.
- Dados locais em `localStorage`, chave `ap2027_prancheta_v7`.
- **GitHub Pages publica da branch `main`.**
- **Aparelho do campo: Android/Chrome e tablet.** Testar nesses perfis.

## Como testar

- Playwright com o Chromium pré-instalado (sem `playwright install`), abrindo `index.html` via `file://`.
- Bloquear/mocar os scripts do Firebase (`gstatic.com`) nos testes. **Nunca escrever no Firebase de produção sem avisar o Eduardo.**
- `node tests/todos.js` roda todas as baterias (celular e tablet, nuvem simulada, sem internet) em menos de 1 min.
- Ao publicar, `VERSAO` no `index.html` e `CACHE` no `sw.js` mudam juntos: é o que mostra o aviso de versão nova.
- Validar sem erros de console (`pageerror`) e nos viewports de celular Android e tablet.
