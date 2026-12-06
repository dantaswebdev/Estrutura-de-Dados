/*
 * Unidade II — Lista duplamente encadeada (LDE) com ponteiros para início e fim.
 *   inserção/remoção nas pontas: O(1) | percurso nos dois sentidos
 */
#ifndef LISTA_DUPLA_H
#define LISTA_DUPLA_H
#include <stdbool.h>

typedef struct NoLDE {
    int valor;
    struct NoLDE *ant, *prox;
} NoLDE;

typedef struct {
    NoLDE *inicio, *fim;
    int tamanho;
} ListaDupla;

void ld_cria(ListaDupla *l);
void ld_destroi(ListaDupla *l);
int  ld_tamanho(const ListaDupla *l);
bool ld_insere(ListaDupla *l, int pos, int valor);
bool ld_remove(ListaDupla *l, int pos, int *valor);
bool ld_elemento(const ListaDupla *l, int pos, int *valor);
/* Verifica a "sanidade" da lista: para todo nó p, p->prox->ant == p
   (mesma ideia do exercício SANIDADE do SPOJ). */
bool ld_sana(const ListaDupla *l);

#endif
