#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include "busca.h"

int main(void) {
    enum { N = 1 << 20 };                    /* ~1 milhão de elementos */
    int *v = malloc(N * sizeof *v);
    for (int i = 0; i < N; i++) v[i] = 2 * i;   /* já ordenado */

    long cl = 0, cb = 0;
    assert(busca_linear(v, N, 2 * (N - 1), &cl) == N - 1);
    assert(busca_binaria(v, N, 2 * (N - 1), &cb) == N - 1);
    assert(busca_binaria(v, N, 7, NULL) == -1);
    assert(cl == N);       /* pior caso linear: n comparações   */
    assert(cb <= 21);      /* pior caso binário: ~log2(n) + 1   */
    printf("  busca: linear=%ld comparações, binária=%ld comparações (n=%d)\n", cl, cb, N);

    int a[] = {5, 2, 9, 1, 5, 6, -3, 0};
    int b[] = {5, 2, 9, 1, 5, 6, -3, 0};
    int n = (int)(sizeof a / sizeof *a);
    insertion_sort(a, n);
    merge_sort(b, n);
    for (int i = 1; i < n; i++) { assert(a[i - 1] <= a[i]); assert(b[i - 1] <= b[i]); }
    for (int i = 0; i < n; i++) assert(a[i] == b[i]);

    free(v);
    puts("  [ok] 01-analise-de-algoritmos");
    return 0;
}
