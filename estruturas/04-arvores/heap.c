#include <stdlib.h>
#include "heap.h"

static void troca(int *a, int *b) { int t = *a; *a = *b; *b = t; }

static void sobe(int *v, int i) {
    while (i > 0 && v[(i - 1) / 2] < v[i]) {
        troca(&v[(i - 1) / 2], &v[i]);
        i = (i - 1) / 2;
    }
}

static void desce(int *v, int n, int i) {
    for (;;) {
        int maior = i, e = 2 * i + 1, d = 2 * i + 2;
        if (e < n && v[e] > v[maior]) maior = e;
        if (d < n && v[d] > v[maior]) maior = d;
        if (maior == i) return;
        troca(&v[i], &v[maior]);
        i = maior;
    }
}

bool heap_cria(Heap *h, int capacidade) {
    h->dados = malloc((size_t)capacidade * sizeof *h->dados);
    h->tamanho = 0;
    h->capacidade = h->dados ? capacidade : 0;
    return h->dados != NULL;
}

void heap_destroi(Heap *h) { free(h->dados); h->dados = NULL; h->tamanho = h->capacidade = 0; }

bool heap_insere(Heap *h, int valor) {
    if (h->tamanho == h->capacidade) {        /* cresce dobrando: custo amortizado O(1) */
        int nova = h->capacidade ? 2 * h->capacidade : 4;
        int *d = realloc(h->dados, (size_t)nova * sizeof *d);
        if (!d) return false;
        h->dados = d;
        h->capacidade = nova;
    }
    h->dados[h->tamanho] = valor;
    sobe(h->dados, h->tamanho++);
    return true;
}

bool heap_max(const Heap *h, int *valor) {
    if (!h->tamanho) return false;
    *valor = h->dados[0];
    return true;
}

bool heap_remove_max(Heap *h, int *valor) {
    if (!h->tamanho) return false;
    if (valor) *valor = h->dados[0];
    h->dados[0] = h->dados[--h->tamanho];
    desce(h->dados, h->tamanho, 0);
    return true;
}

void heapsort(int *v, int n) {
    for (int i = n / 2 - 1; i >= 0; i--) desce(v, n, i);   /* build-heap em O(n) */
    for (int fim = n - 1; fim > 0; fim--) {
        troca(&v[0], &v[fim]);
        desce(v, fim, 0);
    }
}
