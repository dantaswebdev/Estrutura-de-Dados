/*
 * Unidade II — Lista com representação sequencial (vetor).
 * Posições são 1-based, como nos slides da disciplina.
 *   acesso por posição: O(1) | inserção/remoção: O(n) (deslocamentos)
 */
#ifndef LISTA_SEQUENCIAL_H
#define LISTA_SEQUENCIAL_H
#include <stdbool.h>

#define LS_MAX 100

typedef struct {
    int dados[LS_MAX];
    int tamanho;
} ListaSeq;

void ls_cria(ListaSeq *l);
bool ls_vazia(const ListaSeq *l);
bool ls_cheia(const ListaSeq *l);
int  ls_tamanho(const ListaSeq *l);
bool ls_elemento(const ListaSeq *l, int pos, int *valor); /* lê o valor em pos      */
int  ls_posicao(const ListaSeq *l, int valor);            /* 1ª ocorrência ou -1    */
bool ls_modifica(ListaSeq *l, int pos, int valor);
bool ls_insere(ListaSeq *l, int pos, int valor);          /* 1 <= pos <= tamanho+1  */
bool ls_remove(ListaSeq *l, int pos, int *valor);

#endif
