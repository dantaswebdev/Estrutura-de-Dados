#include <assert.h>
#include <stdio.h>
#include "grafo.h"

static void testa_nao_direcionado(void) {
    /* 0 - 1 - 2     3 - 4     5 (isolado)
     *  \     /
     *   - 6 -                               */
    Grafo *g = grafo_cria(7, false);
    int arestas[][2] = {{0,1},{1,2},{0,6},{6,2},{3,4}};
    for (int i = 0; i < 5; i++) assert(grafo_adiciona_aresta(g, arestas[i][0], arestas[i][1], 1));
    assert(g->E == 5 && grafo_tem_aresta(g, 2, 1) && !grafo_tem_aresta(g, 0, 2));
    assert(grafo_grau(g, 0) == 2 && grafo_grau(g, 5) == 0);

    int dist[7], ordem[7], comp[7];
    bfs(g, 0, dist);
    assert(dist[0] == 0 && dist[1] == 1 && dist[6] == 1 && dist[2] == 2);
    assert(dist[3] == -1 && dist[5] == -1);
    assert(dfs(g, 0, ordem) == 4 && ordem[0] == 0);
    assert(componentes_conexas(g, comp) == 3);
    assert(comp[0] == comp[2] && comp[3] == comp[4] && comp[0] != comp[3] && comp[5] != comp[0]);
    grafo_destroi(g);
}

static void testa_dag(void) {
    /* pré-requisitos: 0:IP -> 1:LP1 -> 2:ED -> 3:PAA ; 0 -> 4:Cálculo -> 3 */
    Grafo *g = grafo_cria(5, true);
    grafo_adiciona_aresta(g, 0, 1, 1);
    grafo_adiciona_aresta(g, 1, 2, 1);
    grafo_adiciona_aresta(g, 2, 3, 1);
    grafo_adiciona_aresta(g, 0, 4, 1);
    grafo_adiciona_aresta(g, 4, 3, 1);
    int ordem[5], pos[5];
    assert(ordenacao_topologica(g, ordem));
    for (int i = 0; i < 5; i++) pos[ordem[i]] = i;
    for (int u = 0; u < 5; u++)
        for (Aresta *a = g->adj[u]; a; a = a->prox) assert(pos[u] < pos[a->destino]);
    grafo_adiciona_aresta(g, 3, 0, 1);           /* cria ciclo */
    assert(!ordenacao_topologica(g, ordem));
    grafo_destroi(g);
}

static void testa_dijkstra(void) {
    Grafo *g = grafo_cria(5, true);
    grafo_adiciona_aresta(g, 0, 1, 10);
    grafo_adiciona_aresta(g, 0, 2, 3);
    grafo_adiciona_aresta(g, 2, 1, 4);
    grafo_adiciona_aresta(g, 1, 3, 2);
    grafo_adiciona_aresta(g, 2, 3, 8);
    int d[5];
    dijkstra(g, 0, d);
    assert(d[0] == 0 && d[2] == 3 && d[1] == 7 && d[3] == 9 && d[4] == INFINITO);
    grafo_destroi(g);
}

int main(void) {
    testa_nao_direcionado();
    testa_dag();
    testa_dijkstra();
    puts("  [ok] 05-grafos");
    return 0;
}
