# 🏆 Exercícios

## SPOJ (resolvidos em 2018)

| Problema | Estrutura | Solução | Status |
|---|---|---|:-:|
| [SANIDADE](https://br.spoj.com/problems/SANIDADE/) | Lista duplamente encadeada | [`spoj/sanidade`](spoj/sanidade) | ![Accepted](https://img.shields.io/badge/SPOJ-accepted-brightgreen) |
| [ONP](https://www.spoj.com/problems/ONP/) | Pilha (infixa → pós-fixa) | [`spoj/onp`](spoj/onp) | ![Accepted](https://img.shields.io/badge/SPOJ-accepted-brightgreen) |
| [ADAQUEUE](https://www.spoj.com/problems/ADAQUEUE/) | Deque (lista duplamente encadeada) | [`spoj/adaqueue`](spoj/adaqueue) | ![Accepted](https://img.shields.io/badge/SPOJ-accepted-brightgreen) |

Cada pasta tem a captura do *Accepted* e, quando houver, `entrada*.txt` / `saida*.txt`, que o `make spoj` usa para conferir a saída.

### Correções feitas em 2026

- **ADAQUEUE**: `pushBack` não ligava o antigo último nó ao novo quando a fila tinha 2 ou mais elementos. A sequência `push_back 1`, `push_back 2`, `push_back 3`, `front` ×3 causava *segmentation fault*. Corrigido, e o caso virou teste de regressão em `adaqueue/entrada-regressao.txt`. Também foram anulados os ponteiros pendurados após remoções.
- **ONP**: o `(` era empilhado numa pilha que nunca era desempilhada (vazamento de memória). Agora é ignorado.
- **Ambos**: removido `fflush(stdin)`, que tem comportamento indefinido pelo padrão C.

## beecrowd (antigo URI) — sugestões por unidade

A 2ª nota da disciplina vem do URI/beecrowd. Problemas clássicos para cada estrutura:

| Unidade | Problemas |
|---|---|
| Pilhas | 1068 · Balanço de Parênteses I · 1069 · Diamantes e Areia · 1062 · Trilhos · 1077 · Infixa para Posfixa |
| Filas | 1110 · Jogando Cartas Fora |
| Árvores | 1195 · Árvore Binária de Busca · 1200 · Operações em ABP I · 1466 · Percurso em Árvore por Nível |
| Grafos | 1082 · Componentes Conexos |
| Hash | 1256 · Tabelas Hash |

Acesse em `https://judge.beecrowd.com/pt/problems/view/<número>`.
