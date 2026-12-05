#include <stdlib.h>
#include "lista_encadeada.h"

void le_cria(ListaEnc *l) { l->cabeca = NULL; l->tamanho = 0; }

void le_destroi(ListaEnc *l) {
    NoLSE *p = l->cabeca;
    while (p) { NoLSE *t = p->prox; free(p); p = t; }
    le_cria(l);
}

bool le_vazia(const ListaEnc *l) { return l->cabeca == NULL; }
int  le_tamanho(const ListaEnc *l) { return l->tamanho; }

bool le_elemento(const ListaEnc *l, int pos, int *valor) {
    if (pos < 1 || pos > l->tamanho) return false;
    NoLSE *p = l->cabeca;
    for (int i = 1; i < pos; i++) p = p->prox;
    *valor = p->valor;
    return true;
}

int le_posicao(const ListaEnc *l, int valor) {
    int i = 1;
    for (NoLSE *p = l->cabeca; p; p = p->prox, i++)
        if (p->valor == valor) return i;
    return -1;
}

bool le_insere(ListaEnc *l, int pos, int valor) {
    if (pos < 1 || pos > l->tamanho + 1) return false;
    NoLSE *novo = malloc(sizeof *novo);
    if (!novo) return false;
    novo->valor = valor;
    if (pos == 1) {
        novo->prox = l->cabeca;
        l->cabeca = novo;
    } else {
        NoLSE *ant = l->cabeca;
        for (int i = 1; i < pos - 1; i++) ant = ant->prox;
        novo->prox = ant->prox;
        ant->prox = novo;
    }
    l->tamanho++;
    return true;
}

bool le_remove(ListaEnc *l, int pos, int *valor) {
    if (pos < 1 || pos > l->tamanho) return false;
    NoLSE *alvo;
    if (pos == 1) {
        alvo = l->cabeca;
        l->cabeca = alvo->prox;
    } else {
        NoLSE *ant = l->cabeca;
        for (int i = 1; i < pos - 1; i++) ant = ant->prox;
        alvo = ant->prox;
        ant->prox = alvo->prox;
    }
    if (valor) *valor = alvo->valor;
    free(alvo);
    l->tamanho--;
    return true;
}

void le_inverte(ListaEnc *l) {
    NoLSE *ant = NULL, *atual = l->cabeca;
    while (atual) {
        NoLSE *prox = atual->prox;
        atual->prox = ant;
        ant = atual;
        atual = prox;
    }
    l->cabeca = ant;
}
