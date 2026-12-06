#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "pilha.h"
#include "fila.h"

static void testa_pilhas(void) {
    PilhaSeq ps; PilhaEnc pe; int v;
    ps_cria(&ps); pe_cria(&pe);
    for (int i = 0; i < 5; i++) { assert(ps_empilha(&ps, i)); assert(pe_empilha(&pe, i)); }
    for (int i = 4; i >= 0; i--) {
        assert(ps_desempilha(&ps, &v) && v == i);
        assert(pe_desempilha(&pe, &v) && v == i);
    }
    assert(!ps_desempilha(&ps, &v) && !pe_desempilha(&pe, &v));
    for (int i = 0; i < PILHA_MAX; i++) assert(ps_empilha(&ps, i));
    assert(!ps_empilha(&ps, 0));

    assert(expressao_balanceada("{a*[b+(c-d)]}"));
    assert(!expressao_balanceada("(]"));
    assert(!expressao_balanceada("(()"));
    assert(!expressao_balanceada("())"));

    bool ok;
    assert(avalia_posfixa("23*4+", &ok) == 10 && ok);
    assert(avalia_posfixa("93-4*2/", &ok) == 12 && ok);
    avalia_posfixa("2+", &ok); assert(!ok);

    char out[64];
    infixa_para_posfixa("a+b*c", out);               assert(strcmp(out, "abc*+") == 0);
    infixa_para_posfixa("(a+b)*(z+x)", out);         assert(strcmp(out, "ab+zx+*") == 0);
    infixa_para_posfixa("a-b-c", out);               assert(strcmp(out, "ab-c-") == 0);
    infixa_para_posfixa("a^b^c", out);               assert(strcmp(out, "abc^^") == 0);
    infixa_para_posfixa("((a+t)*((b+(a+c))^(c+d)))", out);
    assert(strcmp(out, "at+bac++cd+^*") == 0);       /* exemplo do SPOJ ONP */
}

static void testa_filas(void) {
    FilaSeq fs; FilaEnc fe; int v;
    fs_cria(&fs); fe_cria(&fe);
    /* força o vetor circular a "dar a volta" várias vezes */
    for (int rodada = 0; rodada < 3; rodada++) {
        for (int i = 0; i < FILA_MAX; i++) assert(fs_insere(&fs, i));
        assert(fs_cheia(&fs) && !fs_insere(&fs, -1));
        for (int i = 0; i < FILA_MAX / 2; i++) assert(fs_remove(&fs, &v) && v == i);
        for (int i = FILA_MAX / 2; i < FILA_MAX; i++) assert(fs_remove(&fs, &v) && v == i);
        assert(fs_vazia(&fs));
    }
    for (int i = 0; i < 10; i++) fe_insere(&fe, i);
    for (int i = 0; i < 10; i++) assert(fe_remove(&fe, &v) && v == i);
    assert(fe_vazia(&fe) && fe.fim == NULL);

    Deque d; dq_cria(&d);
    dq_insere_tras(&d, 2); dq_insere_frente(&d, 1); dq_insere_tras(&d, 3); /* 1 2 3 */
    assert(dq_remove_tras(&d, &v) && v == 3);
    assert(dq_remove_frente(&d, &v) && v == 1);
    assert(dq_remove_frente(&d, &v) && v == 2);
    assert(!dq_remove_tras(&d, &v));
    for (int i = 0; i < 100; i++) dq_insere_tras(&d, i);   /* caso que quebrava o ADAQUEUE */
    for (int i = 0; i < 100; i++) assert(dq_remove_frente(&d, &v) && v == i);
    dq_destroi(&d);
}

int main(void) {
    testa_pilhas();
    testa_filas();
    puts("  [ok] 03-pilhas-e-filas");
    return 0;
}
