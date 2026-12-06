/*
 * Unidade III — Pilha (LIFO) em duas representações:
 *   PilhaSeq: vetor de tamanho fixo     | PilhaEnc: nós encadeados
 * Todas as operações são O(1).
 */
#ifndef PILHA_H
#define PILHA_H
#include <stdbool.h>

#define PILHA_MAX 100

typedef struct {
    int dados[PILHA_MAX];
    int topo;                 /* índice do topo; -1 quando vazia */
} PilhaSeq;

void ps_cria(PilhaSeq *p);
bool ps_vazia(const PilhaSeq *p);
bool ps_cheia(const PilhaSeq *p);
bool ps_empilha(PilhaSeq *p, int valor);
bool ps_desempilha(PilhaSeq *p, int *valor);
bool ps_topo(const PilhaSeq *p, int *valor);

typedef struct NoPilha {
    int valor;
    struct NoPilha *abaixo;
} NoPilha;

typedef struct {
    NoPilha *topo;
    int tamanho;
} PilhaEnc;

void pe_cria(PilhaEnc *p);
void pe_destroi(PilhaEnc *p);
bool pe_vazia(const PilhaEnc *p);
bool pe_empilha(PilhaEnc *p, int valor);
bool pe_desempilha(PilhaEnc *p, int *valor);
bool pe_topo(const PilhaEnc *p, int *valor);

/* Aplicações clássicas de pilha */
bool expressao_balanceada(const char *s);              /* ( ) [ ] { } */
int  avalia_posfixa(const char *s, bool *ok);          /* ex.: "23*4+" = 10 (dígitos únicos) */
void infixa_para_posfixa(const char *in, char *out);   /* precedência + associatividade de ^ */

#endif
