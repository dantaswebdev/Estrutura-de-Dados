/* Unidade II · Listas */
'use strict';

/* Desenho de nós encadeados, reaproveitado pela pilha e fila encadeadas.
 * st = { nodes: {id: {v, next, prev}}, order: [ids na ordem visual] }
 * hl = { ptrs: [[nome, id]], float: {id: slot}, cls: {id: classe}, nullPtrs: [[nome, texto]] } */
const Chain = (() => {
  const H = 40, Y = 90;
  function geom(double) { return double ? { w: 80, step: 114, cell: 18 } : { w: 70, step: 104, cell: 24 }; }
  function draw(st, hl = {}, o = {}) {
    const g = geom(o.double), X0 = o.x0 || 36;
    const pos = {};
    st.order.forEach((id, i) => { pos[id] = [X0 + i * g.step, Y]; });
    for (const [id, slot] of Object.entries(hl.float || {})) pos[id] = [X0 + slot * g.step - g.step / 2, Y + 100];
    let nodes = '', arrows = '', tags = '';
    const cls = hl.cls || {};
    for (const [id, [x, y]] of Object.entries(pos)) {
      const n = st.nodes[id];
      if (!n) continue;
      const c = cls[id] || '';
      if (o.double) {
        nodes += `<g data-k="n${id}" class="box ${c}" transform="translate(${x},${y})">` +
          `<rect width="${g.w}" height="${H}" rx="7"></rect>` +
          `<line class="edge" x1="${g.cell}" y1="0" x2="${g.cell}" y2="${H}"></line><line class="edge" x1="${g.w - g.cell}" y1="0" x2="${g.w - g.cell}" y2="${H}"></line>` +
          `<text x="${g.w / 2}" y="${H / 2 + 1}" class="lbl">${esc(n.v)}</text>` +
          (n.prev == null ? `<text x="${g.cell / 2}" y="${H / 2 + 1}" class="small">∅</text>` : '') +
          (n.next == null ? `<text x="${g.w - g.cell / 2}" y="${H / 2 + 1}" class="small">∅</text>` : '') + `</g>`;
      } else {
        nodes += `<g data-k="n${id}" class="box ${c}" transform="translate(${x},${y})">` +
          `<rect width="${g.w}" height="${H}" rx="7"></rect>` +
          `<line class="edge" x1="${g.w - g.cell}" y1="0" x2="${g.w - g.cell}" y2="${H}"></line>` +
          `<text x="${(g.w - g.cell) / 2}" y="${H / 2 + 1}" class="lbl">${esc(n.v)}</text>` +
          (n.next == null ? `<text x="${g.w - g.cell / 2}" y="${H / 2 + 1}" class="small">∅</text>` : '') + `</g>`;
      }
      const link = (to, kind) => {
        if (to == null || !pos[to]) return;
        const [tx, ty] = pos[to];
        const fwd = kind === 'next';
        const sy = y + (o.double ? (fwd ? 13 : 27) : H / 2);
        const sx = fwd ? x + g.w - g.cell / 2 : x + g.cell / 2;
        const k = (fwd ? 'e' : 'q') + id;
        const hot = hl.hot && hl.hot.includes(k) ? 'hl' : '';
        if (ty === y && (fwd ? tx > x : tx < x)) {
          arrows += S.arrow(k, sx, sy, fwd ? tx - 2 : tx + g.w + 2, sy, hot);
        } else if (ty === y) { // aponta para trás na mesma linha: curva por baixo/cima
          const dir = fwd ? 1 : -1, ex = tx + g.w / 2, ey = dir > 0 ? y + H + 3 : y - 3;
          const by = dir > 0 ? y + H + 48 : y - 48;
          arrows += S.path(k, `M${sx},${dir > 0 ? y + H : y} C${sx},${by} ${ex},${by} ${ex},${ey}`, hot);
        } else {
          const ex = tx + g.w / 2, ey = ty > y ? ty - 2 : ty + H + 2;
          arrows += S.arrow(k, sx, ty > y ? y + H : y, ex, ey, hot);
        }
      };
      link(n.next, 'next');
      if (o.double) link(n.prev, 'prev');
    }
    // rótulos de ponteiros, empilhados acima (ou abaixo, se o nó está flutuando)
    const stack = {};
    for (const [name, id, kind] of (hl.ptrs || [])) {
      if (id == null || !pos[id]) continue;
      const [x, y] = pos[id];
      const k = (stack[id] = (stack[id] || 0) + 1);
      const below = y > Y;
      tags += S.tag('t-' + name, x + g.w / 2, below ? y + H + 14 * k + 2 : y - 14 * k, name + (below ? ' ↑' : ' ↓'), kind || 'ptr');
    }
    let ny = 30;
    for (const [name, txt] of (hl.nullPtrs || [])) { tags += S.text('t-' + name, X0, ny, `${name} = ${txt}`, 'small'); ny += 16; }
    const n = Math.max(st.order.length, 1);
    return { svg: S.layer('arrows', arrows) + S.layer('nodes', nodes) + S.layer('tags', tags), w: X0 * 2 + n * g.step - (g.step - g.w), h: 250 };
  }
  return { draw };
})();

(() => {
  let uid = 100;
  const mk = (st, v) => { const id = uid++; st.nodes[id] = { v, next: null, prev: null }; return id; };
  const fromArr = (vals, double) => {
    const st = { nodes: {}, order: [], head: null, tail: null, size: 0 };
    let last = null;
    for (const v of vals) {
      const id = mk(st, v);
      if (last == null) st.head = id; else { st.nodes[last].next = id; if (double) st.nodes[id].prev = last; }
      st.order.push(id); last = id; st.size++;
    }
    st.tail = last;
    return st;
  };
  const headPtrs = (st, extra = []) => [['cabeça', st.head], ...extra];
  const nulls = st => (st.head == null ? [['cabeça', 'NULL']] : []);
  const relayout = st => { st.order = []; for (let p = st.head; p != null; p = st.nodes[p].next) st.order.push(p); };

  /* ---------- Sequencial ---------- */
  const MAX = 8;
  const seq = {
    name: 'Sequencial (vetor)',
    intro: 'Elementos contíguos num vetor de tamanho fixo. Acesso à posição k é imediato, mas inserir ou remover no meio obriga a deslocar todo mundo. Posições começam em 1, como nos slides.',
    file: 'estruturas/02-listas/lista_sequencial.c',
    code: {
      ls_insere: [
        'bool ls_insere(ListaSeq *l, int pos, int valor) {',
        '    if (l->tamanho == MAX || pos < 1 || pos > l->tamanho + 1)',
        '        return false;',
        '    for (int i = l->tamanho; i >= pos; i--)',
        '        l->dados[i] = l->dados[i - 1];   /* desloca p/ direita */',
        '    l->dados[pos - 1] = valor;',
        '    l->tamanho++;',
        '    return true;',
        '}'],
      ls_remove: [
        'bool ls_remove(ListaSeq *l, int pos, int *valor) {',
        '    if (pos < 1 || pos > l->tamanho) return false;',
        '    *valor = l->dados[pos - 1];',
        '    for (int i = pos; i < l->tamanho; i++)',
        '        l->dados[i - 1] = l->dados[i];   /* desloca p/ esquerda */',
        '    l->tamanho--;',
        '    return true;',
        '}'],
      ls_elemento: [
        'bool ls_elemento(const ListaSeq *l, int pos, int *valor) {',
        '    if (pos < 1 || pos > l->tamanho) return false;',
        '    *valor = l->dados[pos - 1];   /* acesso direto: O(1) */',
        '    return true;',
        '}'],
    },
    curves: ['1', 'n'],
    complexity: [['acessar posição k', 'O(1)', 'O(1)', 'O(1)'], ['inserir/remover no fim', 'O(1)', 'O(1)', 'O(1)'], ['inserir/remover no início', 'O(n)', 'O(n)', 'O(n)'], ['buscar valor', 'O(1)', 'O(n)', 'O(n)']],
    note: 'Memória: exatamente MAX posições, mesmo com a lista vazia.',
    init: () => ({ a: [10, 20, 30, 40, null, null, null, null].map((v, i) => v == null ? null : { v, id: i }), n: 4, nid: 10 }),
    ops: [
      { label: 'Inserir', args: [{ ph: 'valor', def: 25, next: v => v + 5 }, { ph: 'posição', def: 2 }], primary: true, code: 'ls_insere', run(s, [v, pos], r) {
        if (s.n === MAX || pos < 1 || pos > s.n + 1) { r.step(1, s.n === MAX ? 'Lista cheia: no vetor estático não cabe mais nada.' : `Posição ${pos} inválida: tem que estar entre 1 e ${s.n + 1}.`, { result: 'bad' }); return; }
        for (let i = s.n; i >= pos; i--) {
          r.step(3, `i = ${i}: copia dados[${i - 1}] para dados[${i}].`, { cmp: i - 1 });
          s.a[i] = s.a[i - 1]; s.a[i - 1] = null;
          r.step(4, `Deslocou ${s.a[i].v} uma casa para a direita.`, { cmp: i });
        }
        s.a[pos - 1] = { v, id: s.nid++ };
        r.step(5, `Grava ${v} em dados[${pos - 1}] (posição ${pos}).`, { found: pos - 1 });
        s.n++;
        r.step(6, `tamanho = ${s.n}. Foram ${s.n - pos} deslocamentos.`, { found: pos - 1, result: 'ok' });
      } },
      { label: 'Remover', arg: 'num', ph: 'posição', def: 1, code: 'ls_remove', run(s, pos, r) {
        if (pos < 1 || pos > s.n) { r.step(1, `Posição ${pos} inválida: tem que estar entre 1 e ${s.n}.`, { result: 'bad' }); return; }
        const v = s.a[pos - 1].v;
        r.step(2, `Guarda o valor ${v} da posição ${pos}.`, { bad: pos - 1 });
        s.a[pos - 1] = null;
        for (let i = pos; i < s.n; i++) {
          s.a[i - 1] = s.a[i]; s.a[i] = null;
          r.step(4, `Desloca ${s.a[i - 1].v} de dados[${i}] para dados[${i - 1}].`, { cmp: i - 1 });
        }
        s.n--;
        r.step(5, `Removeu ${v}. tamanho = ${s.n}.`, { result: 'ok' });
      } },
      { label: 'Acessar', arg: 'num', ph: 'posição', def: 3, code: 'ls_elemento', run(s, pos, r) {
        if (pos < 1 || pos > s.n) { r.step(1, `Posição ${pos} inválida.`, { result: 'bad' }); return; }
        r.step(2, `dados[${pos - 1}] = ${s.a[pos - 1].v}. Um único passo, qualquer que seja a posição.`, { found: pos - 1, result: 'ok' });
      } },
    ],
    render(f) {
      const s = f.state, hl = f.hl, BW = 52;
      let out = S.text('t', 30, 40, `dados[${MAX}]   tamanho = ${s.n}`, 'title');
      for (let i = 0; i < MAX; i++) {
        out += S.box('slot' + i, 30 + i * (BW + 8), 90, BW, 44, '', i < s.n ? '' : 'empty', `[${i}] pos ${i + 1}`);
      }
      s.a.forEach((c, i) => {
        if (!c) return;
        const cls = hl.found === i ? 'ok' : hl.cmp === i ? 'hl' : hl.bad === i ? 'bad' : '';
        out += S.box('v' + c.id, 30 + i * (BW + 8) + 3, 93, BW - 6, 38, c.v, cls);
      });
      out += S.tag('fimp', 30 + s.n * (BW + 8) + BW / 2, 74, s.n < MAX ? 'livre' : '', 'ptr2');
      return { svg: out, w: 60 + MAX * (BW + 8), h: 200 };
    },
  };

  /* ---------- Simplesmente encadeada ---------- */
  const lse = {
    name: 'Simplesmente encadeada',
    intro: 'Cada nó guarda o valor e um ponteiro para o próximo. Inserir no início é O(1); chegar à posição k exige andar k − 1 nós a partir da cabeça.',
    file: 'estruturas/02-listas/lista_encadeada.c',
    code: {
      le_insere: [
        'bool le_insere(ListaEnc *l, int pos, int valor) {',
        '    if (pos < 1 || pos > l->tamanho + 1) return false;',
        '    NoLSE *novo = malloc(sizeof *novo);',
        '    novo->valor = valor;',
        '    if (pos == 1) {',
        '        novo->prox = l->cabeca;',
        '        l->cabeca = novo;',
        '    } else {',
        '        NoLSE *p = l->cabeca;',
        '        for (int i = 1; i < pos - 1; i++) p = p->prox;',
        '        novo->prox = p->prox;',
        '        p->prox = novo;',
        '    }',
        '    l->tamanho++;',
        '    return true;',
        '}'],
      le_remove: [
        'bool le_remove(ListaEnc *l, int pos, int *valor) {',
        '    if (pos < 1 || pos > l->tamanho) return false;',
        '    NoLSE *alvo;',
        '    if (pos == 1) {',
        '        alvo = l->cabeca;',
        '        l->cabeca = alvo->prox;',
        '    } else {',
        '        NoLSE *p = l->cabeca;',
        '        for (int i = 1; i < pos - 1; i++) p = p->prox;',
        '        alvo = p->prox;',
        '        p->prox = alvo->prox;',
        '    }',
        '    *valor = alvo->valor;',
        '    free(alvo);',
        '    l->tamanho--;',
        '    return true;',
        '}'],
      le_posicao: [
        'int le_posicao(const ListaEnc *l, int valor) {',
        '    int pos = 1;',
        '    for (NoLSE *p = l->cabeca; p; p = p->prox, pos++)',
        '        if (p->valor == valor) return pos;',
        '    return 0;   /* não encontrado */',
        '}'],
      le_inverte: [
        'void le_inverte(ListaEnc *l) {',
        '    NoLSE *ant = NULL, *atual = l->cabeca;',
        '    while (atual) {',
        '        NoLSE *prox = atual->prox;',
        '        atual->prox = ant;      /* vira a seta */',
        '        ant = atual;',
        '        atual = prox;',
        '    }',
        '    l->cabeca = ant;',
        '}'],
    },
    curves: ['1', 'n'],
    complexity: [['inserir/remover no início', 'O(1)', 'O(1)', 'O(1)'], ['inserir/remover na posição k', 'O(1)', 'O(n)', 'O(n)'], ['buscar valor', 'O(1)', 'O(n)', 'O(n)'], ['inverter', 'O(n)', 'O(n)', 'O(n)']],
    note: 'Inverter é clássico de prova: O(n) de tempo e O(1) de memória extra, só com três ponteiros.',
    init: () => fromArr([10, 20, 30, 40]),
    ops: [
      { label: 'Inserir', args: [{ ph: 'valor', def: 25, next: v => v + 5 }, { ph: 'posição', def: 3 }], primary: true, code: 'le_insere', run(s, [v, pos], r) {
        if (pos < 1 || pos > s.size + 1) { r.step(1, `Posição ${pos} inválida: tem que estar entre 1 e ${s.size + 1}.`, { result: 'bad', nullPtrs: nulls(s) }); return; }
        const id = mk(s, v);
        const fl = { [id]: pos - 1 + 0.5 };
        r.step(3, `malloc: cria o nó ${v}, ainda solto.`, { float: fl, ptrs: headPtrs(s, [['novo', id]]), cls: { [id]: 'hl' }, nullPtrs: nulls(s) });
        if (pos === 1) {
          s.nodes[id].next = s.head;
          r.step(5, 'novo->prox aponta para a antiga cabeça.', { float: fl, ptrs: headPtrs(s, [['novo', id]]), cls: { [id]: 'hl' }, hot: ['e' + id], nullPtrs: nulls(s) });
          s.head = id;
          r.step(6, 'A cabeça passa a ser o novo nó. Nenhum outro nó foi tocado: O(1).', { float: fl, ptrs: headPtrs(s, [['novo', id]]), cls: { [id]: 'hl' } });
        } else {
          let p = s.head;
          r.step(8, 'p começa na cabeça.', { float: fl, ptrs: headPtrs(s, [['p', p, 'ptr2'], ['novo', id]]), cls: { [id]: 'hl', [p]: 'visit' } });
          for (let i = 1; i < pos - 1; i++) {
            p = s.nodes[p].next;
            r.step(9, `Anda: p vai para o nó ${s.nodes[p].v} (i = ${i + 1}).`, { float: fl, ptrs: headPtrs(s, [['p', p, 'ptr2'], ['novo', id]]), cls: { [id]: 'hl', [p]: 'visit' } });
          }
          s.nodes[id].next = s.nodes[p].next;
          r.step(10, 'novo->prox = p->prox: o novo nó aponta para o sucessor de p. A ordem importa: se fizer o passo seguinte antes, perde o resto da lista.', { float: fl, ptrs: headPtrs(s, [['p', p, 'ptr2'], ['novo', id]]), cls: { [id]: 'hl', [p]: 'visit' }, hot: ['e' + id] });
          s.nodes[p].next = id;
          r.step(11, 'p->prox = novo: encaixado.', { float: fl, ptrs: headPtrs(s, [['p', p, 'ptr2'], ['novo', id]]), cls: { [id]: 'hl', [p]: 'visit' }, hot: ['e' + p] });
        }
        s.size++; relayout(s);
        r.step(13, `tamanho = ${s.size}.`, { ptrs: headPtrs(s), cls: { [id]: 'ok' }, result: 'ok' });
      } },
      { label: 'Remover', arg: 'num', ph: 'posição', def: 2, code: 'le_remove', run(s, pos, r) {
        if (pos < 1 || pos > s.size) { r.step(1, `Posição ${pos} inválida: tem que estar entre 1 e ${s.size}.`, { result: 'bad', nullPtrs: nulls(s) }); return; }
        let alvo;
        if (pos === 1) {
          alvo = s.head;
          r.step(4, `alvo = cabeça (${s.nodes[alvo].v}).`, { ptrs: headPtrs(s, [['alvo', alvo]]), cls: { [alvo]: 'bad' } });
          s.head = s.nodes[alvo].next;
          r.step(5, 'A cabeça pula o alvo.', { ptrs: headPtrs(s, [['alvo', alvo]]), cls: { [alvo]: 'bad' }, nullPtrs: nulls(s) });
        } else {
          let p = s.head;
          r.step(7, 'p começa na cabeça.', { ptrs: headPtrs(s, [['p', p, 'ptr2']]), cls: { [p]: 'visit' } });
          for (let i = 1; i < pos - 1; i++) { p = s.nodes[p].next; r.step(8, `Anda: p vai para ${s.nodes[p].v}.`, { ptrs: headPtrs(s, [['p', p, 'ptr2']]), cls: { [p]: 'visit' } }); }
          alvo = s.nodes[p].next;
          r.step(9, `alvo = p->prox (${s.nodes[alvo].v}).`, { ptrs: headPtrs(s, [['p', p, 'ptr2'], ['alvo', alvo]]), cls: { [p]: 'visit', [alvo]: 'bad' } });
          s.nodes[p].next = s.nodes[alvo].next;
          r.step(10, 'p->prox = alvo->prox: a lista "pula" o alvo.', { ptrs: headPtrs(s, [['p', p, 'ptr2'], ['alvo', alvo]]), cls: { [p]: 'visit', [alvo]: 'bad' }, hot: ['e' + p] });
        }
        const v = s.nodes[alvo].v;
        s.order = s.order.filter(x => x !== alvo); delete s.nodes[alvo]; s.size--;
        r.step(13, `free(alvo): o nó ${v} é devolvido à memória. tamanho = ${s.size}.`, { ptrs: headPtrs(s), result: 'ok', nullPtrs: nulls(s) });
      } },
      { label: 'Buscar', arg: 'num', ph: 'valor', def: 30, code: 'le_posicao', run(s, v, r) {
        let pos = 1;
        for (let p = s.head; p != null; p = s.nodes[p].next, pos++) {
          r.step(3, `pos ${pos}: ${s.nodes[p].v} == ${v}?`, { ptrs: headPtrs(s, [['p', p, 'ptr2']]), cls: { [p]: 'hl' } });
          if (s.nodes[p].v === v) { r.step(3, `Achou ${v} na posição ${pos}.`, { ptrs: headPtrs(s, [['p', p, 'ptr2']]), cls: { [p]: 'ok' }, result: 'ok' }); return; }
        }
        r.step(4, `p chegou em NULL: ${v} não está na lista.`, { ptrs: headPtrs(s), result: 'bad', nullPtrs: nulls(s) });
      } },
      { label: 'Inverter', code: 'le_inverte', run(s, _, r) {
        let ant = null, atual = s.head;
        const P = (prox) => [['cabeça', s.head], ['ant', ant, 'ptr2'], ['atual', atual], ...(prox != null ? [['prox', prox, 'ptr2']] : [])];
        r.step(1, 'ant = NULL, atual = cabeça.', { ptrs: P(), cls: { [atual]: 'hl' } });
        while (atual != null) {
          const prox = s.nodes[atual].next;
          r.step(3, 'Guarda o próximo antes de mexer na seta.', { ptrs: P(prox), cls: { [atual]: 'hl' } });
          s.nodes[atual].next = ant;
          r.step(4, `Vira a seta de ${s.nodes[atual].v} para trás.`, { ptrs: P(prox), cls: { [atual]: 'hl' }, hot: ['e' + atual] });
          ant = atual; atual = prox;
          r.step(6, 'Avança ant e atual.', { ptrs: P(), cls: atual != null ? { [atual]: 'hl' } : {}, nullPtrs: atual == null ? [['atual', 'NULL']] : [] });
        }
        s.head = ant;
        r.step(8, 'cabeça = ant: o antigo último nó.', { ptrs: [['cabeça', s.head]] });
        relayout(s);
        r.step(-1, 'Lista invertida.', { ptrs: [['cabeça', s.head]], result: 'ok' });
      } },
    ],
    render: f => Chain.draw(f.state, { ptrs: headPtrs(f.state), nullPtrs: nulls(f.state), ...f.hl }),
  };

  /* ---------- Duplamente encadeada ---------- */
  const lde = {
    name: 'Duplamente encadeada',
    intro: 'Cada nó tem ponteiro para o anterior e para o próximo. Guardando início e fim, inserir ou remover nas pontas é O(1), e dá para percorrer nos dois sentidos.',
    file: 'estruturas/02-listas/lista_dupla.c',
    code: {
      ld_insere_fim: [
        '/* versão didática; no repo é ld_insere(l, tamanho + 1, v) */',
        'bool ld_insere_fim(ListaDupla *l, int valor) {',
        '    NoLDE *novo = malloc(sizeof *novo);',
        '    novo->valor = valor;',
        '    novo->prox = NULL;',
        '    novo->ant = l->fim;',
        '    if (l->fim) l->fim->prox = novo;',
        '    else        l->inicio = novo;    /* lista vazia */',
        '    l->fim = novo;',
        '    l->tamanho++;',
        '    return true;',
        '}'],
      ld_insere_inicio: [
        '/* versão didática; no repo é ld_insere(l, 1, v) */',
        'bool ld_insere_inicio(ListaDupla *l, int valor) {',
        '    NoLDE *novo = malloc(sizeof *novo);',
        '    novo->valor = valor;',
        '    novo->ant = NULL;',
        '    novo->prox = l->inicio;',
        '    if (l->inicio) l->inicio->ant = novo;',
        '    else           l->fim = novo;    /* lista vazia */',
        '    l->inicio = novo;',
        '    l->tamanho++;',
        '    return true;',
        '}'],
      ld_remove_no: [
        '/* remove o nó n, já encontrado: O(1) */',
        'void ld_remove_no(ListaDupla *l, NoLDE *n) {',
        '    if (n->ant) n->ant->prox = n->prox;',
        '    else        l->inicio = n->prox;',
        '    if (n->prox) n->prox->ant = n->ant;',
        '    else         l->fim = n->ant;',
        '    free(n);',
        '    l->tamanho--;',
        '}'],
    },
    curves: ['1', 'n'],
    complexity: [['inserir/remover nas pontas', 'O(1)', 'O(1)', 'O(1)'], ['remover nó já localizado', 'O(1)', 'O(1)', 'O(1)'], ['buscar valor', 'O(1)', 'O(n)', 'O(n)']],
    note: 'O preço: um ponteiro a mais por nó e mais ponteiros para acertar em cada operação.',
    init: () => fromArr([10, 20, 30], true),
    ops: [
      { label: 'Inserir no fim', arg: 'num', ph: 'valor', def: 40, next: v => v + 10, primary: true, code: 'ld_insere_fim', run(s, v, r) {
        const id = mk(s, v), fl = { [id]: s.order.length + 0.5 };
        const P = () => [['início', s.head, 'ptr2'], ['fim', s.tail], ['novo', id]];
        r.step(2, `Cria o nó ${v}.`, { float: fl, ptrs: P(), cls: { [id]: 'hl' } });
        s.nodes[id].prev = s.tail;
        r.step(5, 'novo->ant = fim.', { float: fl, ptrs: P(), cls: { [id]: 'hl' }, hot: ['q' + id] });
        if (s.tail != null) { s.nodes[s.tail].next = id; r.step(6, 'O antigo fim aponta para o novo.', { float: fl, ptrs: P(), cls: { [id]: 'hl' }, hot: ['e' + s.tail] }); }
        else { s.head = id; r.step(7, 'Lista estava vazia: início também é o novo.', { float: fl, ptrs: P(), cls: { [id]: 'hl' } }); }
        s.tail = id; s.size++; s.order.push(id);
        r.step(8, 'fim = novo. Nada foi percorrido: O(1).', { ptrs: P(), cls: { [id]: 'ok' }, result: 'ok' });
      } },
      { label: 'Inserir no início', arg: 'num', ph: 'valor', def: 5, code: 'ld_insere_inicio', run(s, v, r) {
        const id = mk(s, v), fl = { [id]: 0.5 };
        const P = () => [['início', s.head, 'ptr2'], ['fim', s.tail], ['novo', id]];
        r.step(2, `Cria o nó ${v}.`, { float: fl, ptrs: P(), cls: { [id]: 'hl' } });
        s.nodes[id].next = s.head;
        r.step(5, 'novo->prox = início.', { float: fl, ptrs: P(), cls: { [id]: 'hl' }, hot: ['e' + id] });
        if (s.head != null) { s.nodes[s.head].prev = id; r.step(6, 'O antigo início aponta de volta para o novo.', { float: fl, ptrs: P(), cls: { [id]: 'hl' }, hot: ['q' + s.head] }); }
        else { s.tail = id; r.step(7, 'Lista estava vazia: fim também é o novo.', { float: fl, ptrs: P(), cls: { [id]: 'hl' } }); }
        s.head = id; s.size++; s.order.unshift(id);
        r.step(8, 'início = novo.', { ptrs: P(), cls: { [id]: 'ok' }, result: 'ok' });
      } },
      { label: 'Remover valor', arg: 'num', ph: 'valor', def: 20, code: 'ld_remove_no', run(s, v, r) {
        const P = (x) => [['início', s.head, 'ptr2'], ['fim', s.tail], ...(x != null ? [['n', x]] : [])];
        const n = s.order.find(id => s.nodes[id].v === v);
        if (n == null) { r.step(-1, `${v} não está na lista.`, { ptrs: P(), result: 'bad' }); return; }
        const a = s.nodes[n].prev, b = s.nodes[n].next;
        r.step(0, `Achou o nó ${v} (a busca em si é O(n)). Agora a remoção é O(1).`, { ptrs: P(n), cls: { [n]: 'bad' } });
        if (a != null) { s.nodes[a].next = b; r.step(2, 'O anterior pula o nó.', { ptrs: P(n), cls: { [n]: 'bad' }, hot: ['e' + a] }); }
        else { s.head = b; r.step(3, 'Era o primeiro: início avança.', { ptrs: P(n), cls: { [n]: 'bad' } }); }
        if (b != null) { s.nodes[b].prev = a; r.step(4, 'O próximo aponta de volta para o anterior.', { ptrs: P(n), cls: { [n]: 'bad' }, hot: ['q' + b] }); }
        else { s.tail = a; r.step(5, 'Era o último: fim recua.', { ptrs: P(n), cls: { [n]: 'bad' } }); }
        delete s.nodes[n]; s.order = s.order.filter(x => x !== n); s.size--;
        r.step(6, `free(n). tamanho = ${s.size}.`, { ptrs: P(), result: 'ok' });
      } },
    ],
    render: f => {
      const s = f.state;
      const hl = { ptrs: [['início', s.head, 'ptr2'], ['fim', s.tail]], nullPtrs: s.head == null ? [['início', 'NULL'], ['fim', 'NULL']] : [], ...f.hl };
      return Chain.draw(s, hl, { double: true });
    },
  };

  /* ---------- Circular: problema de Josephus ---------- */
  const JR = 105, JC = [300, 150];
  const jpos = (i, n) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [JC[0] + JR * Math.cos(a), JC[1] + JR * Math.sin(a)]; };
  const josInit = (n) => {
    const st = { n, nodes: {}, ultimo: n, tam: n };
    for (let i = 1; i <= n; i++) st.nodes[i] = { v: i, next: i === n ? 1 : i + 1 };
    return st;
  };
  const circ = {
    name: 'Circular (Josephus)',
    intro: 'O último nó aponta de volta para o primeiro, então dá para andar em círculo para sempre. Guardando só o ponteiro para o último, início e fim ficam a um passo. Aqui, o clássico de Josephus: n pessoas em roda, a cada k passos uma sai.',
    file: 'estruturas/02-listas/lista_circular.c',
    code: {
      josephus: [
        'int josephus(int n, int k) {',
        '    ListaCircular l;',
        '    lc_cria(&l);',
        '    for (int i = 1; i <= n; i++) lc_insere_fim(&l, i);',
        '    NoLC *ant = l.ultimo;',
        '    while (l.tamanho > 1) {',
        '        for (int i = 1; i < k; i++) ant = ant->prox;',
        '        NoLC *morto = ant->prox;',
        '        ant->prox = morto->prox;',
        '        if (morto == l.ultimo) l.ultimo = ant;',
        '        free(morto);',
        '        l.tamanho--;',
        '    }',
        '    int sobrevivente = l.ultimo->valor;',
        '    lc_destroi(&l);',
        '    return sobrevivente;',
        '}'],
    },
    curves: ['1', 'n', 'n²'],
    complexity: [['inserir no início ou no fim (com ponteiro para o último)', 'O(1)', 'O(1)', 'O(1)'], ['Josephus com lista circular', 'O(n·k)', 'O(n·k)', 'O(n·k)']],
    note: 'Com o ponteiro só para o último nó, o primeiro é ultimo->prox: as duas pontas custam O(1).',
    init: () => josInit(7),
    ops: [
      { label: 'Rodar Josephus', args: [{ ph: 'n pessoas', def: 7 }, { ph: 'k passos', def: 3 }], primary: true, code: 'josephus', run(s, [n, k], r) {
        if (n < 2 || n > 12 || k < 1 || k > 20) { r.step(-1, 'Use n entre 2 e 12 e k entre 1 e 20.', { result: 'bad' }); return; }
        Object.assign(s, josInit(n));
        const mortos = [];
        let ant = s.ultimo;
        r.step(4, `${n} pessoas em roda. ant começa no último (${ant}), então o próximo é o 1.`, { ant });
        while (s.tam > 1) {
          for (let i = 1; i < k; i++) { ant = s.nodes[ant].next; r.step(6, `Conta ${i + 1}: ant anda para ${ant}.`, { ant, mortos }); }
          const morto = s.nodes[ant].next;
          r.step(7, `O próximo depois de ant é o ${morto}: ele sai.`, { ant, morto, mortos });
          s.nodes[ant].next = s.nodes[morto].next;
          r.step(8, `${ant} passa a apontar para ${s.nodes[ant].next}, pulando o ${morto}.`, { ant, morto, hot: ['e' + ant], mortos });
          if (morto === s.ultimo) s.ultimo = ant;
          delete s.nodes[morto]; s.tam--; mortos.push(morto);
          r.step(10, `free(${morto}). Restam ${s.tam}.`, { ant, mortos });
        }
        r.step(13, `Sobrou o ${s.ultimo}. Ordem de saída: ${mortos.join(', ')}.`, { win: s.ultimo, mortos, result: 'ok' });
      } },
    ],
    render(f) {
      const s = f.state, hl = f.hl;
      let edges = '', nodes = '';
      for (const [id, nd] of Object.entries(s.nodes)) {
        const [x, y] = jpos(+id - 1, s.n), [tx, ty] = jpos(nd.next - 1, s.n);
        if (+id !== nd.next) {
          const [a, b, c, d] = shorten(x, y, tx, ty, 21, 23);
          edges += S.arrow('e' + id, a, b, c, d, (hl.hot || []).includes('e' + id) ? 'hl' : '');
        }
        const cls = hl.win === +id ? 'ok' : hl.morto === +id ? 'bad' : hl.ant === +id ? 'hl' : '';
        nodes += S.circle('n' + id, x, y, 19, id, cls);
      }
      let tags = '';
      if (hl.ant && s.nodes[hl.ant]) { const [x, y] = jpos(hl.ant - 1, s.n); tags += S.tag('t-ant', JC[0] + (x - JC[0]) * 1.38, JC[1] + (y - JC[1]) * 1.38 + 4, 'ant', 'ptr'); }
      if (s.nodes[s.ultimo]) { const [x, y] = jpos(s.ultimo - 1, s.n); tags += S.tag('t-ult', JC[0] + (x - JC[0]) * 0.62, JC[1] + (y - JC[1]) * 0.62 + 4, 'último', 'ptr2'); }
      const side = hl.mortos && hl.mortos.length ? S.text('saida', 470, 40, 'saíram: ' + hl.mortos.join(' '), 'small') : '';
      return { svg: S.layer('e', edges) + S.layer('n', nodes) + S.layer('t', tags) + side, w: 600, h: 300 };
    },
    side: f => `<span class="kv">pessoas na roda: <b>${f.state.tam}</b></span>` + (f.hl.mortos ? `<span class="kv">saíram: <b>${f.hl.mortos.join(', ') || '—'}</b></span>` : ''),
  };

  registerUnit({
    id: 'listas', num: 'II', icon: '🔗', short: 'Listas', title: 'Listas',
    summary: 'Lista sequencial com vetor e listas encadeadas com alocação dinâmica: simples, dupla e circular.',
    theory: `
      <div><h3>Sequencial × encadeada</h3><p>No vetor os elementos ficam lado a lado: acesso direto, mas tamanho fixo e deslocamentos. Na encadeada cada nó é alocado com <code>malloc</code> e aponta para o próximo: cresce à vontade, mas só se chega a um nó andando a partir da cabeça.</p></div>
      <div><h3>Ponteiros: a ordem importa</h3><p>Ao inserir no meio, primeiro <code>novo->prox = p->prox</code>, depois <code>p->prox = novo</code>. Na ordem inversa o resto da lista se perde (e vaza memória).</p></div>
      <div><h3>Outras variações</h3><ul><li><b>Dupla</b>: ponteiro para trás também; remoção O(1) dado o nó.</li><li><b>Circular</b>: o último aponta para o primeiro; guardando só <code>ultimo</code> você tem início e fim em O(1). Usada no problema de Josephus.</li></ul></div>
      <div><h3>Listas generalizadas</h3><p>Também estão no programa: listas cujos elementos podem ser <b>átomos</b> ou <b>outras listas</b>, como <code>(a, (b, c), d)</code>. Cada nó tem uma marca dizendo se guarda um valor ou um ponteiro para uma sublista. É a estrutura por trás das listas do Lisp e de árvores genéricas.</p>
      <pre>typedef struct NoG {
    int tipo;              /* ATOMO ou SUBLISTA */
    union { int atomo; struct NoG *sub; } info;
    struct NoG *prox;
} NoG;</pre></div>`,
    modes: [seq, lse, lde, circ],
    refs: [
      ['celes', 'Capítulos de listas encadeadas e outras listas (circular, dupla).'],
      ['tenenbaum', 'Capítulo de listas, com listas circulares e duplamente ligadas.'],
      ['cormen', 'Seção 10.2 (listas ligadas e sentinelas).'],
      ['szwarcfiter', 'Capítulo de listas lineares, incluindo listas generalizadas.'],
      ['feofiloff', 'Página sobre listas encadeadas.'],
      ['visualgo', 'Animação de lista ligada, simples e dupla.'],
    ],
    exercises: [
      'Insira na posição 1 da lista sequencial e conte os deslocamentos. Compare com a encadeada.',
      'Na encadeada, troque mentalmente a ordem das linhas 11 e 12 do <code>le_insere</code>. O que acontece com a lista?',
      'Escreva <code>le_inverte</code> recursivo. Qual o custo de memória?',
    ],
    links: [
      ['Teoria da unidade (README)', 'estruturas/02-listas/README.md'],
      ['lista_sequencial.c', 'estruturas/02-listas/lista_sequencial.c'],
      ['lista_encadeada.c', 'estruturas/02-listas/lista_encadeada.c'],
      ['lista_dupla.c', 'estruturas/02-listas/lista_dupla.c'],
      ['lista_circular.c (Josephus)', 'estruturas/02-listas/lista_circular.c'],
      ['Código do professor (C)', 'material-do-professor/c'],
      ['Código do professor (Java)', 'material-do-professor/java/listas'],
    ],
  });
})();
