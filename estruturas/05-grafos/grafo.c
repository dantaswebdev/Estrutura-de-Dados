#include <stdlib.h>
#include "grafo.h"

Grafo *grafo_cria(int V, bool direcionado) {
    Grafo *g = malloc(sizeof *g);
    if (!g) return NULL;
    g->V = V; g->E = 0; g->direcionado = direcionado;
    g->adj = calloc((size_t)V, sizeof *g->adj);
    if (!g->adj) { free(g); return NULL; }
    return g;
}

void grafo_destroi(Grafo *g) {
    if (!g) return;
    for (int u = 0; u < g->V; u++) {
        Aresta *a = g->adj[u];
        while (a) { Aresta *t = a->prox; free(a); a = t; }
    }
    free(g->adj);
    free(g);
}

static bool insere(Grafo *g, int u, int v, int peso) {
    Aresta *a = malloc(sizeof *a);
    if (!a) return false;
    a->destino = v; a->peso = peso;
    a->prox = g->adj[u];
    g->adj[u] = a;
    return true;
}

bool grafo_adiciona_aresta(Grafo *g, int u, int v, int peso) {
    if (u < 0 || v < 0 || u >= g->V || v >= g->V) return false;
    if (!insere(g, u, v, peso)) return false;
    if (!g->direcionado && u != v && !insere(g, v, u, peso)) return false;
    g->E++;
    return true;
}

bool grafo_tem_aresta(const Grafo *g, int u, int v) {
    for (Aresta *a = g->adj[u]; a; a = a->prox) if (a->destino == v) return true;
    return false;
}

int grafo_grau(const Grafo *g, int u) {
    int k = 0;
    for (Aresta *a = g->adj[u]; a; a = a->prox) k++;
    return k;
}

void bfs(const Grafo *g, int origem, int *dist) {
    int *fila = malloc((size_t)g->V * sizeof *fila), ini = 0, fim = 0;
    for (int v = 0; v < g->V; v++) dist[v] = -1;
    dist[origem] = 0;
    fila[fim++] = origem;
    while (ini < fim) {
        int u = fila[ini++];
        for (Aresta *a = g->adj[u]; a; a = a->prox)
            if (dist[a->destino] == -1) {
                dist[a->destino] = dist[u] + 1;
                fila[fim++] = a->destino;
            }
    }
    free(fila);
}

static int dfs_rec(const Grafo *g, int u, bool *visitado, int *ordem, int k) {
    visitado[u] = true;
    ordem[k++] = u;
    for (Aresta *a = g->adj[u]; a; a = a->prox)
        if (!visitado[a->destino]) k = dfs_rec(g, a->destino, visitado, ordem, k);
    return k;
}

int dfs(const Grafo *g, int origem, int *ordem) {
    bool *visitado = calloc((size_t)g->V, sizeof *visitado);
    int k = dfs_rec(g, origem, visitado, ordem, 0);
    free(visitado);
    return k;
}

static void marca(const Grafo *g, int u, int id, int *comp) {
    comp[u] = id;
    for (Aresta *a = g->adj[u]; a; a = a->prox)
        if (comp[a->destino] == -1) marca(g, a->destino, id, comp);
}

int componentes_conexas(const Grafo *g, int *comp) {
    int n = 0;
    for (int v = 0; v < g->V; v++) comp[v] = -1;
    for (int v = 0; v < g->V; v++) if (comp[v] == -1) marca(g, v, n++, comp);
    return n;
}

bool ordenacao_topologica(const Grafo *g, int *ordem) {
    int *grau_ent = calloc((size_t)g->V, sizeof *grau_ent);
    int *fila = malloc((size_t)g->V * sizeof *fila), ini = 0, fim = 0, k = 0;
    for (int u = 0; u < g->V; u++)
        for (Aresta *a = g->adj[u]; a; a = a->prox) grau_ent[a->destino]++;
    for (int v = 0; v < g->V; v++) if (!grau_ent[v]) fila[fim++] = v;
    while (ini < fim) {
        int u = fila[ini++];
        ordem[k++] = u;
        for (Aresta *a = g->adj[u]; a; a = a->prox)
            if (--grau_ent[a->destino] == 0) fila[fim++] = a->destino;
    }
    free(grau_ent);
    free(fila);
    return k == g->V;     /* sobrou vértice => existe ciclo */
}

void dijkstra(const Grafo *g, int origem, int *dist) {
    bool *fechado = calloc((size_t)g->V, sizeof *fechado);
    for (int v = 0; v < g->V; v++) dist[v] = INFINITO;
    dist[origem] = 0;
    for (int it = 0; it < g->V; it++) {
        int u = -1;
        for (int v = 0; v < g->V; v++)
            if (!fechado[v] && (u == -1 || dist[v] < dist[u])) u = v;
        if (u == -1 || dist[u] == INFINITO) break;
        fechado[u] = true;
        for (Aresta *a = g->adj[u]; a; a = a->prox)
            if (dist[u] + a->peso < dist[a->destino]) dist[a->destino] = dist[u] + a->peso;
    }
    free(fechado);
}
