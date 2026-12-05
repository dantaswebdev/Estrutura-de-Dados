# Unidade II · Listas e Estruturas Dinâmicas

> Listas sequenciais · Alocação dinâmica · Listas simplesmente encadeadas · Outros tipos de listas encadeadas

## 🧠 Representações

**Sequencial (vetor)** — elementos contíguos na memória:

```
dados: [ 10 | 20 | 30 |    |    ]   tamanho = 3
          1    2    3                (posições 1-based, como nos slides)
```

**Simplesmente encadeada** — cada nó aponta para o próximo:

```
cabeca → [10|•] → [20|•] → [30|∅]
```

**Duplamente encadeada** — percorre nos dois sentidos, remoção O(1) dado o nó:

```
inicio → [∅|10|•] ⇄ [•|20|•] ⇄ [•|30|∅] ← fim
```

**Circular** — o último aponta para o primeiro; guardando só `ultimo`, temos início e fim em O(1):

```
        ┌──────────────────────────┐
        ↓                          │
      [10|•] → [20|•] → [30|•] ────┘
                          ↑
                        ultimo
```

## ⚖️ Quando usar cada uma

| | Sequencial | Encadeada |
|---|---|---|
| Acesso à k-ésima posição | ✅ O(1) | ❌ O(n) |
| Inserir/remover no início | ❌ O(n) (desloca tudo) | ✅ O(1) |
| Tamanho máximo | fixo (`LS_MAX`) | só a memória |
| Uso de cache | ótimo | ruim (nós espalhados) |

## 📂 Arquivos

| Arquivo | Conteúdo |
|---|---|
| [`lista_sequencial.h`](lista_sequencial.h) | lista em vetor: `elemento`, `posicao`, `insere`, `remove`, `modifica` |
| [`lista_encadeada.h`](lista_encadeada.h) | LSE + `le_inverte` (clássico de prova, O(1) de memória extra) |
| [`lista_dupla.h`](lista_dupla.h) | LDE com início/fim, acesso pelo lado mais próximo, e `ld_sana` (mesma ideia do SPOJ **SANIDADE**) |
| [`lista_circular.h`](lista_circular.h) | lista circular + **problema de Josephus** |
| [`teste_listas.c`](teste_listas.c) | testes |

📎 Versões do professor: [`material-do-professor/c/lista-sequencial`](../../material-do-professor/c/lista-sequencial), [`c/lista-encadeada`](../../material-do-professor/c/lista-encadeada) e [`java/listas`](../../material-do-professor/java/listas) (inclui LDE e versões genéricas).

## ⚠️ Armadilhas comuns

- Esquecer de tratar a inserção/remoção na **posição 1** (muda a `cabeca`).
- Na LDE, atualizar só um dos ponteiros (`prox` ou `ant`). O bug corrigido no ADAQUEUE era exatamente esse.
- Não liberar os nós (`free`) → vazamento de memória. Rode `make sanitize` para detectar.
