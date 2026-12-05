# Unidade IV · Árvores

> Nomenclatura · Árvores binárias · Caminhamentos · Árvores binárias de busca · Árvores balanceadas · Heap

## 🌳 Nomenclatura

```
              50          ← raiz (nível 0)
            /    \
          30      70      ← nível 1
         /  \    /  \
       20   40  60   80   ← folhas (nível 2)
```

- **Grau** de um nó: nº de filhos. **Folha**: nó de grau 0.
- **Altura** da árvore: maior caminho raiz→folha (aqui, 2). Árvore vazia = −1.
- **Árvore binária cheia** de altura h tem 2^(h+1) − 1 nós → altura mínima ≈ log₂ n.

## 🚶 Caminhamentos (na árvore acima)

| Percurso | Ordem | Resultado |
|---|---|---|
| Pré-ordem | raiz, esq, dir | `50 30 20 40 70 60 80` |
| Em ordem | esq, raiz, dir | `20 30 40 50 60 70 80` ← **ordenado** numa ABB |
| Pós-ordem | esq, dir, raiz | `20 40 30 60 80 70 50` |
| Em nível | BFS com fila | `50 30 70 20 40 60 80` |

## 🔍 Árvore Binária de Busca (ABB)

Esquerda < nó < direita. Remoção tem 3 casos: **folha** (só remove), **1 filho** (o filho sobe), **2 filhos** (troca pelo sucessor, o menor da subárvore direita).

O problema: inserir em ordem `1, 2, 3, …` degenera a ABB numa lista (altura n − 1). O teste mostra isso com 100 chaves.

## ⚖️ AVL: árvore balanceada

Fator de balanceamento `fb = altura(esq) − altura(dir)` ∈ {−1, 0, 1} em todo nó. Quando sai disso, aplica rotações:

| Caso | Situação | Correção |
|---|---|---|
| LL | fb > 1 e filho esq. com fb ≥ 0 | rotação simples à direita |
| RR | fb < −1 e filho dir. com fb ≤ 0 | rotação simples à esquerda |
| LR | fb > 1 e filho esq. com fb < 0 | esquerda no filho, depois direita |
| RL | fb < −1 e filho dir. com fb > 0 | direita no filho, depois esquerda |

Com as mesmas 1000 inserções ordenadas que destroem a ABB, a AVL fica com altura ≤ 15.

## ⛰️ Heap

Árvore binária **completa** guardada num vetor (pai de `i` = `(i−1)/2`, filhos = `2i+1`, `2i+2`) em que todo pai ≥ filhos. Base da **fila de prioridade** e do **heapsort**.

## 📂 Arquivos

| Arquivo | Conteúdo |
|---|---|
| [`abb.h`](abb.h) | ABB: insere, busca, remove, mín/máx, altura, 4 caminhamentos |
| [`avl.h`](avl.h) | AVL com as 4 rotações, remoção balanceada e validador |
| [`heap.h`](heap.h) | max-heap dinâmico + heapsort |
| [`teste_arvores.c`](teste_arvores.c) | testes (inclui 5000 operações aleatórias na AVL) |

📎 Versões do professor: [`c/arvore-binaria`](../../material-do-professor/c/arvore-binaria), [`c/arvore-binaria-de-pesquisa`](../../material-do-professor/c/arvore-binaria-de-pesquisa), [`java/arvbin`](../../material-do-professor/java/arvbin).
