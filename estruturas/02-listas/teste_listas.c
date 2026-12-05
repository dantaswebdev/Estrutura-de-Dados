#include <assert.h>
#include <stdio.h>
#include "lista_sequencial.h"
#include "lista_encadeada.h"
#include "lista_dupla.h"
#include "lista_circular.h"

static void testa_sequencial(void) {
    ListaSeq l; int v;
    ls_cria(&l);
    assert(ls_vazia(&l));
    assert(ls_insere(&l, 1, 10));
    assert(ls_insere(&l, 2, 30));
    assert(ls_insere(&l, 2, 20));          /* 10 20 30 */
    assert(!ls_insere(&l, 9, 99));         /* posição inválida */
    assert(ls_elemento(&l, 2, &v) && v == 20);
    assert(ls_posicao(&l, 30) == 3);
    assert(ls_remove(&l, 1, &v) && v == 10);
    assert(ls_tamanho(&l) == 2 && ls_posicao(&l, 20) == 1);
    for (int i = ls_tamanho(&l); i < LS_MAX; i++) assert(ls_insere(&l, i + 1, i));
    assert(ls_cheia(&l) && !ls_insere(&l, 1, 0));
}

static void testa_encadeada(void) {
    ListaEnc l; int v;
    le_cria(&l);
    for (int i = 1; i <= 5; i++) assert(le_insere(&l, i, i * 10)); /* 10..50 */
    assert(le_insere(&l, 1, 0));
    assert(le_tamanho(&l) == 6);
    assert(le_remove(&l, 6, &v) && v == 50);
    assert(le_remove(&l, 3, &v) && v == 20);                       /* 0 10 30 40 */
    le_inverte(&l);                                                /* 40 30 10 0 */
    assert(le_elemento(&l, 1, &v) && v == 40);
    assert(le_posicao(&l, 0) == 4);
    assert(le_posicao(&l, 999) == -1);
    le_destroi(&l);
    assert(le_vazia(&l));
}

static void testa_dupla(void) {
    ListaDupla l; int v;
    ld_cria(&l);
    assert(ld_sana(&l));
    for (int i = 1; i <= 6; i++) assert(ld_insere(&l, i, i));    /* 1..6 */
    assert(ld_insere(&l, 4, 99));                                 /* 1 2 3 99 4 5 6 */
    assert(ld_elemento(&l, 4, &v) && v == 99);
    assert(ld_elemento(&l, 7, &v) && v == 6);
    assert(ld_remove(&l, 1, &v) && v == 1);
    assert(ld_remove(&l, ld_tamanho(&l), &v) && v == 6);
    assert(ld_sana(&l));
    l.inicio->prox->ant = NULL;                                   /* "corrompe" a lista */
    assert(!ld_sana(&l));
    l.inicio->prox->ant = l.inicio;
    ld_destroi(&l);
}

static void testa_circular(void) {
    ListaCircular l; int v;
    lc_cria(&l);
    lc_insere_fim(&l, 2);
    lc_insere_inicio(&l, 1);
    lc_insere_fim(&l, 3);
    assert(lc_remove_inicio(&l, &v) && v == 1);
    assert(lc_remove_inicio(&l, &v) && v == 2);
    assert(lc_remove_inicio(&l, &v) && v == 3);
    assert(!lc_remove_inicio(&l, &v));
    assert(josephus(7, 3) == 4);
    assert(josephus(41, 3) == 31);
    assert(josephus(1, 5) == 1);
}

int main(void) {
    testa_sequencial();
    testa_encadeada();
    testa_dupla();
    testa_circular();
    puts("  [ok] 02-listas");
    return 0;
}
