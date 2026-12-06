/*
 * Unidade VI — Tabelas Hash (chave inteira -> valor inteiro).
 *
 * HashEnc: tratamento de colisões por ENCADEAMENTO SEPARADO (lista em cada posição).
 * HashAberta: ENDEREÇAMENTO ABERTO com sondagem linear e remoção por marcação ("lápide").
 * Ambas fazem REESPALHAMENTO (rehash) quando o fator de carga passa do limite.
 *   operações: O(1) em média | O(n) no pior caso (todas as chaves colidem)
 */
#ifndef HASH_H
#define HASH_H
#include <stdbool.h>

/* Método da divisão: h(k) = k mod m (m primo espalha melhor). */
int hash_divisao(int chave, int m);

typedef struct NoHash {
    int chave, valor;
    struct NoHash *prox;
} NoHash;

typedef struct {
    NoHash **baldes;
    int m, n;               /* m = nº de posições, n = nº de chaves */
} HashEnc;

bool he_cria(HashEnc *h, int m);
void he_destroi(HashEnc *h);
bool he_insere(HashEnc *h, int chave, int valor);   /* atualiza se já existir */
bool he_busca(const HashEnc *h, int chave, int *valor);
bool he_remove(HashEnc *h, int chave);
double he_fator_carga(const HashEnc *h);

typedef enum { LIVRE, OCUPADO, REMOVIDO } EstadoSlot;

typedef struct {
    int chave, valor;
    EstadoSlot estado;
} Slot;

typedef struct {
    Slot *slots;
    int m, n, removidos;
} HashAberta;

bool ha_cria(HashAberta *h, int m);
void ha_destroi(HashAberta *h);
bool ha_insere(HashAberta *h, int chave, int valor);
bool ha_busca(const HashAberta *h, int chave, int *valor);
bool ha_remove(HashAberta *h, int chave);

#endif
