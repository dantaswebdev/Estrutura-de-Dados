#include <stdlib.h>
#include "hash.h"

int hash_divisao(int chave, int m) {
    int r = chave % m;
    return r < 0 ? r + m : r;   /* chaves negativas também caem em [0, m) */
}

static bool eh_primo(int x) {
    if (x < 2) return false;
    for (int d = 2; d * d <= x; d++) if (x % d == 0) return false;
    return true;
}

static int proximo_primo(int x) {
    while (!eh_primo(x)) x++;
    return x;
}

/* ===================== Encadeamento separado ===================== */

bool he_cria(HashEnc *h, int m) {
    h->m = proximo_primo(m < 2 ? 2 : m);
    h->n = 0;
    h->baldes = calloc((size_t)h->m, sizeof *h->baldes);
    return h->baldes != NULL;
}

void he_destroi(HashEnc *h) {
    for (int i = 0; i < h->m; i++) {
        NoHash *p = h->baldes[i];
        while (p) { NoHash *t = p->prox; free(p); p = t; }
    }
    free(h->baldes);
    h->baldes = NULL;
    h->m = h->n = 0;
}

double he_fator_carga(const HashEnc *h) { return (double)h->n / h->m; }

static bool he_rehash(HashEnc *h) {
    HashEnc novo;
    if (!he_cria(&novo, 2 * h->m)) return false;
    for (int i = 0; i < h->m; i++)
        for (NoHash *p = h->baldes[i], *t; p; p = t) {
            t = p->prox;                         /* reaproveita os nós */
            int j = hash_divisao(p->chave, novo.m);
            p->prox = novo.baldes[j];
            novo.baldes[j] = p;
        }
    free(h->baldes);
    novo.n = h->n;
    *h = novo;
    return true;
}

bool he_insere(HashEnc *h, int chave, int valor) {
    int i = hash_divisao(chave, h->m);
    for (NoHash *p = h->baldes[i]; p; p = p->prox)
        if (p->chave == chave) { p->valor = valor; return true; }
    NoHash *n = malloc(sizeof *n);
    if (!n) return false;
    n->chave = chave; n->valor = valor;
    n->prox = h->baldes[i];
    h->baldes[i] = n;
    h->n++;
    if (he_fator_carga(h) > 1.0) he_rehash(h);   /* mantém listas curtas */
    return true;
}

bool he_busca(const HashEnc *h, int chave, int *valor) {
    for (NoHash *p = h->baldes[hash_divisao(chave, h->m)]; p; p = p->prox)
        if (p->chave == chave) { if (valor) *valor = p->valor; return true; }
    return false;
}

bool he_remove(HashEnc *h, int chave) {
    NoHash **pp = &h->baldes[hash_divisao(chave, h->m)];
    for (; *pp; pp = &(*pp)->prox)
        if ((*pp)->chave == chave) {
            NoHash *alvo = *pp;
            *pp = alvo->prox;
            free(alvo);
            h->n--;
            return true;
        }
    return false;
}

/* ===================== Endereçamento aberto ===================== */

bool ha_cria(HashAberta *h, int m) {
    h->m = proximo_primo(m < 2 ? 2 : m);
    h->n = h->removidos = 0;
    h->slots = calloc((size_t)h->m, sizeof *h->slots);   /* calloc => tudo LIVRE */
    return h->slots != NULL;
}

void ha_destroi(HashAberta *h) { free(h->slots); h->slots = NULL; h->m = h->n = 0; }

/* Retorna o índice da chave, ou -1. Sondagem linear: h(k), h(k)+1, h(k)+2, ... */
static int ha_procura(const HashAberta *h, int chave) {
    int i = hash_divisao(chave, h->m);
    for (int t = 0; t < h->m; t++, i = (i + 1) % h->m) {
        if (h->slots[i].estado == LIVRE) return -1;     /* fim da cadeia de sondagem */
        if (h->slots[i].estado == OCUPADO && h->slots[i].chave == chave) return i;
    }
    return -1;
}

static bool ha_rehash(HashAberta *h, int novo_m) {
    HashAberta novo;
    if (!ha_cria(&novo, novo_m)) return false;
    for (int i = 0; i < h->m; i++)
        if (h->slots[i].estado == OCUPADO) ha_insere(&novo, h->slots[i].chave, h->slots[i].valor);
    free(h->slots);
    *h = novo;           /* lápides são descartadas aqui */
    return true;
}

bool ha_insere(HashAberta *h, int chave, int valor) {
    int i = ha_procura(h, chave);
    if (i >= 0) { h->slots[i].valor = valor; return true; }
    /* fator de carga (contando lápides) <= 0.5 mantém sondagens curtas */
    if (2 * (h->n + h->removidos + 1) > h->m && !ha_rehash(h, 2 * h->m)) return false;
    i = hash_divisao(chave, h->m);
    while (h->slots[i].estado == OCUPADO) i = (i + 1) % h->m;
    if (h->slots[i].estado == REMOVIDO) h->removidos--;   /* reaproveita lápide */
    h->slots[i] = (Slot){ chave, valor, OCUPADO };
    h->n++;
    return true;
}

bool ha_busca(const HashAberta *h, int chave, int *valor) {
    int i = ha_procura(h, chave);
    if (i < 0) return false;
    if (valor) *valor = h->slots[i].valor;
    return true;
}

bool ha_remove(HashAberta *h, int chave) {
    int i = ha_procura(h, chave);
    if (i < 0) return false;
    /* não pode virar LIVRE: quebraria a cadeia de sondagem de outras chaves */
    h->slots[i].estado = REMOVIDO;
    h->n--;
    h->removidos++;
    return true;
}
