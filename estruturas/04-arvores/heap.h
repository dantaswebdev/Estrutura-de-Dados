/*
 * Unidade IV — Heap binário máximo (fila de prioridade) sobre vetor.
 * Para o nó i (0-based): pai = (i-1)/2, filhos = 2i+1 e 2i+2.
 *   inserir / remover máximo: O(log n) | consultar máximo: O(1)
 *   heapsort: O(n log n), in-place.
 */
#ifndef HEAP_H
#define HEAP_H
#include <stdbool.h>

typedef struct {
    int *dados;
    int tamanho, capacidade;
} Heap;

bool heap_cria(Heap *h, int capacidade);
void heap_destroi(Heap *h);
bool heap_insere(Heap *h, int valor);
bool heap_remove_max(Heap *h, int *valor);
bool heap_max(const Heap *h, int *valor);
void heapsort(int *v, int n);   /* ordena crescentemente */

#endif
