/* Unidade I · Introdução e Análise de Algoritmos */
'use strict';
(() => {
  const BW = 44, BH = 40, X0 = 20, Y0 = 80;
  function arrayView(a, hl, extra = '') {
    let s = S.text('t', X0, 30, 'vetor v[0..' + (a.length - 1) + ']', 'title');
    a.forEach((v, i) => {
      let cls = '';
      if (hl.out && (i < hl.out[0] || i > hl.out[1])) cls = 'faded';
      if (hl.sorted !== undefined && i <= hl.sorted) cls = 'done';
      if (hl.cmp === i) cls = 'hl';
      if (hl.found === i) cls = 'ok';
      if (hl.key === i) cls = 'visit';
      s += S.box('b' + hl.id(i, v), X0 + i * (BW + 6), Y0, BW, BH, v, cls, i);
    });
    const ptr = (name, i, dy, cls = 'ptr') => i === undefined || i < 0 || i >= a.length ? '' :
      S.tag('p-' + name, X0 + i * (BW + 6) + BW / 2, Y0 + dy, name, cls);
    if (hl.ptr) for (const [n, i, dy, c] of hl.ptr) s += ptr(n, i, dy, c);
    return { svg: s + extra, w: X0 * 2 + a.length * (BW + 6), h: 200 };
  }
  const sortedArr = n => { const a = new Set(); while (a.size < n) a.add(rnd(1, 99)); return [...a].sort((x, y) => x - y); };
  const side = f => `<span class="kv">comparações: <b>${f.state.comps}</b></span>` +
    (f.state.n ? `<span class="kv">n = <b>${f.state.n}</b></span>` : '');

  const linear = {
    name: 'Busca linear',
    intro: 'Olha posição por posição, da esquerda para a direita. No pior caso (elemento no fim ou ausente) faz n comparações.',
    file: 'estruturas/01-analise-de-algoritmos/busca.c',
    code: {
      busca_linear: [
        'int busca_linear(const int *v, int n, int x) {',
        '    for (int i = 0; i < n; i++)',
        '        if (v[i] == x)',
        '            return i;      /* achou */',
        '    return -1;             /* não está */',
        '}'],
    },
    curves: ['n'],
    complexity: [['busca', 'O(1)', 'O(n)', 'O(n)']],
    note: 'Funciona em qualquer vetor, ordenado ou não.',
    init: () => ({ a: [42, 7, 19, 88, 3, 56, 71, 25, 64, 12], comps: 0, n: 10 }),
    ops: [
      { label: 'Buscar', arg: 'num', def: 64, primary: true, code: 'busca_linear', run(s, x, r) {
        s.comps = 0;
        for (let i = 0; i < s.a.length; i++) {
          s.comps++;
          r.step(2, `Compara v[${i}] = ${s.a[i]} com ${x}.`, { cmp: i, ptr: [['i', i, -18]] });
          if (s.a[i] === x) { r.step(3, `Achou ${x} na posição ${i} depois de ${s.comps} comparações.`, { found: i, result: 'ok', ptr: [['i', i, -18]] }); return; }
        }
        r.step(4, `${x} não está no vetor: foram ${s.comps} comparações, uma por elemento.`, { result: 'bad' });
      } },
      { label: 'Embaralhar', code: 'busca_linear', run(s, _, r) {
        s.a = s.a.map(() => rnd(1, 99)); s.comps = 0; r.step(-1, 'Novo vetor aleatório.');
      } },
    ],
    render: f => arrayView(f.state.a, { ...f.hl, id: i => i }),
    side,
  };

  const binaria = {
    name: 'Busca binária',
    intro: 'Só funciona em vetor ordenado. Compara com o meio e descarta metade a cada passo: 1.048.576 elementos em no máximo 21 comparações.',
    file: 'estruturas/01-analise-de-algoritmos/busca.c',
    code: {
      busca_binaria: [
        'int busca_binaria(const int *v, int n, int x) {',
        '    int ini = 0, fim = n - 1;',
        '    while (ini <= fim) {',
        '        int meio = ini + (fim - ini) / 2;',
        '        if (v[meio] == x) return meio;',
        '        if (v[meio] < x) ini = meio + 1;',
        '        else             fim = meio - 1;',
        '    }',
        '    return -1;',
        '}'],
    },
    curves: ['log n', 'n'],
    complexity: [['busca', 'O(1)', 'O(log n)', 'O(log n)']],
    note: 'meio = ini + (fim − ini)/2 evita estouro de int quando ini + fim passa de 2³¹ − 1.',
    init: () => ({ a: sortedArr(16), comps: 0, n: 16 }),
    ops: [
      { label: 'Buscar', arg: 'num', auto: s => s.a[rnd(0, s.a.length - 1)], primary: true, code: 'busca_binaria', run(s, x, r) {
        s.comps = 0;
        let ini = 0, fim = s.a.length - 1;
        const P = (m) => [['ini', ini, -30], ['fim', fim, -14, 'ptr2'], ...(m !== undefined ? [['meio', m, 72]] : [])];
        r.step(1, `Começa com o vetor inteiro: ini = ${ini}, fim = ${fim}.`, { out: [ini, fim], ptr: P() });
        while (ini <= fim) {
          const m = ini + ((fim - ini) >> 1);
          s.comps++;
          r.step(3, `meio = ${ini} + (${fim} − ${ini})/2 = ${m}. v[${m}] = ${s.a[m]}.`, { out: [ini, fim], cmp: m, ptr: P(m) });
          if (s.a[m] === x) { r.step(4, `Achou ${x} na posição ${m} com ${s.comps} comparações (a linear faria ${m + 1}).`, { out: [ini, fim], found: m, result: 'ok', ptr: P(m) }); return; }
          if (s.a[m] < x) { ini = m + 1; r.step(5, `${s.a[m]} < ${x}: descarta a metade esquerda, ini = ${ini}.`, { out: [ini, fim], ptr: P() }); }
          else { fim = m - 1; r.step(6, `${s.a[m]} > ${x}: descarta a metade direita, fim = ${fim}.`, { out: [ini, fim], ptr: P() }); }
        }
        r.step(8, `ini passou de fim: ${x} não está no vetor. ${s.comps} comparações, contra ${s.a.length} da busca linear.`, { out: [1, 0], result: 'bad' });
      } },
      { label: 'Novo vetor', code: 'busca_binaria', run(s, _, r) { s.a = sortedArr(16); s.comps = 0; r.step(-1, 'Novo vetor ordenado.'); } },
    ],
    render: f => arrayView(f.state.a, { ...f.hl, id: i => i }),
    side,
  };

  const insertion = {
    name: 'Insertion sort',
    intro: 'Como ordenar cartas na mão: pega o próximo elemento (a "chave") e desloca os maiores para a direita até achar o lugar dele.',
    file: 'estruturas/01-analise-de-algoritmos/busca.c',
    code: {
      insertion_sort: [
        'void insertion_sort(int *v, int n) {',
        '    for (int i = 1; i < n; i++) {',
        '        int chave = v[i], j = i - 1;',
        '        while (j >= 0 && v[j] > chave) {',
        '            v[j + 1] = v[j];   /* desloca */',
        '            j--;',
        '        }',
        '        v[j + 1] = chave;',
        '    }',
        '}'],
    },
    curves: ['n', 'n²', 'n log n'],
    complexity: [['ordenar', 'O(n)', 'O(n²)', 'O(n²)']],
    note: 'Melhor caso O(n) com o vetor já ordenado: o while nunca roda. O merge sort é sempre O(n log n), mas usa O(n) de memória extra.',
    init: () => ({ a: [31, 8, 52, 17, 4, 66, 23, 40].map((v, i) => ({ v, id: i })), comps: 0, n: 8 }),
    ops: [
      { label: 'Ordenar', primary: true, code: 'insertion_sort', run(s, _, r) {
        s.comps = 0;
        const a = s.a;
        for (let i = 1; i < a.length; i++) {
          const chave = a[i]; let j = i - 1;
          r.step(2, `Chave = ${chave.v}. Tudo à esquerda de ${i} já está ordenado.`, { sorted: i - 1, key: i });
          while (j >= 0) {
            s.comps++;
            r.step(3, `Compara v[${j}] = ${a[j].v} com a chave ${chave.v}.`, { sorted: i - 1, cmp: j, key: j + 1 });
            if (!(a[j].v > chave.v)) break;
            a[j + 1] = a[j]; a[j] = chave;
            r.step(4, `${a[j + 1].v} > ${chave.v}: desloca ${a[j + 1].v} uma posição para a direita.`, { sorted: i, key: j });
            j--;
          }
          r.step(7, `A chave ${chave.v} fica na posição ${j + 1}.`, { sorted: i, found: j + 1 });
        }
        r.step(-1, `Ordenado com ${s.comps} comparações (n = ${a.length}; pior caso seria ${a.length * (a.length - 1) / 2}).`, { sorted: a.length, result: 'ok' });
      } },
      { label: 'Embaralhar', code: 'insertion_sort', run(s, _, r) { s.a = s.a.map((x, i) => ({ v: rnd(1, 99), id: i })); s.comps = 0; r.step(-1, 'Novo vetor aleatório.'); } },
      { label: 'Pior caso', code: 'insertion_sort', run(s, _, r) { s.a = [80, 70, 60, 50, 40, 30, 20, 10].map((v, i) => ({ v, id: i })); s.comps = 0; r.step(-1, 'Vetor em ordem decrescente: cada chave anda até o início.'); } },
    ],
    render: f => arrayView(f.state.a.map(x => x.v), { ...f.hl, id: i => f.state.a[i].id }),
    side,
  };

  const merge = {
    name: 'Merge sort',
    intro: 'Divide o vetor ao meio até sobrarem pedaços de 1 elemento e depois intercala os pedaços já ordenados, usando um vetor auxiliar. Sempre O(n log n), mesmo no pior caso.',
    file: 'estruturas/01-analise-de-algoritmos/busca.c',
    code: {
      merge_sort: [
        'static void merge(int *v, int *aux, int ini, int meio, int fim) {',
        '    int i = ini, j = meio, k = ini;',
        '    while (i < meio && j < fim) aux[k++] = (v[i] <= v[j]) ? v[i++] : v[j++];',
        '    while (i < meio) aux[k++] = v[i++];',
        '    while (j < fim)  aux[k++] = v[j++];',
        '    memcpy(v + ini, aux + ini, (fim - ini) * sizeof *v);',
        '}',
        '',
        'static void merge_rec(int *v, int *aux, int ini, int fim) {',
        '    if (fim - ini < 2) return;',
        '    int meio = ini + (fim - ini) / 2;',
        '    merge_rec(v, aux, ini, meio);',
        '    merge_rec(v, aux, meio, fim);',
        '    merge(v, aux, ini, meio, fim);',
        '}'],
    },
    curves: ['n log n', 'n²'],
    complexity: [['ordenar', 'O(n log n)', 'O(n log n)', 'O(n log n)'], ['memória extra (aux)', 'O(n)', 'O(n)', 'O(n)']],
    note: 'São log₂ n níveis de divisão e cada nível intercala n elementos no total: daí o n log n. O preço é o vetor auxiliar.',
    init: () => ({ a: [38, 27, 43, 3, 9, 82, 10, 51].map(v => ({ v, id: rnd(0, 1e9) })), aux: Array(8).fill(null), comps: 0, n: 8 }),
    ops: [
      { label: 'Ordenar', primary: true, code: 'merge_sort', run(s, _, r) {
        s.comps = 0; s.aux = Array(s.a.length).fill(null);
        const a = s.a, aux = s.aux;
        const rec = (ini, fim) => {
          if (fim - ini < 2) { r.step(9, `v[${ini}] sozinho já está ordenado.`, { out: [ini, fim - 1] }); return; }
          const meio = ini + ((fim - ini) >> 1);
          r.step(10, `Divide [${ini}..${fim - 1}] em [${ini}..${meio - 1}] e [${meio}..${fim - 1}].`, { out: [ini, fim - 1], cut: meio });
          rec(ini, meio); rec(meio, fim);
          let i = ini, j = meio, k = ini;
          const P = () => ({ out: [ini, fim - 1], ptr: [['i', i, -16], ['j', j, -16, 'ptr2']], kp: k });
          r.step(13, `Intercala [${ini}..${meio - 1}] com [${meio}..${fim - 1}], os dois já ordenados.`, P());
          while (i < meio && j < fim) {
            s.comps++;
            const takeI = a[i].v <= a[j].v;
            r.step(2, `Compara ${a[i].v} com ${a[j].v}: desce o ${takeI ? a[i].v : a[j].v} para aux[${k}].`, { ...P(), cmp: [i, j] });
            if (takeI) { aux[k++] = a[i]; a[i++] = null; } else { aux[k++] = a[j]; a[j++] = null; }
          }
          while (i < meio) { aux[k++] = a[i]; a[i++] = null; r.step(3, 'Sobrou na metade esquerda: copia direto.', P()); }
          while (j < fim) { aux[k++] = a[j]; a[j++] = null; r.step(4, 'Sobrou na metade direita: copia direto.', P()); }
          for (let t = ini; t < fim; t++) { a[t] = aux[t]; aux[t] = null; }
          r.step(5, `memcpy: [${ini}..${fim - 1}] volta para v, agora ordenado.`, { out: [ini, fim - 1], sorted: [ini, fim - 1] });
        };
        rec(0, a.length);
        r.step(-1, `Ordenado com ${s.comps} comparações. Para n = ${a.length}, n·log₂ n = ${a.length * Math.log2(a.length)}.`, { sorted: [0, a.length - 1], result: 'ok' });
      } },
      { label: 'Embaralhar', code: 'merge_sort', run(s, _, r) { s.a = s.a.map(() => ({ v: rnd(1, 99), id: rnd(0, 1e9) })); s.aux = Array(s.a.length).fill(null); s.comps = 0; r.step(-1, 'Novo vetor aleatório.'); } },
    ],
    render(f) {
      const s = f.state, hl = f.hl, BW = 46, X0 = 24, n = s.a.length;
      const X = i => X0 + i * (BW + 8);
      let out = S.text('tv', X0, 22, 'v', 'title') + S.text('ta', X0, 142, 'aux', 'title');
      for (let i = 0; i < n; i++) {
        out += S.box('sv' + i, X(i), 40, BW, 40, '', 'empty', i);
        out += S.box('sa' + i, X(i), 160, BW, 40, '', 'empty', i);
      }
      if (hl.cut !== undefined) out += S.line('cut', X(hl.cut) - 4, 30, X(hl.cut) - 4, 92, 'hl');
      const inOut = i => hl.out && (i < hl.out[0] || i > hl.out[1]);
      s.a.forEach((it, i) => {
        if (!it) return;
        let cls = inOut(i) ? 'faded' : '';
        if (hl.sorted && i >= hl.sorted[0] && i <= hl.sorted[1]) cls = 'done';
        if (hl.cmp && hl.cmp.includes(i)) cls = 'hl';
        out += S.box('v' + it.id, X(i) + 3, 43, BW - 6, 34, it.v, cls);
      });
      s.aux.forEach((it, i) => { if (it) out += S.box('v' + it.id, X(i) + 3, 163, BW - 6, 34, it.v, 'visit'); });
      for (const [nm, i, dy, c] of hl.ptr || []) if (i < n) out += S.tag('p-' + nm, X(i) + BW / 2, 40 + dy, nm, c || 'ptr');
      if (hl.kp !== undefined && hl.kp < n) out += S.tag('p-k', X(hl.kp) + BW / 2, 226, 'k ↑', 'ptr');
      return { svg: out, w: X0 * 2 + n * (BW + 8), h: 250 };
    },
    side: f => `<span class="kv">comparações: <b>${f.state.comps}</b></span><span class="kv">n = <b>${f.state.n}</b></span>`,
  };

  registerUnit({
    id: 'analise', num: 'I', icon: '⏱️', short: 'Análise', title: 'Análise de Algoritmos',
    summary: 'Notação Big-O, melhor e pior caso, e por que busca binária e merge sort ganham de busca linear e insertion sort quando n cresce.',
    theory: `
      <div><h3>Tipo Abstrato de Dados</h3><p>O <b>TAD</b> define <i>o que</i> a estrutura faz (operações); a representação define <i>como</i>. Por isso cada pasta do repo tem um <code>.h</code> (interface) e um <code>.c</code> (implementação).</p></div>
      <div><h3>Notação Big-O</h3><p>Conta operações em função de <i>n</i> e descarta constantes e termos menores: <code>3n² + 5n + 2</code> é <b>O(n²)</b>. Interessa o comportamento quando n cresce.</p></div>
      <div><h3>Melhor, médio e pior caso</h3><p>A mesma busca linear faz 1 comparação se o elemento está no início e n se está no fim. Em prova, o que mais cai é o <b>pior caso</b>.</p></div>`,
    modes: [linear, binaria, insertion, merge],
    refs: [
      ['cormen', 'Cap. 2 (insertion sort, merge sort e análise) e Cap. 3 (notação assintótica).'],
      ['ziviani', 'Cap. 1, sobre análise de algoritmos e o comportamento assintótico.'],
      ['feofiloff', 'Páginas sobre análise de algoritmos, busca binária e mergesort.'],
      ['bigo', 'Para revisar a tabela de complexidades.'],
    ],
    exercises: [
      'Por que <code>meio = ini + (fim - ini) / 2</code> em vez de <code>(ini + fim) / 2</code>?',
      'Qual o melhor caso do insertion sort? Rode "Ordenar" num vetor já ordenado e conte as comparações.',
      'Mostre que n log n é O(n²) mas não é Θ(n²).',
    ],
    links: [
      ['Teoria da unidade (README)', 'estruturas/01-analise-de-algoritmos/README.md'],
      ['busca.c: linear, binária, insertion e merge sort', 'estruturas/01-analise-de-algoritmos/busca.c'],
      ['Guia rápido de complexidade', 'docs/guia-de-complexidade.md'],
          ],
  });
})();
