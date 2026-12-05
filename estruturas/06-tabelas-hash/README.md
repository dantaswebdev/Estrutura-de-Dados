# Unidade VI · Tabelas Hash

> Funções hash · Tratamento de colisões · Reespalhamento · Endereçamento aberto

## 🧠 Ideia

Transformar a chave num índice do vetor com uma **função hash** `h(k)`, para buscar em **O(1) em média**.

- **Método da divisão**: `h(k) = k mod m`, com **m primo** para espalhar melhor.
- **Colisão**: duas chaves com o mesmo `h(k)`. É inevitável (princípio da casa dos pombos), então precisa de tratamento.
- **Fator de carga** `α = n / m`: quanto maior, mais colisões.

## 🧩 Tratamento de colisões

**Encadeamento separado**: cada posição guarda uma lista.

```
m = 7     0: ∅
          1: ∅
          3: [17] → [10] → [3]     (3, 10 e 17 ≡ 3 mod 7)
          ...
```

**Endereçamento aberto (sondagem linear)**: se a posição está ocupada, tenta a próxima: `h(k), h(k)+1, h(k)+2, …`

```
insere 1, 12, 23 (m = 11, todos caem em 1):
  [ ][1][12][23][ ][ ]...
```

⚠️ Na remoção com endereçamento aberto a posição **não pode voltar a ficar livre**, senão a busca por `23` pararia no buraco deixado por `12`. Por isso usamos a marca `REMOVIDO` (lápide).

## ♻️ Reespalhamento (rehash)

Quando α passa do limite, alocamos uma tabela maior (próximo primo ≥ 2m) e reinserimos tudo. Custa O(n), mas acontece raramente: **O(1) amortizado** por inserção.

| Implementação | Limite de α | Observação |
|---|:-:|---|
| `HashEnc` | 1,0 | reaproveita os nós na hora do rehash |
| `HashAberta` | 0,5 (contando lápides) | o rehash também limpa as lápides |

## 📂 Arquivos

[`hash.h`](hash.h) · [`hash.c`](hash.c) · [`teste_hash.c`](teste_hash.c)
