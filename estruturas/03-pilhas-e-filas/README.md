# Unidade III · Pilhas e Filas

> Conceito de pilha e fila · Representação sequencial · Representação dinâmica

## 🧠 Conceitos

| | Pilha (Stack) | Fila (Queue) |
|---|---|---|
| Política | **LIFO**: último a entrar, primeiro a sair | **FIFO**: primeiro a entrar, primeiro a sair |
| Operações | `push` (empilha), `pop` (desempilha), `top` | `insere` (enqueue), `remove` (dequeue), `primeiro` |
| Exemplos | desfazer (Ctrl+Z), chamadas de função, parênteses | fila de impressão, BFS, escalonamento |

```
Pilha:          Fila:
  │ 30 │ ← topo    início → [10][20][30] ← fim
  │ 20 │           remove ←              ← insere
  │ 10 │
  └────┘
```

## 🔁 Fila sequencial precisa ser circular

Com vetor "reto", cada remoção desloca todos os elementos (O(n)) ou desperdiça espaço no começo. A solução é andar com os índices em módulo:

```c
fim    = (inicio + tamanho) % MAX;
inicio = (inicio + 1) % MAX;
```

## 🛠️ Aplicações implementadas

| Função | O que faz |
|---|---|
| `expressao_balanceada("{a*[b+(c-d)]}")` | verifica `()[]{}` com pilha |
| `avalia_posfixa("23*4+")` | avalia notação polonesa reversa → `10` |
| `infixa_para_posfixa("(a+b)*c")` | algoritmo *shunting-yard* com precedência e `^` associativo à direita → `ab+c*` (resolve o SPOJ **ONP**) |
| `Deque` | fila de duas pontas: base do SPOJ **ADAQUEUE** |

## 📂 Arquivos

| Arquivo | Conteúdo |
|---|---|
| [`pilha.h`](pilha.h) / [`pilha.c`](pilha.c) | `PilhaSeq`, `PilhaEnc` e as aplicações acima |
| [`fila.h`](fila.h) / [`fila.c`](fila.c) | `FilaSeq` (circular), `FilaEnc`, `Deque` |
| [`teste_pilhas_filas.c`](teste_pilhas_filas.c) | testes (incluindo o caso que derrubava o ADAQUEUE original) |

📎 Versões do professor: [`c/pilha-sequencial`](../../material-do-professor/c/pilha-sequencial), [`c/pilha-encadeada`](../../material-do-professor/c/pilha-encadeada), [`c/fila-sequencial`](../../material-do-professor/c/fila-sequencial), [`c/fila-encadeada`](../../material-do-professor/c/fila-encadeada), [`java/pilhas`](../../material-do-professor/java/pilhas), [`java/filas`](../../material-do-professor/java/filas).
