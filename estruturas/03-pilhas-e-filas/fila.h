/*
 * Unidade III — Fila (FIFO) em duas representações:
 *   FilaSeq: vetor CIRCULAR (evita deslocar elementos)
 *   FilaEnc: nós encadeados com ponteiros para início e fim
 * E um Deque (fila de duas pontas) duplamente encadeado — base do ADAQUEUE.
 * Todas as operações são O(1).
 */
#ifndef FILA_H
#define FILA_H
#include <stdbool.h>

#define FILA_MAX 100

typedef struct {
    int dados[FILA_MAX];
    int inicio, tamanho;
} FilaSeq;

void fs_cria(FilaSeq *f);
bool fs_vazia(const FilaSeq *f);
bool fs_cheia(const FilaSeq *f);
bool fs_insere(FilaSeq *f, int valor);
bool fs_remove(FilaSeq *f, int *valor);
bool fs_primeiro(const FilaSeq *f, int *valor);

typedef struct NoFila {
    int valor;
    struct NoFila *prox;
} NoFila;

typedef struct {
    NoFila *inicio, *fim;
    int tamanho;
} FilaEnc;

void fe_cria(FilaEnc *f);
void fe_destroi(FilaEnc *f);
bool fe_vazia(const FilaEnc *f);
bool fe_insere(FilaEnc *f, int valor);
bool fe_remove(FilaEnc *f, int *valor);
bool fe_primeiro(const FilaEnc *f, int *valor);

typedef struct NoDeque {
    int valor;
    struct NoDeque *ant, *prox;
} NoDeque;

typedef struct {
    NoDeque *frente, *tras;
    int tamanho;
} Deque;

void dq_cria(Deque *d);
void dq_destroi(Deque *d);
bool dq_vazio(const Deque *d);
bool dq_insere_frente(Deque *d, int valor);
bool dq_insere_tras(Deque *d, int valor);
bool dq_remove_frente(Deque *d, int *valor);
bool dq_remove_tras(Deque *d, int *valor);

#endif
