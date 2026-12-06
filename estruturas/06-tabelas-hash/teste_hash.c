#include <assert.h>
#include <stdio.h>
#include "hash.h"

static void testa_encadeada(void) {
    HashEnc h; int v;
    assert(he_cria(&h, 7) && h.m == 7);
    assert(hash_divisao(-3, 7) == 4);
    /* 3, 10, 17 colidem em m=7 */
    he_insere(&h, 3, 30); he_insere(&h, 10, 100); he_insere(&h, 17, 170);
    assert(he_busca(&h, 10, &v) && v == 100);
    he_insere(&h, 10, 101);
    assert(he_busca(&h, 10, &v) && v == 101 && h.n == 3);
    assert(he_remove(&h, 10) && !he_busca(&h, 10, &v));
    assert(he_busca(&h, 17, &v) && v == 170);
    for (int i = 0; i < 1000; i++) he_insere(&h, i * 31, i);
    assert(he_fator_carga(&h) <= 1.0 && h.m > 7);            /* houve rehash */
    for (int i = 0; i < 1000; i++) assert(he_busca(&h, i * 31, &v) && v == i);
    he_destroi(&h);
}

static void testa_aberta(void) {
    HashAberta h; int v;
    assert(ha_cria(&h, 11));
    ha_insere(&h, 1, 10); ha_insere(&h, 12, 120); ha_insere(&h, 23, 230); /* colidem em 1 */
    assert(ha_remove(&h, 12));
    /* a lápide em 12 não pode impedir que 23 seja encontrado */
    assert(ha_busca(&h, 23, &v) && v == 230);
    assert(!ha_busca(&h, 12, &v));
    for (int i = 0; i < 2000; i++) assert(ha_insere(&h, i, -i));
    for (int i = 0; i < 2000; i += 3) assert(ha_remove(&h, i));
    for (int i = 0; i < 2000; i++) assert(ha_busca(&h, i, &v) == (i % 3 != 0));
    assert(2 * (h.n + h.removidos) <= h.m);
    ha_destroi(&h);
}

int main(void) {
    testa_encadeada();
    testa_aberta();
    puts("  [ok] 06-tabelas-hash");
    return 0;
}
