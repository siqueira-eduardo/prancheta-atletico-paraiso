# Sincronização

Firebase Firestore, plano grátis, com login Google. Escolha do Eduardo em 19/12/2026. Um documento por conta, `pranchetas/{uid}`, com `{estado, ts}`: `estado` é a prancheta inteira em JSON e `ts`, a hora da última alteração.

## Regras

1. **O aparelho vem primeiro.** Tudo é salvo em `localStorage` (`ap2027_prancheta_v7`) e o app nunca espera a nuvem.
2. **A última alteração vence**, e a versão que perde fica guardada em Mais, Seus dados.
3. **Nada é enviado antes de conferir a nuvem.** O app confere ao abrir, ao voltar depois de 5 minutos e quando a internet volta.
4. Em um aparelho que nunca entrou na conta, vale o que já está na nuvem.
5. Se outro aparelho mudou a prancheta com o app aberto, aparece um aviso com o botão Atualizar. Com o relógio rodando, o aviso espera.
6. **Toda troca de dados passa por `trocarDados()`**: guarda cópia, trava o salvamento e recarrega. Gravar direto na chave e recarregar perde dados, porque o relógio salva ao sair da página.

## Chaves no aparelho

| Chave (`ap2027_prancheta_v7` +) | O que guarda |
| --- | --- |
| `_ts` | Hora da última alteração feita neste aparelho |
| `_base` | Última versão da nuvem que este aparelho conhece |
| `_conta` | Conta usada neste aparelho |
| `_antes_sync`, `_antes_nuvem`, `_antes_import`, `_antes_reset`, `_antes_volta` | Cópias recuperáveis, cada uma com `_ts` |

## Limites

- Cada documento aceita até 1 MB. Muitas fotos próprias podem chegar perto. Se passar, a aba Mais explica e os dados continuam no aparelho.
- As regras de acesso ficam no console do Firebase, fora deste repositório. O esperado é cada conta ler e gravar só o próprio documento (`request.auth.uid == uid`).

Os testes (`tests/nuvem.js`) usam uma nuvem simulada. Nunca escreva no Firebase de produção sem avisar o Eduardo.
