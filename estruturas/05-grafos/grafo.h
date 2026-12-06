/*
 * Unidade V — Grafos representados por LISTAS DE ADJACÊNCIA.
 * (Matriz de adjacência: O(V²) de memória, aresta em O(1).
 *  Lista de adjacência: O(V+E) de memória, ideal para grafos esparsos.)
 * Vértices numerados de 0 a V-1.
 */
#ifndef GRAFO_H
#define GRAFO_H
#include <stdbool.h>

#define INFINITO 0x3f3f3f3f

typedef struct Aresta {
    int destino, peso;
    struct Aresta *prox;
} Aresta;

typedef struct {
    int V, E;
    bool direcionado;
    Aresta **adj;
} Grafo;

Grafo *grafo_cria(int V, bool direcionado);
void   grafo_destroi(Grafo *g);
bool   grafo_adiciona_aresta(Grafo *g, int u, int v, int peso);
bool   grafo_tem_aresta(const Grafo *g, int u, int v);
int    grafo_grau(const Grafo *g, int u);   /* grau de saída */

/* Busca em largura: dist[v] = nº mínimo de arestas de origem até v (-1 se inalcançável). */
void bfs(const Grafo *g, int origem, int *dist);
/* Busca em profundidade: grava a ordem de visita em ordem[] e retorna quantos visitou. */
int  dfs(const Grafo *g, int origem, int *ordem);
/* Componentes conexas (grafo não direcionado): comp[v] = id do componente; retorna a quantidade. */
int  componentes_conexas(const Grafo *g, int *comp);
/* Ordenação topológica (algoritmo de Kahn). Retorna false se houver ciclo. */
bool ordenacao_topologica(const Grafo *g, int *ordem);
/* Dijkstra O(V²): menores distâncias a partir de origem (pesos não negativos). */
void dijkstra(const Grafo *g, int origem, int *dist);

#endif
