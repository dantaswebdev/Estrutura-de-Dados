#include <stdlib.h>
#include "abb.h"

NoABB *abb_insere(NoABB *raiz, int chave) {
    if (!raiz) {
        NoABB *n = malloc(sizeof *n);
        if (!n) return NULL;
        n->chave = chave;
        n->esq = n->dir = NULL;
        return n;
    }
    if (chave < raiz->chave) raiz->esq = abb_insere(raiz->esq, chave);
    else if (chave > raiz->chave) raiz->dir = abb_insere(raiz->dir, chave);
    return raiz;
}

NoABB *abb_busca(NoABB *raiz, int chave) {
    while (raiz && raiz->chave != chave)
        raiz = (chave < raiz->chave) ? raiz->esq : raiz->dir;
    return raiz;
}

NoABB *abb_minimo(NoABB *raiz) {
    while (raiz && raiz->esq) raiz = raiz->esq;
    return raiz;
}

NoABB *abb_maximo(NoABB *raiz) {
    while (raiz && raiz->dir) raiz = raiz->dir;
    return raiz;
}

NoABB *abb_remove(NoABB *raiz, int chave) {
    if (!raiz) return NULL;
    if (chave < raiz->chave) {
        raiz->esq = abb_remove(raiz->esq, chave);
    } else if (chave > raiz->chave) {
        raiz->dir = abb_remove(raiz->dir, chave);
    } else if (raiz->esq && raiz->dir) {
        /* 2 filhos: copia o sucessor (menor da direita) e remove-o */
        NoABB *suc = abb_minimo(raiz->dir);
        raiz->chave = suc->chave;
        raiz->dir = abb_remove(raiz->dir, suc->chave);
    } else {
        /* 0 ou 1 filho: o filho (ou NULL) sobe no lugar do nó */
        NoABB *filho = raiz->esq ? raiz->esq : raiz->dir;
        free(raiz);
        return filho;
    }
    return raiz;
}

void abb_destroi(NoABB *raiz) {
    if (!raiz) return;
    abb_destroi(raiz->esq);
    abb_destroi(raiz->dir);
    free(raiz);
}

int abb_altura(const NoABB *raiz) {
    if (!raiz) return -1;
    int he = abb_altura(raiz->esq), hd = abb_altura(raiz->dir);
    return 1 + (he > hd ? he : hd);
}

int abb_tamanho(const NoABB *raiz) {
    return raiz ? 1 + abb_tamanho(raiz->esq) + abb_tamanho(raiz->dir) : 0;
}

int abb_pre_ordem(const NoABB *r, int *out) {
    if (!r) return 0;
    int k = 0;
    out[k++] = r->chave;
    k += abb_pre_ordem(r->esq, out + k);
    k += abb_pre_ordem(r->dir, out + k);
    return k;
}

int abb_em_ordem(const NoABB *r, int *out) {
    if (!r) return 0;
    int k = abb_em_ordem(r->esq, out);
    out[k++] = r->chave;
    return k + abb_em_ordem(r->dir, out + k);
}

int abb_pos_ordem(const NoABB *r, int *out) {
    if (!r) return 0;
    int k = abb_pos_ordem(r->esq, out);
    k += abb_pos_ordem(r->dir, out + k);
    out[k++] = r->chave;
    return k;
}

int abb_em_nivel(const NoABB *r, int *out) {
    int n = abb_tamanho(r);
    if (!n) return 0;
    const NoABB **fila = malloc((size_t)n * sizeof *fila);
    if (!fila) return 0;
    int ini = 0, fim = 0, k = 0;
    fila[fim++] = r;
    while (ini < fim) {
        const NoABB *p = fila[ini++];
        out[k++] = p->chave;
        if (p->esq) fila[fim++] = p->esq;
        if (p->dir) fila[fim++] = p->dir;
    }
    free(fila);
    return k;
}
