#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "abb.h"
#include "avl.h"
#include "heap.h"

static int iguais(const int *a, const int *b, int n) { return memcmp(a, b, (size_t)n * sizeof *a) == 0; }

static void testa_abb(void) {
    /*            50
     *          /    \
     *        30      70
     *       /  \    /  \
     *     20   40  60   80        */
    int chaves[] = {50, 30, 70, 20, 40, 60, 80};
    NoABB *r = NULL;
    for (int i = 0; i < 7; i++) r = abb_insere(r, chaves[i]);
    r = abb_insere(r, 40);                      /* duplicata ignorada */
    assert(abb_tamanho(r) == 7 && abb_altura(r) == 2);

    int out[16], n;
    int pre[] = {50, 30, 20, 40, 70, 60, 80};
    int em[]  = {20, 30, 40, 50, 60, 70, 80};
    int pos[] = {20, 40, 30, 60, 80, 70, 50};
    int niv[] = {50, 30, 70, 20, 40, 60, 80};
    n = abb_pre_ordem(r, out); assert(n == 7 && iguais(out, pre, 7));
    n = abb_em_ordem(r, out);  assert(n == 7 && iguais(out, em, 7));
    n = abb_pos_ordem(r, out); assert(n == 7 && iguais(out, pos, 7));
    n = abb_em_nivel(r, out);  assert(n == 7 && iguais(out, niv, 7));

    assert(abb_busca(r, 60) && !abb_busca(r, 65));
    assert(abb_minimo(r)->chave == 20 && abb_maximo(r)->chave == 80);

    r = abb_remove(r, 20);   /* folha      */
    r = abb_remove(r, 30);   /* 1 filho    */
    r = abb_remove(r, 50);   /* 2 filhos (raiz) */
    int depois[] = {40, 60, 70, 80};
    n = abb_em_ordem(r, out); assert(n == 4 && iguais(out, depois, 4));
    abb_destroi(r);

    /* pior caso: inserção ordenada degenera em lista */
    r = NULL;
    for (int i = 0; i < 100; i++) r = abb_insere(r, i);
    assert(abb_altura(r) == 99);
    abb_destroi(r);
}

static void testa_avl(void) {
    NoAVL *r = NULL;
    for (int i = 0; i < 1000; i++) { r = avl_insere(r, i); }   /* inserção ordenada */
    assert(avl_valida(r));
    assert(avl_altura(r) <= 15);       /* AVL: h <= 1.44·log2(n+2) ≈ 14.4 */
    for (int i = 0; i < 1000; i += 2) r = avl_remove(r, i);
    assert(avl_valida(r));
    for (int i = 0; i < 1000; i++) assert(avl_contem(r, i) == (i % 2 == 1));

    srand(42);
    for (int i = 0; i < 5000; i++) {
        int k = rand() % 2000;
        r = (rand() % 3) ? avl_insere(r, k) : avl_remove(r, k);
    }
    assert(avl_valida(r));
    avl_destroi(r);
}

static void testa_heap(void) {
    Heap h; int v, ant;
    assert(heap_cria(&h, 2));
    int xs[] = {5, 1, 9, 3, 7, 9, -2, 8};
    for (int i = 0; i < 8; i++) assert(heap_insere(&h, xs[i]));   /* força realloc */
    assert(heap_max(&h, &v) && v == 9);
    heap_remove_max(&h, &ant);
    while (heap_remove_max(&h, &v)) { assert(v <= ant); ant = v; }
    heap_destroi(&h);

    int a[200];
    srand(7);
    for (int i = 0; i < 200; i++) a[i] = rand() % 1000 - 500;
    heapsort(a, 200);
    for (int i = 1; i < 200; i++) assert(a[i - 1] <= a[i]);
}

int main(void) {
    testa_abb();
    testa_avl();
    testa_heap();
    puts("  [ok] 04-arvores");
    return 0;
}
