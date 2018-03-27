/*
*	Centro de Informática - UFPB
*	Disciplina: Estrutura de Dados
*   Professor: Tiago Maritan
*	Problema: Sanidade SPOJ (http://br.spoj.com/problems/SANIDADE/)
*   _______________________________________________________________
*
*   Aluno: Matheus Henrique Raposo Dantas
*	Matrícula: 11414179
*	Data: 27/03/2018
*/


#include <stdio.h>
#include <stdlib.h>
#define TAM 3

typedef struct dump{

    // 3 números inteiros do Dump da Lista Duplamente Encadeada..
    unsigned long long int proximo;
    unsigned long long int anterior;
    unsigned long long int inicio;

}tDump;

int main (){

    int contador = 0;
    tDump *listaDE = (tDump *) malloc(sizeof(tDump)); // Alocando a memória..
    tDump ptr1, ptr2;
    int flag;

    unsigned long long int proximo, anterior, inicio;

    // Processamento da leitura dos nós até seja diferente de TAM.

    while(scanf("%llx %llx %llx", &inicio, &anterior, &proximo) == TAM){

        contador++;

        // Realocando a memória..
        listaDE = (tDump*) realloc(listaDE, contador* sizeof(tDump));

        listaDE[contador-1].inicio = inicio;
		listaDE[contador-1].anterior = anterior;
		listaDE[contador-1].proximo = proximo;


		//Setando os ponteiros PTR1 e PTR2 de acordo com o valor do contador..

		if(contador == 1)
			ptr1 = listaDE[contador-1];
		else if(contador == 2)
			ptr2 = listaDE[contador-1];
    }

    // Valores lidos e agora, iremos comparar e ter a definição se a lista é sana ou insana..

    for(tDump aux = ptr1; aux.inicio != ptr2.inicio;) {

        flag = 0;

		for(int i = 0; i < contador; i++) {

			//Verifica se o anterior do próximo é igual ao listaDE.
			if(aux.proximo == listaDE[i].inicio && listaDE[i].anterior == aux.inicio) {
				aux = listaDE[i];
				flag = 1; //A condição pode ser, mas a lista ainda não pode ser considerada insana.
				break;
			}
        }

        //Se a flag continuar com o valor 0, a lista é de fato insana.
        if (!flag){
		break;
        }
    }

    if(flag){
		printf("sana\n");
	}else{
		printf("insana\n");
	}
	return 0;

}

