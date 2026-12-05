#include "lista_sequencial.h"

void ls_cria(ListaSeq *l) { l->tamanho = 0; }
bool ls_vazia(const ListaSeq *l) { return l->tamanho == 0; }
bool ls_cheia(const ListaSeq *l) { return l->tamanho == LS_MAX; }
int  ls_tamanho(const ListaSeq *l) { return l->tamanho; }

bool ls_elemento(const ListaSeq *l, int pos, int *valor) {
    if (pos < 1 || pos > l->tamanho) return false;
    *valor = l->dados[pos - 1];
    return true;
}

int ls_posicao(const ListaSeq *l, int valor) {
    for (int i = 0; i < l->tamanho; i++)
        if (l->dados[i] == valor) return i + 1;
    return -1;
}

bool ls_modifica(ListaSeq *l, int pos, int valor) {
    if (pos < 1 || pos > l->tamanho) return false;
    l->dados[pos - 1] = valor;
    return true;
}

bool ls_insere(ListaSeq *l, int pos, int valor) {
    if (ls_cheia(l) || pos < 1 || pos > l->tamanho + 1) return false;
    for (int i = l->tamanho; i >= pos; i--)       /* desloca para a direita */
        l->dados[i] = l->dados[i - 1];
    l->dados[pos - 1] = valor;
    l->tamanho++;
    return true;
}

bool ls_remove(ListaSeq *l, int pos, int *valor) {
    if (pos < 1 || pos > l->tamanho) return false;
    if (valor) *valor = l->dados[pos - 1];
    for (int i = pos - 1; i < l->tamanho - 1; i++) /* desloca para a esquerda */
        l->dados[i] = l->dados[i + 1];
    l->tamanho--;
    return true;
}
