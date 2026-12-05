#include <ctype.h>
#include <stdlib.h>
#include <string.h>
#include "pilha.h"

/* ---------- Pilha sequencial ---------- */
void ps_cria(PilhaSeq *p) { p->topo = -1; }
bool ps_vazia(const PilhaSeq *p) { return p->topo == -1; }
bool ps_cheia(const PilhaSeq *p) { return p->topo == PILHA_MAX - 1; }

bool ps_empilha(PilhaSeq *p, int valor) {
    if (ps_cheia(p)) return false;
    p->dados[++p->topo] = valor;
    return true;
}

bool ps_desempilha(PilhaSeq *p, int *valor) {
    if (ps_vazia(p)) return false;
    int v = p->dados[p->topo--];
    if (valor) *valor = v;
    return true;
}

bool ps_topo(const PilhaSeq *p, int *valor) {
    if (ps_vazia(p)) return false;
    *valor = p->dados[p->topo];
    return true;
}

/* ---------- Pilha encadeada ---------- */
void pe_cria(PilhaEnc *p) { p->topo = NULL; p->tamanho = 0; }
bool pe_vazia(const PilhaEnc *p) { return p->topo == NULL; }

void pe_destroi(PilhaEnc *p) {
    while (!pe_vazia(p)) pe_desempilha(p, NULL);
}

bool pe_empilha(PilhaEnc *p, int valor) {
    NoPilha *n = malloc(sizeof *n);
    if (!n) return false;
    n->valor = valor;
    n->abaixo = p->topo;
    p->topo = n;
    p->tamanho++;
    return true;
}

bool pe_desempilha(PilhaEnc *p, int *valor) {
    if (pe_vazia(p)) return false;
    NoPilha *n = p->topo;
    if (valor) *valor = n->valor;
    p->topo = n->abaixo;
    free(n);
    p->tamanho--;
    return true;
}

bool pe_topo(const PilhaEnc *p, int *valor) {
    if (pe_vazia(p)) return false;
    *valor = p->topo->valor;
    return true;
}

/* ---------- Aplicações ---------- */
bool expressao_balanceada(const char *s) {
    PilhaEnc p; int topo;
    bool ok = true;
    pe_cria(&p);
    for (; *s && ok; s++) {
        if (*s == '(' || *s == '[' || *s == '{') {
            pe_empilha(&p, *s);
        } else if (*s == ')' || *s == ']' || *s == '}') {
            char esperado = (*s == ')') ? '(' : (*s == ']') ? '[' : '{';
            ok = pe_desempilha(&p, &topo) && topo == esperado;
        }
    }
    ok = ok && pe_vazia(&p);
    pe_destroi(&p);
    return ok;
}

int avalia_posfixa(const char *s, bool *ok) {
    PilhaEnc p; int a, b;
    pe_cria(&p);
    *ok = true;
    for (; *s && *ok; s++) {
        if (isspace((unsigned char)*s)) continue;
        if (isdigit((unsigned char)*s)) { pe_empilha(&p, *s - '0'); continue; }
        if (!pe_desempilha(&p, &b) || !pe_desempilha(&p, &a)) { *ok = false; break; }
        switch (*s) {
            case '+': pe_empilha(&p, a + b); break;
            case '-': pe_empilha(&p, a - b); break;
            case '*': pe_empilha(&p, a * b); break;
            case '/': if (b == 0) *ok = false; else pe_empilha(&p, a / b); break;
            default:  *ok = false;
        }
    }
    int r = 0;
    if (*ok) *ok = pe_desempilha(&p, &r) && pe_vazia(&p);
    pe_destroi(&p);
    return r;
}

static int prec(char op) {
    switch (op) {
        case '^': return 3;
        case '*': case '/': return 2;
        case '+': case '-': return 1;
        default: return 0;
    }
}

void infixa_para_posfixa(const char *in, char *out) {
    PilhaEnc p; int t;
    pe_cria(&p);
    for (; *in; in++) {
        char c = *in;
        if (isalnum((unsigned char)c)) {
            *out++ = c;
        } else if (c == '(') {
            pe_empilha(&p, c);
        } else if (c == ')') {
            while (pe_desempilha(&p, &t) && t != '(') *out++ = (char)t;
        } else if (prec(c)) {
            /* desempilha operadores de maior precedência
               (ou igual, se c for associativo à esquerda) */
            while (pe_topo(&p, &t) && t != '(' &&
                   (prec((char)t) > prec(c) || (prec((char)t) == prec(c) && c != '^'))) {
                pe_desempilha(&p, NULL);
                *out++ = (char)t;
            }
            pe_empilha(&p, c);
        }
    }
    while (pe_desempilha(&p, &t)) *out++ = (char)t;
    *out = '\0';
}
