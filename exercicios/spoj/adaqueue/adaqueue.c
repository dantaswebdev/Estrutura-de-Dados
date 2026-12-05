/*
*   Centro de Informática - UFPB
*   Disciplina: Estrutura de Dados
*   Professor: Tiago Maritan
*   Exercicio: ADAQUEUE -> SPOJ (http://www.spoj.com/problems/ADAQUEUE)
*   _______________________________________________________________
*
*   Aluno: Matheus Henrique Raposo Dantas
*   Matrícula: 11414179
*   Data: 10/04/2018
*/

#include <stdio.h>
#include <stdlib.h>

typedef struct position{
    int value;
    struct position *before;
    struct position *after;
}tPosition;

typedef struct row{
    struct position *start;
    int qnt;
}tRow;

    tPosition *last; // Fim da Fila...
    int isReverse = 0;

void createRow(tRow *r){
    r->start = NULL;
    r->qnt = 0;
}

void toFront(tRow *row, int value){
    tPosition *nInicio = malloc(sizeof(tPosition));
    nInicio->value = value;
    nInicio->before = NULL;
    nInicio->after = row->start;
    if(row->qnt == 0){
        row->start = nInicio;
        last = nInicio;
    }else{
        row->start->before = nInicio;
        row->start = nInicio;
    }
    row->qnt++;
}

void printBack(tRow *r){

    if(r->start == NULL){
        printf("No job for Ada?\n");
        return;
    }else if(r->qnt == 1){
        printf("%d\n", last->value);
        tPosition *erase = last;
        last = NULL;
        r->start = NULL;
        free(erase);
        r->qnt = 0;
    }else{
        printf("%d\n", last->value);
        tPosition *erase = last;
        last = last->before;
        last->after = NULL;
        free(erase);
        r->qnt--;
    }
}

void printFront(tRow *r){
    if(r->qnt == 0){
        printf("No job for Ada?\n");
        return;
    }else if(r->qnt == 1){
        printf("%d\n", r->start->value);
        tPosition *erase = r->start;
        r->start = NULL;
        last = NULL;
        free(erase);
        r->qnt = 0;
    }else{
        printf("%d\n", r->start->value);
        tPosition *erase = r->start;
        r->start = r->start->after;
        r->start->before = NULL;
        free(erase);
        r->qnt--;
    }
}

void reverseFila(){
    isReverse = !isReverse;
}

void pushBack(tRow *r, int value){
    tPosition *newLast = malloc(sizeof(tPosition));
    newLast->value = value;
    newLast->before = last;
    newLast->after = NULL;
    if(r->qnt == 0){
        r->start = newLast;
        last = newLast;
    }else{
        /* Correção (2026): antes o antigo último não era ligado ao novo nó
           quando a fila tinha 2+ elementos, causando segmentation fault. */
        last->after = newLast;
        last = newLast;
    }
    r->qnt++;
}

int main()
{
    char str[10];
    int qnt, value;
    struct row myRow;

    createRow(&myRow);

    scanf("%d", &qnt);
    while(qnt--){
        scanf("%s", str);
        switch(str[0]){
            case 'b':
                isReverse == 0 ? printBack(&myRow) : printFront(&myRow);
                break;

            case 'f':
                isReverse == 0 ? printFront(&myRow) : printBack(&myRow);
                break;

            case 'r':
                reverseFila();
                break;

            case 'p':
                scanf("%d", &value);
                isReverse == 0 ? pushBack(&myRow, value) : toFront(&myRow, value);
                            break;

            case 't':
                scanf("%d", &value);
                isReverse == 0 ? toFront(&myRow, value) : pushBack(&myRow, value) ;
                            break;

        }
    }
    return 0;
}
