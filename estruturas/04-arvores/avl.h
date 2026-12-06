/*
 * Unidade IV — Árvore AVL (Adelson-Velsky e Landis): ABB auto-balanceada.
 * Invariante: |altura(esq) - altura(dir)| <= 1 em todo nó.
 * Rebalanceia com rotações simples (LL, RR) e duplas (LR, RL).
 *   busca/inserção/remoção: O(log n) garantido.
 */
#ifndef AVL_H
#define AVL_H
#include <stdbool.h>

typedef struct NoAVL {
    int chave, altura;           /* altura de uma folha = 1 */
    struct NoAVL *esq, *dir;
} NoAVL;

NoAVL *avl_insere(NoAVL *raiz, int chave);
NoAVL *avl_remove(NoAVL *raiz, int chave);
bool   avl_contem(const NoAVL *raiz, int chave);
int    avl_altura(const NoAVL *raiz);
bool   avl_valida(const NoAVL *raiz);   /* confere ordem + balanceamento (para testes) */
void   avl_destroi(NoAVL *raiz);

#endif
