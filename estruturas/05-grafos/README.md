# Unidade V · Grafos

> Conceitos introdutórios de grafos

## 🧠 Conceitos

Um grafo **G = (V, E)** é um conjunto de vértices V e de arestas E ⊆ V × V.

- **Direcionado** (dígrafo) ou **não direcionado**; **ponderado** ou não.
- **Grau** de um vértice: nº de arestas incidentes (em dígrafos: grau de entrada/saída).
- **Caminho**, **ciclo**, **grafo conexo**, **componente conexa**, **DAG** (dígrafo acíclico).

## 🗂️ Representações

```
   0 ── 1          Matriz de adjacência      Lista de adjacência
   │  ╱ │             0 1 2 3                0: 1 → 2
   │ ╱  │          0 [0 1 1 0]               1: 0 → 2 → 3
   2    3          1 [1 0 1 1]               2: 0 → 1
                   2 [1 1 0 0]               3: 1
                   3 [0 1 0 0]
```

Matriz: O(V²) de memória, teste de aresta em O(1). Lista: O(V + E), melhor para grafos esparsos (o caso comum). Este repo usa **lista**.

## 🧭 Algoritmos implementados

| Função | Ideia | Complexidade |
|---|---|:-:|
| `bfs` | explora por camadas usando **fila** → menor nº de arestas | O(V + E) |
| `dfs` | vai fundo antes de voltar (recursão = **pilha**) | O(V + E) |
| `componentes_conexas` | uma DFS a partir de cada vértice não visitado | O(V + E) |
| `ordenacao_topologica` | Kahn: remove vértices com grau de entrada 0; detecta ciclo | O(V + E) |
| `dijkstra` | menor caminho com pesos ≥ 0 (versão com vetor) | O(V²) |

O teste de ordenação topológica usa a cadeia de pré-requisitos do curso: IP → LP1 → **ED** → PAA.

## 📂 Arquivos

[`grafo.h`](grafo.h) · [`grafo.c`](grafo.c) · [`teste_grafos.c`](teste_grafos.c)
