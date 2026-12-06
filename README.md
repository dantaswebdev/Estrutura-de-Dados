<div align="center">

# 🗂️ Estrutura de Dados

**Atividades, implementações e material de estudo da disciplina de Estrutura de Dados**<br>
Centro de Informática · Universidade Federal da Paraíba

Prof. **Tiago Maritan Ugulino de Araújo** ([Lattes](http://lattes.cnpq.br/6347743344931103) · [site da disciplina](https://sites.google.com/a/lavid.ufpb.br/maritan/disciplinas/estrutura-de-dados))

[![CI](https://github.com/dantaswebdev/Estrutura-de-Dados/actions/workflows/ci.yml/badge.svg)](https://github.com/dantaswebdev/Estrutura-de-Dados/actions/workflows/ci.yml)
![C](https://img.shields.io/badge/C11-00599C?logo=c&logoColor=white)
![Java](https://img.shields.io/badge/Java-ED8B00?logo=openjdk&logoColor=white)
![UFPB](https://img.shields.io/badge/UFPB-Centro_de_Inform%C3%A1tica-1f4e79)
![SPOJ](https://img.shields.io/badge/SPOJ-3_accepted-brightgreen)

[Conteúdo](#-conteúdo) · [Visualizador](#-visualizador-online) · [Como usar](#-como-usar) · [Estrutura](#-organização-do-repositório) · [Exercícios](#-exercícios) · [Referências](#-referências)

</div>

---

## 📚 Conteúdo

As seis unidades do [programa oficial](docs/programa-da-disciplina.md), cada uma com teoria resumida, implementação em C com testes e um link para o código equivalente do professor.

```mermaid
flowchart LR
    U1["I · Análise de<br/>Algoritmos"] --> U2["II · Listas"]
    U2 --> U3["III · Pilhas<br/>e Filas"]
    U3 --> U4["IV · Árvores"]
    U4 --> U5["V · Grafos"]
    U2 --> U6["VI · Tabelas<br/>Hash"]
```

| | Unidade | O que tem | Código do professor |
|:-:|---|---|:-:|
| ⏱️ | [**I · Introdução e Análise de Algoritmos**](estruturas/01-analise-de-algoritmos) | TAD, Big-O, busca linear × binária, insertion × merge sort | — |
| 🔗 | [**II · Listas**](estruturas/02-listas) | sequencial, simplesmente encadeada, dupla, circular, Josephus | [C](material-do-professor/c) · [Java](material-do-professor/java/listas) |
| 📚 | [**III · Pilhas e Filas**](estruturas/03-pilhas-e-filas) | pilha e fila sequenciais e encadeadas, fila circular, deque, parênteses, notação pós-fixa | [C](material-do-professor/c) · [Java](material-do-professor/java) |
| 🌳 | [**IV · Árvores**](estruturas/04-arvores) | ABB, 4 caminhamentos, AVL com rotações, heap e heapsort | [C](material-do-professor/c/arvore-binaria-de-pesquisa) · [Java](material-do-professor/java/arvbin) |
| 🕸️ | [**V · Grafos**](estruturas/05-grafos) | lista de adjacência, BFS, DFS, componentes, ordenação topológica, Dijkstra | — |
| #️⃣ | [**VI · Tabelas Hash**](estruturas/06-tabelas-hash) | encadeamento separado, endereçamento aberto, lápides, rehash | — |

> 💡 Revisando para a prova? Veja o [**guia rápido de complexidade**](docs/guia-de-complexidade.md), com todas as estruturas numa página.

## 🎬 Visualizador online

**[estruturas.matheusdantas.com](https://estruturas.matheusdantas.com/)**: cada unidade com teoria resumida, animações passo a passo que você controla (▶, ◀, setas do teclado), o código C com a linha em execução destacada e um gráfico de Big-O.

| Unidade | Animações |
|---|---|
| I · Análise | busca linear, busca binária, insertion sort |
| II · Listas | sequencial, simplesmente encadeada (com inversão), duplamente encadeada |
| III · Pilhas e Filas | pilha, fila circular, parênteses balanceados, notação pós-fixa |
| IV · Árvores | ABB (inserção, busca, remoção, 4 caminhamentos), AVL com rotações, heap |
| V · Grafos | BFS, DFS, Dijkstra |
| VI · Tabelas Hash | encadeamento separado, endereçamento aberto com lápides, rehash |

É HTML + JavaScript puro, sem dependências: dá para abrir `site/index.html` direto no navegador. Há também [questionários](https://estruturas.matheusdantas.com/questionarios/) por unidade e um simulado geral, com correção, pontuação e explicação de cada resposta. As questões ficam em `site/js/questoes.js`. Cada unidade tem uma página própria (`site/listas/`, `site/grafos/`...) para ser indexada pelo Google. Essas páginas, o `404.html` e o `sitemap.xml` são gerados por `node site/tools/gerar.mjs`: rode de novo sempre que mudar o conteúdo de `site/js/`, senão o CI acusa. O deploy é automático pelo workflow [`pages.yml`](.github/workflows/pages.yml) a cada push na `master` que mexa em `site/`.

## 🚀 Como usar

Requisitos: `gcc` e `make`. O `javac` só é necessário para compilar o material Java do professor.

```bash
git clone https://github.com/dantaswebdev/Estrutura-de-Dados.git
cd Estrutura-de-Dados

make              # compila e roda os testes de todas as unidades
make sanitize     # os mesmos testes com AddressSanitizer + UBSan (pega vazamento de memória)
make spoj         # compila as soluções do SPOJ e confere com as saídas esperadas
make professor    # compila os códigos C e Java do professor
```

Saída esperada:

```
Rodando testes das estruturas...
  busca: linear=1048576 comparações, binária=21 comparações (n=1048576)
  [ok] 01-analise-de-algoritmos
  [ok] 02-listas
  [ok] 03-pilhas-e-filas
  [ok] 04-arvores
  [ok] 05-grafos
  [ok] 06-tabelas-hash
Todos os testes passaram.
```

Para usar uma estrutura no seu próprio código, inclua o `.h` e compile junto com o `.c`:

```c
#include "pilha.h"

int main(void) {
    PilhaEnc p;
    pe_cria(&p);
    pe_empilha(&p, 42);
    /* ... */
    pe_destroi(&p);
}
```

## 🧭 Organização do repositório

```
.
├── estruturas/                 # implementações por unidade (.h + .c + teste_*.c + README)
│   ├── 01-analise-de-algoritmos/
│   ├── 02-listas/
│   ├── 03-pilhas-e-filas/
│   ├── 04-arvores/
│   ├── 05-grafos/
│   └── 06-tabelas-hash/
├── exercicios/
│   └── spoj/                   # sanidade · onp · adaqueue (+ capturas de "Accepted")
├── material-do-professor/
│   ├── c/                      # listas, pilhas, filas, árvore binária, ABP
│   └── java/                   # listas (inclui genéricas e LDE), pilhas, filas, árvores
├── site/                       # visualizador online (GitHub Pages)
├── docs/
│   ├── programa-da-disciplina.md   # ementa, unidades, avaliação, slides, bibliografia
│   └── guia-de-complexidade.md     # tabela-resumo de Big-O
├── Makefile
└── .github/workflows/
    ├── ci.yml                  # roda tudo a cada push
    └── pages.yml               # publica site/ no GitHub Pages
```

**Convenções do código**

- Cada TAD tem a interface no `.h`, com a complexidade das operações comentada, e a implementação no `.c`.
- Nomes em português, como nos slides da disciplina. Posições de lista começam em **1**.
- Funções que podem falhar retornam `bool`, e o valor sai por ponteiro (`bool ps_desempilha(PilhaSeq *p, int *valor)`).
- Sem vazamentos: toda estrutura dinâmica tem `*_destroi`, e o CI roda com AddressSanitizer.

## 🏆 Exercícios

| Problema | Estrutura | Solução |
|---|---|:-:|
| [SANIDADE](https://br.spoj.com/problems/SANIDADE/) | Lista duplamente encadeada | [📄](exercicios/spoj/sanidade/sanidade.c) |
| [ONP](https://www.spoj.com/problems/ONP/) | Pilha | [📄](exercicios/spoj/onp/onp.c) |
| [ADAQUEUE](https://www.spoj.com/problems/ADAQUEUE/) | Deque | [📄](exercicios/spoj/adaqueue/adaqueue.c) |

Veja em [`exercicios/`](exercicios) as correções aplicadas em 2026 e uma lista de problemas do beecrowd (antigo URI) para cada unidade.

## 📖 Referências

<details>
<summary><b>Bibliografia básica</b></summary>

- TENENBAUM, A. M. et al. *Estruturas de Dados Usando C*. Makron Books, 1995.
- CORMEN, T. et al. *Algoritmos: Teoria e Prática*. 3. ed. Campus, 2012.
- CELES, W.; CERQUEIRA, R.; RANGEL, J. L. *Introdução a Estruturas de Dados com Técnicas de Programação em C*. 2. ed. Elsevier, 2016.

</details>

<details>
<summary><b>Bibliografia complementar</b></summary>

- EGYPTO, C. *Estrutura de Dados*. CEFET-PB, 2004.
- GOODRICH, M. T.; TAMASSIA, R. *Estruturas de Dados e Algoritmos em Java*. 4. ed. Bookman, 2007.
- SZWARCFITER, J. L.; MARKENZON, L. *Estruturas de Dados e Seus Algoritmos*. 2. ed. LTC, 1994.
- VILLAS, M. V. et al. *Estruturas de Dados: Conceitos e Técnicas de Implementação*. Campus, 1993.
- TREMBLAY, J.; SORENSON, P. G. *An Introduction to Data Structures with Applications*. McGraw-Hill, 1987.

</details>

<details>
<summary><b>Leituras extras e material gratuito</b></summary>

Não estão no programa, mas ajudam. A [página de referências do visualizador](https://estruturas.matheusdantas.com/referencias/) indica o capítulo certo de cada livro por unidade.

- ZIVIANI, N. *Projeto de Algoritmos: com implementações em Pascal e C*. 3. ed. Cengage Learning, 2010.
- FEOFILOFF, P. *Algoritmos em Linguagem C*. Elsevier, 2009.
- SEDGEWICK, R.; WAYNE, K. *Algorithms*. 4. ed. Addison-Wesley, 2011.
- FEOFILOFF, P. *Projeto de Algoritmos* (notas de aula, IME-USP): https://www.ime.usp.br/~pf/algoritmos/
- VisuAlgo: https://visualgo.net/pt
- Data Structure Visualizations (USFCA): https://www.cs.usfca.edu/~galles/visualization/Algorithms.html

</details>

---

<div align="center">

Feito por **Matheus Henrique Raposo Dantas** · CI/UFPB

</div>
