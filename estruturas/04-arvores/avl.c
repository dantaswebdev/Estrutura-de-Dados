#include <limits.h>
#include <stdlib.h>
#include "avl.h"

static int max(int a, int b) { return a > b ? a : b; }
int avl_altura(const NoAVL *n) { return n ? n->altura : 0; }
static void atualiza(NoAVL *n) { n->altura = 1 + max(avl_altura(n->esq), avl_altura(n->dir)); }
static int fb(const NoAVL *n) { return avl_altura(n->esq) - avl_altura(n->dir); }

/*      y               x
 *     / \             / \
 *    x   C   ==>     A   y
 *   / \                 / \
 *  A   B               B   C      (rotação à direita) */
static NoAVL *rot_dir(NoAVL *y) {
    NoAVL *x = y->esq;
    y->esq = x->dir;
    x->dir = y;
    atualiza(y);
    atualiza(x);
    return x;
}

static NoAVL *rot_esq(NoAVL *x) {
    NoAVL *y = x->dir;
    x->dir = y->esq;
    y->esq = x;
    atualiza(x);
    atualiza(y);
    return y;
}

static NoAVL *balanceia(NoAVL *n) {
    atualiza(n);
    int b = fb(n);
    if (b > 1) {                                   /* pesado à esquerda */
        if (fb(n->esq) < 0) n->esq = rot_esq(n->esq);   /* caso LR */
        return rot_dir(n);                              /* caso LL */
    }
    if (b < -1) {                                  /* pesado à direita */
        if (fb(n->dir) > 0) n->dir = rot_dir(n->dir);   /* caso RL */
        return rot_esq(n);                              /* caso RR */
    }
    return n;
}

NoAVL *avl_insere(NoAVL *r, int chave) {
    if (!r) {
        NoAVL *n = malloc(sizeof *n);
        if (!n) return NULL;
        n->chave = chave; n->altura = 1; n->esq = n->dir = NULL;
        return n;
    }
    if (chave < r->chave) r->esq = avl_insere(r->esq, chave);
    else if (chave > r->chave) r->dir = avl_insere(r->dir, chave);
    else return r;
    return balanceia(r);
}

NoAVL *avl_remove(NoAVL *r, int chave) {
    if (!r) return NULL;
    if (chave < r->chave) {
        r->esq = avl_remove(r->esq, chave);
    } else if (chave > r->chave) {
        r->dir = avl_remove(r->dir, chave);
    } else if (r->esq && r->dir) {
        NoAVL *suc = r->dir;
        while (suc->esq) suc = suc->esq;
        r->chave = suc->chave;
        r->dir = avl_remove(r->dir, suc->chave);
    } else {
        NoAVL *filho = r->esq ? r->esq : r->dir;
        free(r);
        return filho;
    }
    return balanceia(r);
}

bool avl_contem(const NoAVL *r, int chave) {
    while (r && r->chave != chave) r = chave < r->chave ? r->esq : r->dir;
    return r != NULL;
}

static bool valida(const NoAVL *r, long min, long max_) {
    if (!r) return true;
    if (r->chave <= min || r->chave >= max_) return false;
    if (r->altura != 1 + max(avl_altura(r->esq), avl_altura(r->dir))) return false;
    if (abs(fb(r)) > 1) return false;
    return valida(r->esq, min, r->chave) && valida(r->dir, r->chave, max_);
}

bool avl_valida(const NoAVL *r) { return valida(r, (long)INT_MIN - 1, (long)INT_MAX + 1); }

void avl_destroi(NoAVL *r) {
    if (!r) return;
    avl_destroi(r->esq);
    avl_destroi(r->dir);
    free(r);
}
