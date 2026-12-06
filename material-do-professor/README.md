# 📦 Material do professor

Códigos de implementação disponibilizados pelo **Prof. Tiago Maritan** na [página da disciplina](https://sites.google.com/a/lavid.ufpb.br/maritan/disciplinas/estrutura-de-dados) (seção *Códigos*). Estão aqui para estudo e para comparar com as implementações em [`estruturas/`](../estruturas). Os direitos são do autor.

## O que mudou em relação aos .zip originais

- Removidos binários, objetos (`.o`), arquivos do Code::Blocks (`.cbp`, `.depend`, `.layout`) e lixo do macOS (`__MACOSX/`).
- Arquivos convertidos de Latin-1 para **UTF-8**, para os acentos aparecerem certos no GitHub.
- `Implementacao_ListaSeq` e `Implementacao_LSE` são as versões avulsas, mais recentes. O pacote `Implementacao_EDs` trazia versões antigas delas, que foram descartadas.
- **Correção**: `c/pilha-encadeada/pilha_enc.c` não compilava porque usava o campo `dado`, mas a `struct` do `.h` declara `conteudo`. Ajustado para `conteudo`.
- `c/pilha-sequencial` tinha um `pilha_enc.c` vazio e um `pilha_enc.h` sem uso, ambos removidos.

## Mapa

| Tema | C | Java | Implementação do repo |
|---|---|---|---|
| Lista sequencial | [`c/lista-sequencial`](c/lista-sequencial) | [`ListaSeq`, `ListaSeqGen`](java/listas) | [`02-listas`](../estruturas/02-listas) |
| Lista simplesmente encadeada | [`c/lista-encadeada`](c/lista-encadeada) | [`LSE`, `LSE2`, `LSEGen`](java/listas) | [`02-listas`](../estruturas/02-listas) |
| Lista duplamente encadeada | — | [`LDE`](java/listas) | [`02-listas`](../estruturas/02-listas) |
| Pilha sequencial | [`c/pilha-sequencial`](c/pilha-sequencial) | [`PilhaSeq`](java/pilhas) | [`03-pilhas-e-filas`](../estruturas/03-pilhas-e-filas) |
| Pilha encadeada | [`c/pilha-encadeada`](c/pilha-encadeada) | [`PilhaEnc`](java/pilhas) | [`03-pilhas-e-filas`](../estruturas/03-pilhas-e-filas) |
| Fila sequencial | [`c/fila-sequencial`](c/fila-sequencial) | [`FilaSeq`](java/filas) | [`03-pilhas-e-filas`](../estruturas/03-pilhas-e-filas) |
| Fila encadeada | [`c/fila-encadeada`](c/fila-encadeada) | [`FilaEnc`](java/filas) | [`03-pilhas-e-filas`](../estruturas/03-pilhas-e-filas) |
| Árvore binária | [`c/arvore-binaria`](c/arvore-binaria) | [`ArvBin`](java/arvbin) | [`04-arvores`](../estruturas/04-arvores) |
| Árvore binária de pesquisa | [`c/arvore-binaria-de-pesquisa`](c/arvore-binaria-de-pesquisa) | [`ABP`](java/arvbin) | [`04-arvores`](../estruturas/04-arvores) |

O professor não publicou código de grafos nem de tabelas hash. Essas unidades existem só em [`estruturas/`](../estruturas).

## Como compilar

```bash
make professor                  # compila tudo (C com gcc, Java com javac)

# ou manualmente:
cd c/lista-encadeada && gcc *.c -o lista && ./lista
cd java && javac -d /tmp/out listas/*.java && java -cp /tmp/out listas.TesteLSE
```
