#include <stdlib.h>
#include "fila.h"

/* ---------- Fila sequencial circular ---------- */
void fs_cria(FilaSeq *f) { f->inicio = 0; f->tamanho = 0; }
bool fs_vazia(const FilaSeq *f) { return f->tamanho == 0; }
bool fs_cheia(const FilaSeq *f) { return f->tamanho == FILA_MAX; }

bool fs_insere(FilaSeq *f, int valor) {
    if (fs_cheia(f)) return false;
    f->dados[(f->inicio + f->tamanho) % FILA_MAX] = valor;
    f->tamanho++;
    return true;
}

bool fs_remove(FilaSeq *f, int *valor) {
    if (fs_vazia(f)) return false;
    if (valor) *valor = f->dados[f->inicio];
    f->inicio = (f->inicio + 1) % FILA_MAX;
    f->tamanho--;
    return true;
}

bool fs_primeiro(const FilaSeq *f, int *valor) {
    if (fs_vazia(f)) return false;
    *valor = f->dados[f->inicio];
    return true;
}

/* ---------- Fila encadeada ---------- */
void fe_cria(FilaEnc *f) { f->inicio = f->fim = NULL; f->tamanho = 0; }
bool fe_vazia(const FilaEnc *f) { return f->inicio == NULL; }
void fe_destroi(FilaEnc *f) { while (fe_remove(f, NULL)) {} }

bool fe_insere(FilaEnc *f, int valor) {
    NoFila *n = malloc(sizeof *n);
    if (!n) return false;
    n->valor = valor;
    n->prox = NULL;
    if (f->fim) f->fim->prox = n; else f->inicio = n;
    f->fim = n;
    f->tamanho++;
    return true;
}

bool fe_remove(FilaEnc *f, int *valor) {
    if (fe_vazia(f)) return false;
    NoFila *n = f->inicio;
    if (valor) *valor = n->valor;
    f->inicio = n->prox;
    if (!f->inicio) f->fim = NULL;
    free(n);
    f->tamanho--;
    return true;
}

bool fe_primeiro(const FilaEnc *f, int *valor) {
    if (fe_vazia(f)) return false;
    *valor = f->inicio->valor;
    return true;
}

/* ---------- Deque ---------- */
void dq_cria(Deque *d) { d->frente = d->tras = NULL; d->tamanho = 0; }
bool dq_vazio(const Deque *d) { return d->tamanho == 0; }
void dq_destroi(Deque *d) { while (dq_remove_frente(d, NULL)) {} }

static NoDeque *novo_no(int valor) {
    NoDeque *n = malloc(sizeof *n);
    if (n) { n->valor = valor; n->ant = n->prox = NULL; }
    return n;
}

bool dq_insere_frente(Deque *d, int valor) {
    NoDeque *n = novo_no(valor);
    if (!n) return false;
    n->prox = d->frente;
    if (d->frente) d->frente->ant = n; else d->tras = n;
    d->frente = n;
    d->tamanho++;
    return true;
}

bool dq_insere_tras(Deque *d, int valor) {
    NoDeque *n = novo_no(valor);
    if (!n) return false;
    n->ant = d->tras;
    if (d->tras) d->tras->prox = n; else d->frente = n;
    d->tras = n;
    d->tamanho++;
    return true;
}

bool dq_remove_frente(Deque *d, int *valor) {
    if (dq_vazio(d)) return false;
    NoDeque *n = d->frente;
    if (valor) *valor = n->valor;
    d->frente = n->prox;
    if (d->frente) d->frente->ant = NULL; else d->tras = NULL;
    free(n);
    d->tamanho--;
    return true;
}

bool dq_remove_tras(Deque *d, int *valor) {
    if (dq_vazio(d)) return false;
    NoDeque *n = d->tras;
    if (valor) *valor = n->valor;
    d->tras = n->ant;
    if (d->tras) d->tras->prox = NULL; else d->frente = NULL;
    free(n);
    d->tamanho--;
    return true;
}
