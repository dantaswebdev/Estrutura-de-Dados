#include <stdlib.h>
#include "lista_circular.h"

void lc_cria(ListaCircular *l) { l->ultimo = NULL; l->tamanho = 0; }

void lc_destroi(ListaCircular *l) {
    while (l->tamanho) lc_remove_inicio(l, NULL);
}

bool lc_insere_inicio(ListaCircular *l, int valor) {
    NoLC *novo = malloc(sizeof *novo);
    if (!novo) return false;
    novo->valor = valor;
    if (!l->ultimo) {
        novo->prox = novo;
        l->ultimo = novo;
    } else {
        novo->prox = l->ultimo->prox;
        l->ultimo->prox = novo;
    }
    l->tamanho++;
    return true;
}

bool lc_insere_fim(ListaCircular *l, int valor) {
    if (!lc_insere_inicio(l, valor)) return false;
    l->ultimo = l->ultimo->prox;   /* o novo primeiro vira o último */
    return true;
}

bool lc_remove_inicio(ListaCircular *l, int *valor) {
    if (!l->ultimo) return false;
    NoLC *primeiro = l->ultimo->prox;
    if (valor) *valor = primeiro->valor;
    if (primeiro == l->ultimo) l->ultimo = NULL;
    else l->ultimo->prox = primeiro->prox;
    free(primeiro);
    l->tamanho--;
    return true;
}

int josephus(int n, int k) {
    ListaCircular l;
    lc_cria(&l);
    for (int i = 1; i <= n; i++) lc_insere_fim(&l, i);
    NoLC *ant = l.ultimo;
    while (l.tamanho > 1) {
        for (int i = 1; i < k; i++) ant = ant->prox;
        NoLC *morto = ant->prox;
        ant->prox = morto->prox;
        if (morto == l.ultimo) l.ultimo = ant;
        free(morto);
        l.tamanho--;
    }
    int sobrevivente = l.ultimo->valor;
    lc_destroi(&l);
    return sobrevivente;
}
