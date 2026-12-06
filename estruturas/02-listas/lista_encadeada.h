/*
 * Unidade II — Lista simplesmente encadeada (LSE) com alocação dinâmica.
 *   inserir no início: O(1) | busca/acesso por posição: O(n)
 */
#ifndef LISTA_ENCADEADA_H
#define LISTA_ENCADEADA_H
#include <stdbool.h>

typedef struct NoLSE {
    int valor;
    struct NoLSE *prox;
} NoLSE;

typedef struct {
    NoLSE *cabeca;
    int tamanho;
} ListaEnc;

void le_cria(ListaEnc *l);
void le_destroi(ListaEnc *l);
bool le_vazia(const ListaEnc *l);
int  le_tamanho(const ListaEnc *l);
bool le_elemento(const ListaEnc *l, int pos, int *valor);
int  le_posicao(const ListaEnc *l, int valor);
bool le_insere(ListaEnc *l, int pos, int valor);  /* 1 <= pos <= tamanho+1 */
bool le_remove(ListaEnc *l, int pos, int *valor);
void le_inverte(ListaEnc *l);                     /* clássico de prova: O(n), O(1) memória */

#endif
