/*
 * Unidade I — Análise de Algoritmos
 * Busca linear O(n) vs. busca binária O(log n), contando comparações
 * para visualizar na prática a diferença entre as ordens de crescimento.
 */
#ifndef BUSCA_H
#define BUSCA_H

/* Retorna o índice de `chave` em v[0..n-1] ou -1. Conta comparações em *comps. */
int busca_linear(const int *v, int n, int chave, long *comps);

/* Requer v ordenado crescentemente. */
int busca_binaria(const int *v, int n, int chave, long *comps);

/* Ordenações clássicas para comparar O(n²) com O(n log n). */
void insertion_sort(int *v, int n);
void merge_sort(int *v, int n);

#endif
