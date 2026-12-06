# ⏱️ Guia rápido de complexidade

Resumo das ordens de crescimento das operações de cada estrutura implementada neste repositório. Bom para revisar antes da prova.

## Notação assintótica em uma frase

| Notação | Significado | Leitura |
|:-:|---|---|
| `O(g(n))` | limite **superior** | "cresce no máximo como g" |
| `Ω(g(n))` | limite **inferior** | "cresce no mínimo como g" |
| `Θ(g(n))` | limite **justo** | "cresce exatamente como g" |

Ordem das classes mais comuns:

```
O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)
```

Para n = 1.000.000: busca linear faz até **1.000.000** comparações, busca binária faz no máximo **21** (veja o teste de [`01-analise-de-algoritmos`](../estruturas/01-analise-de-algoritmos)).

## Estruturas lineares

| Estrutura | Acesso por posição | Busca | Inserir no início | Inserir no fim | Remover no início | Memória |
|---|:-:|:-:|:-:|:-:|:-:|---|
| Lista sequencial (vetor) | **O(1)** | O(n) | O(n) | O(1) | O(n) | fixa, contígua |
| Lista simplesmente encadeada | O(n) | O(n) | **O(1)** | O(n)¹ | **O(1)** | 1 ponteiro/nó |
| Lista duplamente encadeada | O(n) | O(n) | **O(1)** | **O(1)** | **O(1)** | 2 ponteiros/nó |
| Lista circular (ptr. p/ último) | O(n) | O(n) | **O(1)** | **O(1)** | **O(1)** | 1 ponteiro/nó |

¹ O(1) se a lista guardar também um ponteiro para o fim.

| Estrutura | Inserir | Remover | Consultar | Observação |
|---|:-:|:-:|:-:|---|
| Pilha (LIFO) | O(1) | O(1) | O(1) topo | sequencial ou encadeada |
| Fila (FIFO) | O(1) | O(1) | O(1) início | sequencial precisa ser **circular** |
| Deque | O(1) nas duas pontas | O(1) | O(1) | base do SPOJ ADAQUEUE |

## Árvores

| Estrutura | Busca | Inserção | Remoção | Altura |
|---|:-:|:-:|:-:|:-:|
| ABB (média) | O(log n) | O(log n) | O(log n) | ~log n |
| ABB (pior caso: inserção ordenada) | **O(n)** | O(n) | O(n) | n − 1 |
| AVL | O(log n) | O(log n) | O(log n) | ≤ 1,44·log₂ n |
| Heap binário | O(n) | O(log n) | O(log n) (máximo) | ⌊log₂ n⌋ |

Caminhamentos (pré, em, pós-ordem, em nível) visitam cada nó uma vez: **O(n)**.

## Grafos (V vértices, E arestas)

| Representação | Memória | Testar aresta (u,v) | Listar vizinhos de u |
|---|:-:|:-:|:-:|
| Matriz de adjacência | O(V²) | O(1) | O(V) |
| Lista de adjacência | O(V + E) | O(grau(u)) | O(grau(u)) |

| Algoritmo | Complexidade (lista de adjacência) |
|---|:-:|
| BFS / DFS | O(V + E) |
| Componentes conexas | O(V + E) |
| Ordenação topológica (Kahn) | O(V + E) |
| Dijkstra com vetor | O(V²) |
| Dijkstra com heap | O((V + E) log V) |

## Tabelas hash (n chaves, m posições, α = n/m)

| Tratamento de colisão | Busca média (sucesso) | Busca média (falha) | Pior caso |
|---|:-:|:-:|:-:|
| Encadeamento separado | O(1 + α/2) | O(1 + α) | O(n) |
| Endereçamento aberto (sondagem linear) | ≈ ½·(1 + 1/(1−α)) | ≈ ½·(1 + 1/(1−α)²) | O(n) |

Por isso as implementações fazem **rehash** quando α > 1 (encadeamento) ou α > 0,5 (endereçamento aberto).

## Ordenação

| Algoritmo | Melhor | Médio | Pior | Estável | In-place |
|---|:-:|:-:|:-:|:-:|:-:|
| Insertion sort | O(n) | O(n²) | O(n²) | ✅ | ✅ |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | ✅ | ❌ |
| Heapsort | O(n log n) | O(n log n) | O(n log n) | ❌ | ✅ |
