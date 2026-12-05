#include <stdlib.h>
#include "lista_dupla.h"

void ld_cria(ListaDupla *l) { l->inicio = l->fim = NULL; l->tamanho = 0; }

void ld_destroi(ListaDupla *l) {
    NoLDE *p = l->inicio;
    while (p) { NoLDE *t = p->prox; free(p); p = t; }
    ld_cria(l);
}

int ld_tamanho(const ListaDupla *l) { return l->tamanho; }

/* Caminha pelo lado mais próximo: no máximo n/2 passos. */
static NoLDE *no_em(const ListaDupla *l, int pos) {
    NoLDE *p;
    if (pos <= l->tamanho / 2) {
        p = l->inicio;
        for (int i = 1; i < pos; i++) p = p->prox;
    } else {
        p = l->fim;
        for (int i = l->tamanho; i > pos; i--) p = p->ant;
    }
    return p;
}

bool ld_elemento(const ListaDupla *l, int pos, int *valor) {
    if (pos < 1 || pos > l->tamanho) return false;
    *valor = no_em(l, pos)->valor;
    return true;
}

bool ld_insere(ListaDupla *l, int pos, int valor) {
    if (pos < 1 || pos > l->tamanho + 1) return false;
    NoLDE *novo = malloc(sizeof *novo);
    if (!novo) return false;
    novo->valor = valor;

    if (l->tamanho == 0) {                    /* lista vazia */
        novo->ant = novo->prox = NULL;
        l->inicio = l->fim = novo;
    } else if (pos == 1) {                    /* início */
        novo->ant = NULL;
        novo->prox = l->inicio;
        l->inicio->ant = novo;
        l->inicio = novo;
    } else if (pos == l->tamanho + 1) {       /* fim */
        novo->prox = NULL;
        novo->ant = l->fim;
        l->fim->prox = novo;
        l->fim = novo;
    } else {                                  /* meio: antes do nó em pos */
        NoLDE *p = no_em(l, pos);
        novo->prox = p;
        novo->ant = p->ant;
        p->ant->prox = novo;
        p->ant = novo;
    }
    l->tamanho++;
    return true;
}

bool ld_remove(ListaDupla *l, int pos, int *valor) {
    if (pos < 1 || pos > l->tamanho) return false;
    NoLDE *p = no_em(l, pos);
    if (p->ant) p->ant->prox = p->prox; else l->inicio = p->prox;
    if (p->prox) p->prox->ant = p->ant; else l->fim = p->ant;
    if (valor) *valor = p->valor;
    free(p);
    l->tamanho--;
    return true;
}

bool ld_sana(const ListaDupla *l) {
    if (!l->inicio) return l->fim == NULL;
    if (l->inicio->ant || l->fim->prox) return false;
    for (NoLDE *p = l->inicio; p->prox; p = p->prox)
        if (p->prox->ant != p) return false;
    return true;
}
