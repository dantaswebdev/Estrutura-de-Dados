# Unidade I · Introdução e Análise de Algoritmos

> Conceitos básicos · Abstração e representação · Notação Big-O · Análise de complexidade

## 🧠 Ideias centrais

- **Tipo Abstrato de Dados (TAD)** = *o que* a estrutura faz (operações) separado de *como* ela faz (representação). Ex.: o TAD "Lista" pode ser implementado com vetor ou com nós encadeados; quem usa só enxerga `insere`, `remove`, `elemento`.
- **Independência de representação**: trocar a implementação não muda o código de quem usa o TAD. É por isso que cada pasta deste repo tem um `.h` (interface) e um `.c` (implementação).
- **Análise assintótica**: contamos operações em função do tamanho da entrada *n* e descartamos constantes e termos de menor ordem. `3n² + 5n + 2` → **O(n²)**.

## 📈 Na prática

O teste desta unidade busca o último elemento de um vetor com 1.048.576 posições:

```
busca linear  → 1.048.576 comparações   O(n)
busca binária →        21 comparações   O(log n)
```

## 📂 Arquivos

| Arquivo | Conteúdo |
|---|---|
| [`busca.h`](busca.h) / [`busca.c`](busca.c) | busca linear, busca binária, insertion sort O(n²), merge sort O(n log n) |
| [`teste_busca.c`](teste_busca.c) | testes que contam comparações |

## ✍️ Para treinar

- Por que `meio = ini + (fim - ini) / 2` em vez de `(ini + fim) / 2`?
- Qual o melhor caso do insertion sort? E por que o merge sort não tem esse benefício?
- Mostre que `n log n` é O(n²) mas não é Θ(n²).
