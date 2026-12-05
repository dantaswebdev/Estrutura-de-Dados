#include <stdlib.h>
#include <string.h>
#include "busca.h"

int busca_linear(const int *v, int n, int chave, long *comps) {
    for (int i = 0; i < n; i++) {
        if (comps) (*comps)++;
        if (v[i] == chave) return i;
    }
    return -1;
}

int busca_binaria(const int *v, int n, int chave, long *comps) {
    int ini = 0, fim = n - 1;
    while (ini <= fim) {
        int meio = ini + (fim - ini) / 2;   /* evita overflow de (ini+fim) */
        if (comps) (*comps)++;
        if (v[meio] == chave) return meio;
        if (v[meio] < chave) ini = meio + 1;
        else fim = meio - 1;
    }
    return -1;
}

void insertion_sort(int *v, int n) {
    for (int i = 1; i < n; i++) {
        int x = v[i], j = i - 1;
        while (j >= 0 && v[j] > x) { v[j + 1] = v[j]; j--; }
        v[j + 1] = x;
    }
}

static void merge(int *v, int *aux, int ini, int meio, int fim) {
    int i = ini, j = meio, k = ini;
    while (i < meio && j < fim) aux[k++] = (v[i] <= v[j]) ? v[i++] : v[j++];
    while (i < meio) aux[k++] = v[i++];
    while (j < fim)  aux[k++] = v[j++];
    memcpy(v + ini, aux + ini, (size_t)(fim - ini) * sizeof *v);
}

static void merge_rec(int *v, int *aux, int ini, int fim) {
    if (fim - ini < 2) return;
    int meio = ini + (fim - ini) / 2;
    merge_rec(v, aux, ini, meio);
    merge_rec(v, aux, meio, fim);
    merge(v, aux, ini, meio, fim);
}

void merge_sort(int *v, int n) {
    int *aux = malloc((size_t)n * sizeof *aux);
    if (!aux) return;
    merge_rec(v, aux, 0, n);
    free(aux);
}
