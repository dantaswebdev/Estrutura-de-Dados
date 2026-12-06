/*
 * Unidade II — Lista circular simplesmente encadeada.
 * Guarda apenas o ponteiro para o ÚLTIMO nó: o primeiro é ultimo->prox,
 * então inserir no início e no fim são ambos O(1).
 */
#ifndef LISTA_CIRCULAR_H
#define LISTA_CIRCULAR_H
#include <stdbool.h>

typedef struct NoLC {
    int valor;
    struct NoLC *prox;
} NoLC;

typedef struct {
    NoLC *ultimo;
    int tamanho;
} ListaCircular;

void lc_cria(ListaCircular *l);
void lc_destroi(ListaCircular *l);
bool lc_insere_inicio(ListaCircular *l, int valor);
bool lc_insere_fim(ListaCircular *l, int valor);
bool lc_remove_inicio(ListaCircular *l, int *valor);
/* Problema de Josephus: n pessoas em círculo, elimina-se a cada k. Retorna o sobrevivente (1..n). */
int  josephus(int n, int k);

#endif
