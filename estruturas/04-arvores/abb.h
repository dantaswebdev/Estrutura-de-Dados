/*
 * Unidade IV — Árvore Binária de Busca (ABB).
 * Para todo nó: chaves da subárvore esquerda < nó < chaves da subárvore direita.
 *   busca/inserção/remoção: O(h)  → O(log n) se balanceada, O(n) no pior caso.
 */
#ifndef ABB_H
#define ABB_H
#include <stdbool.h>

typedef struct NoABB {
    int chave;
    struct NoABB *esq, *dir;
} NoABB;

NoABB *abb_insere(NoABB *raiz, int chave);      /* ignora duplicatas */
NoABB *abb_remove(NoABB *raiz, int chave);
NoABB *abb_busca(NoABB *raiz, int chave);
void   abb_destroi(NoABB *raiz);
int    abb_altura(const NoABB *raiz);           /* árvore vazia = -1, folha = 0 */
int    abb_tamanho(const NoABB *raiz);
NoABB *abb_minimo(NoABB *raiz);
NoABB *abb_maximo(NoABB *raiz);

/* Caminhamentos: escrevem as chaves em out e retornam quantas escreveram. */
int abb_pre_ordem(const NoABB *raiz, int *out);
int abb_em_ordem(const NoABB *raiz, int *out);   /* sai ordenado! */
int abb_pos_ordem(const NoABB *raiz, int *out);
int abb_em_nivel(const NoABB *raiz, int *out);   /* BFS com fila */

#endif
