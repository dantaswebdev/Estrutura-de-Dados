/* Unidade IV · Árvores */
'use strict';
(() => {
  let uid = 2000;
  const NR = 18, DY = 64, GAP = 46;

  /* ---------- desenho de árvore binária por nós {id: {k, l, r}} ---------- */
  function layout(t) {
    const pos = {}; let i = 0, maxD = 0;
    const walk = (id, d) => {
      if (id == null) return;
      const n = t.n[id];
      walk(n.l, d + 1);
      pos[id] = [30 + i++ * GAP, 36 + d * DY];
      maxD = Math.max(maxD, d);
      walk(n.r, d + 1);
    };
    walk(t.root, 0);
    const span = 60 + Math.max(i - 1, 0) * GAP, W = Math.max(span, 400), off = (W - span) / 2;
    for (const id in pos) pos[id][0] += off;
    return { pos, w: W, h: 36 + (maxD + 1) * DY + 26 };
  }
  function drawTree(t, hl = {}, sub = null) {
    const { pos, w, h: ht } = layout(t);
    let edges = '', nodes = '';
    for (const [id, [x, y]] of Object.entries(pos)) {
      const n = t.n[id];
      for (const c of [n.l, n.r]) if (c != null && pos[c]) {
        const [cx, cy] = pos[c];
        const [a, b, cc, d] = shorten(x, y, cx, cy, NR, NR);
        edges += S.line('e' + c, a, b, cc, d, (hl.path || []).includes(+c) ? 'hl' : '');
      }
      let cls = (hl.cls && hl.cls[id]) || '';
      if (!cls && (hl.path || []).includes(+id)) cls = 'visit';
      if (!cls && (hl.done || []).includes(+id)) cls = 'done';
      nodes += S.circle('n' + id, x, y, NR, n.k, cls, sub ? sub(id) : '');
    }
    let extra = '';
    if (t.root == null) return { svg: S.layer('edges', '') + S.layer('nodes', '') + S.text('vazia', 200, 100, 'árvore vazia (raiz = NULL)', 'small') + (hl.ghost ? S.circle('ghost', 200, 40, NR, hl.ghost[2], 'hl') : ''), w: 400, h: 240, pos };
    if (hl.ghost) { const [gx, gy, gk] = hl.ghost; extra += S.circle('ghost', gx, gy, NR, gk, 'hl'); }
    return { svg: S.layer('edges', edges) + S.layer('nodes', nodes) + extra, w, h: Math.max(ht + (sub ? 12 : 0), 240), pos };
  }
  // posição "fantasma" para mostrar onde a chave nova vai entrar
  function ghostAt(t, parent, side, k) {
    const { pos } = layout(t);
    if (parent == null) return [200, 36, k];
    const [x, y] = pos[parent];
    return [x + (side === 'l' ? -GAP / 2 : GAP / 2), y + DY, k];
  }
  const mk = (t, k) => { const id = uid++; t.n[id] = { k, l: null, r: null, h: 1 }; return id; };
  const build = (keys, insert) => { const t = { n: {}, root: null }; for (const k of keys) insert(t, k); return t; };
  const bstPlain = (t, k) => {
    if (t.root == null) { t.root = mk(t, k); return; }
    let p = t.root;
    for (;;) {
      const n = t.n[p];
      if (k === n.k) return;
      const side = k < n.k ? 'l' : 'r';
      if (n[side] == null) { n[side] = mk(t, k); return; }
      p = n[side];
    }
  };
  const setter = (t, parent, side) => v => { if (parent == null) t.root = v; else t.n[parent][side] = v; };
  const res = (t, hl) => hl; // marcador

  /* ---------- ABB ---------- */
  const abb = {
    name: 'Árvore binária de busca',
    intro: 'Em todo nó: menores à esquerda, maiores à direita. Cada comparação desce um nível, então o custo é a altura h: log n se estiver equilibrada, n se degenerar.',
    file: 'estruturas/04-arvores/abb.c',
    code: {
      abb_insere: [
        'NoABB *abb_insere(NoABB *raiz, int chave) {',
        '    if (!raiz) {',
        '        NoABB *n = malloc(sizeof *n);',
        '        if (!n) return NULL;',
        '        n->chave = chave;',
        '        n->esq = n->dir = NULL;',
        '        return n;',
        '    }',
        '    if (chave < raiz->chave) raiz->esq = abb_insere(raiz->esq, chave);',
        '    else if (chave > raiz->chave) raiz->dir = abb_insere(raiz->dir, chave);',
        '    return raiz;',
        '}'],
      abb_busca: [
        'NoABB *abb_busca(NoABB *raiz, int chave) {',
        '    while (raiz && raiz->chave != chave)',
        '        raiz = (chave < raiz->chave) ? raiz->esq : raiz->dir;',
        '    return raiz;',
        '}'],
      abb_remove: [
        'NoABB *abb_remove(NoABB *raiz, int chave) {',
        '    if (!raiz) return NULL;',
        '    if (chave < raiz->chave) {',
        '        raiz->esq = abb_remove(raiz->esq, chave);',
        '    } else if (chave > raiz->chave) {',
        '        raiz->dir = abb_remove(raiz->dir, chave);',
        '    } else if (raiz->esq && raiz->dir) {',
        '        /* 2 filhos: copia o sucessor (menor da direita) e remove-o */',
        '        NoABB *suc = abb_minimo(raiz->dir);',
        '        raiz->chave = suc->chave;',
        '        raiz->dir = abb_remove(raiz->dir, suc->chave);',
        '    } else {',
        '        /* 0 ou 1 filho: o filho (ou NULL) sobe no lugar do nó */',
        '        NoABB *filho = raiz->esq ? raiz->esq : raiz->dir;',
        '        free(raiz);',
        '        return filho;',
        '    }',
        '    return raiz;',
        '}'],
      pre_ordem: ['void pre_ordem(NoABB *r) {', '    if (!r) return;', '    visita(r);            /* raiz */', '    pre_ordem(r->esq);    /* esquerda */', '    pre_ordem(r->dir);    /* direita */', '}'],
      em_ordem: ['void em_ordem(NoABB *r) {', '    if (!r) return;', '    em_ordem(r->esq);     /* esquerda */', '    visita(r);            /* raiz */', '    em_ordem(r->dir);     /* direita */', '}'],
      pos_ordem: ['void pos_ordem(NoABB *r) {', '    if (!r) return;', '    pos_ordem(r->esq);    /* esquerda */', '    pos_ordem(r->dir);    /* direita */', '    visita(r);            /* raiz */', '}'],
      em_nivel: [
        'void em_nivel(NoABB *r) {',
        '    Fila f; fila_cria(&f);',
        '    if (r) fila_insere(&f, r);',
        '    while (!fila_vazia(&f)) {',
        '        NoABB *p = fila_remove(&f);',
        '        visita(p);',
        '        if (p->esq) fila_insere(&f, p->esq);',
        '        if (p->dir) fila_insere(&f, p->dir);',
        '    }',
        '}'],
    },
    curves: ['log n', 'n'],
    complexity: [['buscar / inserir / remover', 'O(1)', 'O(log n)', 'O(n)'], ['caminhamentos', 'O(n)', 'O(n)', 'O(n)'], ['mínimo / máximo', 'O(1)', 'O(log n)', 'O(n)']],
    note: 'O pior caso O(n) acontece ao inserir em ordem (1, 2, 3, …): a árvore vira uma lista. Teste o botão "Degenerar".',
    init: () => build([50, 30, 70, 20, 40, 60, 80], bstPlain),
    ops: [
      { label: 'Inserir', arg: 'num', def: 45, auto: () => rnd(1, 99), primary: true, code: 'abb_insere', run(t, k, r) {
        const path = [];
        let p = null, side = null, cur = t.root;
        while (cur != null) {
          const n = t.n[cur]; path.push(cur);
          if (k === n.k) { r.step(10, `${k} já está na árvore: a ABB ignora duplicatas.`, { path, cls: { [cur]: 'ok' }, result: 'bad' }); return; }
          side = k < n.k ? 'l' : 'r';
          r.step(k < n.k ? 8 : 9, `${k} ${k < n.k ? '<' : '>'} ${n.k}: desce para a ${k < n.k ? 'esquerda' : 'direita'}.`, { path, cls: { [cur]: 'hl' } });
          p = cur; cur = n[side];
        }
        r.step(1, 'Chegou num ponteiro NULL: é aqui que a chave entra.', { path, ghost: ghostAt(t, p, side, k) });
        const id = mk(t, k); setter(t, p, side)(id);
        r.step(6, `Cria o nó ${k} como folha. Custou ${path.length} comparações (altura do caminho).`, { path, cls: { [id]: 'ok' }, result: 'ok' });
      } },
      { label: 'Buscar', arg: 'num', def: 60, code: 'abb_busca', run(t, k, r) {
        const path = [];
        let cur = t.root;
        while (cur != null && t.n[cur].k !== k) {
          path.push(cur);
          const n = t.n[cur];
          r.step(2, `${k} ${k < n.k ? '<' : '>'} ${n.k}: vai para a ${k < n.k ? 'esquerda' : 'direita'}.`, { path, cls: { [cur]: 'hl' } });
          cur = k < n.k ? n.l : n.r;
        }
        if (cur == null) r.step(3, `Caiu em NULL: ${k} não está na árvore (${path.length} comparações).`, { path, result: 'bad' });
        else { path.push(cur); r.step(3, `Achou ${k} com ${path.length} comparações.`, { path, cls: { [cur]: 'ok' }, result: 'ok' }); }
      } },
      { label: 'Remover', arg: 'num', def: 30, code: 'abb_remove', run(t, k, r) {
        const path = [];
        let p = null, side = null, cur = t.root;
        while (cur != null && t.n[cur].k !== k) {
          const n = t.n[cur]; path.push(cur);
          r.step(k < n.k ? 3 : 5, `${k} ${k < n.k ? '<' : '>'} ${n.k}: procura à ${k < n.k ? 'esquerda' : 'direita'}.`, { path, cls: { [cur]: 'hl' } });
          p = cur; side = k < n.k ? 'l' : 'r'; cur = n[side];
        }
        if (cur == null) { r.step(1, `${k} não está na árvore.`, { path, result: 'bad' }); return; }
        const n = t.n[cur];
        if (n.l != null && n.r != null) {
          r.step(6, `${k} tem dois filhos: troca pelo sucessor, o menor da subárvore direita.`, { path, cls: { [cur]: 'bad' } });
          let sp = cur, ss = 'r', suc = n.r;
          const sPath = [suc];
          r.step(8, `Entra na direita (${t.n[suc].k}) e desce sempre à esquerda.`, { path: sPath, cls: { [cur]: 'bad', [suc]: 'hl' } });
          while (t.n[suc].l != null) { sp = suc; ss = 'l'; suc = t.n[suc].l; sPath.push(suc); r.step(8, `Desce à esquerda: ${t.n[suc].k}.`, { path: sPath, cls: { [cur]: 'bad', [suc]: 'hl' } }); }
          const sk = t.n[suc].k;
          n.k = sk;
          r.step(9, `Copia ${sk} para o nó que tinha ${k}. A ordem continua válida: ${sk} é maior que tudo à esquerda e menor que o resto da direita.`, { cls: { [cur]: 'ok', [suc]: 'bad' } });
          setter(t, sp, ss)(t.n[suc].r); delete t.n[suc];
          r.step(10, `Remove o sucessor da direita. Ele tem no máximo um filho (à direita), então é o caso fácil.`, { cls: { [cur]: 'ok' }, result: 'ok' });
        } else {
          const filho = n.l != null ? n.l : n.r;
          r.step(13, filho == null ? `${k} é folha: só sai.` : `${k} tem um filho (${t.n[filho].k}): o filho sobe no lugar.`, { path, cls: { [cur]: 'bad', ...(filho != null ? { [filho]: 'hl' } : {}) } });
          setter(t, p, side)(filho); delete t.n[cur];
          r.step(15, `free: ${k} removido.`, { result: 'ok' });
        }
      } },
      { label: 'Pré-ordem', code: 'pre_ordem', run: (t, _, r) => traverse(t, r, 'pre') },
      { label: 'Em ordem', code: 'em_ordem', run: (t, _, r) => traverse(t, r, 'em') },
      { label: 'Pós-ordem', code: 'pos_ordem', run: (t, _, r) => traverse(t, r, 'pos') },
      { label: 'Em nível', code: 'em_nivel', run(t, _, r) {
        const q = t.root != null ? [t.root] : [], done = [];
        const out = () => ({ done: [...done], seq: done.map(i => t.n[i].k), queue: q.map(i => t.n[i].k) });
        r.step(2, 'Coloca a raiz na fila.', out());
        while (q.length) {
          const p = q.shift(); done.push(p);
          r.step(5, `Tira ${t.n[p].k} da fila e visita.`, { ...out(), cls: { [p]: 'hl' } });
          for (const c of [t.n[p].l, t.n[p].r]) if (c != null) q.push(c);
          r.step(7, 'Enfileira os filhos (esquerdo, depois direito).', { ...out(), cls: { [p]: 'hl' } });
        }
        r.step(-1, 'Fila vazia: percorreu nível por nível. É uma BFS.', { ...out(), result: 'ok' });
      } },
      { label: 'Degenerar', code: 'abb_insere', run(t, _, r) {
        const nt = build([10, 20, 30, 40, 50, 60], bstPlain); t.n = nt.n; t.root = nt.root;
        r.step(-1, 'Inseriu 10, 20, 30, 40, 50, 60 em ordem: virou uma lista com altura 5. Buscar 60 custa 6 comparações, como numa lista encadeada. É o problema que a AVL resolve.', { result: 'bad' });
      } },
    ],
    render: f => drawTree(f.state, f.hl),
    side(f) {
      if (f.hl.seq) return `<span class="kv">visitados: <b>${f.hl.seq.join(' ') || '—'}</b></span>` + (f.hl.queue ? `<span class="kv">fila: <b>[${f.hl.queue.join(', ')}]</b></span>` : '');
      return `<span class="kv">nós: <b>${Object.keys(f.state.n).length}</b></span><span class="kv">altura: <b>${height(f.state, f.state.root)}</b></span>`;
    },
  };
  const height = (t, id) => (id == null ? -1 : 1 + Math.max(height(t, t.n[id].l), height(t, t.n[id].r)));
  function traverse(t, r, kind) {
    const done = [];
    const L = { pre: [2, 3, 4], em: [3, 2, 4], pos: [4, 2, 3] }[kind]; // linha de visita, esq, dir
    const go = id => {
      if (id == null) return;
      const n = t.n[id];
      const visit = () => { done.push(id); r.step(L[0], `Visita ${n.k}.`, { done: [...done], seq: done.map(i => t.n[i].k), cls: { [id]: 'hl' } }); };
      if (kind === 'pre') visit();
      if (n.l != null) r.step(L[1], `Em ${n.k}: desce à esquerda.`, { done: [...done], seq: done.map(i => t.n[i].k), cls: { [id]: 'visit' } });
      go(n.l);
      if (kind === 'em') visit();
      if (n.r != null) r.step(L[2], `Em ${n.k}: desce à direita.`, { done: [...done], seq: done.map(i => t.n[i].k), cls: { [id]: 'visit' } });
      go(n.r);
      if (kind === 'pos') visit();
    };
    go(t.root);
    const msg = { pre: 'Pré-ordem: raiz antes dos filhos. Serve para copiar a árvore.', em: 'Em ordem: numa ABB sai ordenado!', pos: 'Pós-ordem: filhos antes da raiz. É a ordem certa para liberar a memória (abb_destroi).' }[kind];
    r.step(-1, msg, { done: [...done], seq: done.map(i => t.n[i].k), result: 'ok' });
  }

  /* ---------- AVL ---------- */
  const hh = (t, id) => (id == null ? 0 : t.n[id].h);
  const upd = (t, id) => { const n = t.n[id]; n.h = 1 + Math.max(hh(t, n.l), hh(t, n.r)); };
  const fb = (t, id) => hh(t, t.n[id].l) - hh(t, t.n[id].r);
  function avlPlain(t, k) { // inserção sem gravar passos (para montar o exemplo)
    const ins = id => {
      if (id == null) return mk(t, k);
      const n = t.n[id];
      if (k < n.k) n.l = ins(n.l); else if (k > n.k) n.r = ins(n.r); else return id;
      return bal(id);
    };
    const rd = y => { const x = t.n[y].l; t.n[y].l = t.n[x].r; t.n[x].r = y; upd(t, y); upd(t, x); return x; };
    const re = x => { const y = t.n[x].r; t.n[x].r = t.n[y].l; t.n[y].l = x; upd(t, x); upd(t, y); return y; };
    const bal = id => {
      upd(t, id); const b = fb(t, id);
      if (b > 1) { if (fb(t, t.n[id].l) < 0) t.n[id].l = re(t.n[id].l); return rd(id); }
      if (b < -1) { if (fb(t, t.n[id].r) > 0) t.n[id].r = rd(t.n[id].r); return re(id); }
      return id;
    };
    t.root = ins(t.root);
  }
  const avl = {
    name: 'AVL (balanceada)',
    intro: 'Uma ABB que se mantém equilibrada: em todo nó o fator de balanceamento fb = altura(esq) − altura(dir) fica em −1, 0 ou 1. Quando sai disso, uma rotação conserta. O número abaixo de cada nó é o fb.',
    file: 'estruturas/04-arvores/avl.c',
    code: {
      avl_insere: [
        'NoAVL *avl_insere(NoAVL *r, int chave) {',
        '    if (!r) {',
        '        NoAVL *n = malloc(sizeof *n);',
        '        if (!n) return NULL;',
        '        n->chave = chave; n->altura = 1; n->esq = n->dir = NULL;',
        '        return n;',
        '    }',
        '    if (chave < r->chave) r->esq = avl_insere(r->esq, chave);',
        '    else if (chave > r->chave) r->dir = avl_insere(r->dir, chave);',
        '    else return r;',
        '    return balanceia(r);',
        '}'],
      balanceia: [
        'static NoAVL *balanceia(NoAVL *n) {',
        '    atualiza(n);',
        '    int b = fb(n);',
        '    if (b > 1) {                                   /* pesado à esquerda */',
        '        if (fb(n->esq) < 0) n->esq = rot_esq(n->esq);   /* caso LR */',
        '        return rot_dir(n);                              /* caso LL */',
        '    }',
        '    if (b < -1) {                                  /* pesado à direita */',
        '        if (fb(n->dir) > 0) n->dir = rot_dir(n->dir);   /* caso RL */',
        '        return rot_esq(n);                              /* caso RR */',
        '    }',
        '    return n;',
        '}'],
      'rot_dir / rot_esq': [
        'static NoAVL *rot_dir(NoAVL *y) {',
        '    NoAVL *x = y->esq;',
        '    y->esq = x->dir;',
        '    x->dir = y;',
        '    atualiza(y); atualiza(x);',
        '    return x;',
        '}',
        '',
        'static NoAVL *rot_esq(NoAVL *x) {',
        '    NoAVL *y = x->dir;',
        '    x->dir = y->esq;',
        '    y->esq = x;',
        '    atualiza(x); atualiza(y);',
        '    return y;',
        '}'],
    },
    curves: ['log n', 'n'],
    complexity: [['buscar / inserir / remover', 'O(1)', 'O(log n)', 'O(log n)'], ['uma rotação', 'O(1)', 'O(1)', 'O(1)']],
    note: 'Altura garantida ≤ 1,44 log₂ n. Tente inserir 10, 20, 30 (caso RR) ou 30, 10, 20 (caso LR) a partir de "Reiniciar vazia".',
    init: () => build([40, 20, 60, 10, 30], avlPlain),
    ops: [
      { label: 'Inserir', arg: 'num', def: 5, auto: () => rnd(1, 99), primary: true, code: 'avl_insere', run(t, k, r) {
        const path = [];
        const ins = (id, set, parent, side) => {
          r.code = 'avl_insere';
          if (id == null) {
            r.step(1, 'Chegou em NULL: a chave entra aqui.', { path: [...path], ghost: ghostAt(t, parent, side, k) });
            const nid = mk(t, k); set(nid);
            r.step(4, `Novo nó ${k} com altura 1. Agora volta pela recursão conferindo o balanceamento.`, { path: [...path], cls: { [nid]: 'ok' } });
            return true;
          }
          const n = t.n[id]; path.push(id);
          if (k === n.k) { r.step(9, `${k} já existe.`, { path: [...path], cls: { [id]: 'ok' }, result: 'bad' }); return false; }
          r.step(k < n.k ? 7 : 8, `${k} ${k < n.k ? '<' : '>'} ${n.k}: desce para a ${k < n.k ? 'esquerda' : 'direita'}.`, { path: [...path], cls: { [id]: 'hl' } });
          const sd = k < n.k ? 'l' : 'r';
          if (!ins(n[sd], v => { t.n[id][sd] = v; }, id, sd)) return false;
          path.pop();
          balance(id, set);
          return true;
        };
        const rd = (y, set) => {
          const x = t.n[y].l;
          r.code = 'rot_dir / rot_esq';
          r.step(1, `rot_dir em ${t.n[y].k}: x = ${t.n[x].k} (filho esquerdo) vai subir.`, { cls: { [y]: 'bad', [x]: 'hl' } });
          t.n[y].l = t.n[x].r; t.n[x].r = y; upd(t, y); upd(t, x); set(x);
          r.step(3, `${t.n[x].k} subiu; ${t.n[y].k} virou filho direito dele. A subárvore do meio trocou de pai.`, { cls: { [x]: 'ok', [y]: 'hl' } });
          return x;
        };
        const re = (x, set) => {
          const y = t.n[x].r;
          r.code = 'rot_dir / rot_esq';
          r.step(9, `rot_esq em ${t.n[x].k}: y = ${t.n[y].k} (filho direito) vai subir.`, { cls: { [x]: 'bad', [y]: 'hl' } });
          t.n[x].r = t.n[y].l; t.n[y].l = x; upd(t, x); upd(t, y); set(y);
          r.step(11, `${t.n[y].k} subiu; ${t.n[x].k} virou filho esquerdo dele.`, { cls: { [y]: 'ok', [x]: 'hl' } });
          return y;
        };
        const balance = (id, set) => {
          r.code = 'balanceia';
          upd(t, id);
          const b = fb(t, id);
          r.step(2, `Em ${t.n[id].k}: altura ${t.n[id].h}, fb = ${b}${Math.abs(b) <= 1 ? ' (ok)' : ' → desbalanceado!'}`, { cls: { [id]: Math.abs(b) > 1 ? 'bad' : 'visit' } });
          if (b > 1) {
            const l = t.n[id].l;
            if (fb(t, l) < 0) {
              r.code = 'balanceia'; r.step(4, `Caso LR: o filho esquerdo pende para a direita. Primeiro rot_esq nele, depois rot_dir em ${t.n[id].k}.`, { cls: { [id]: 'bad', [l]: 'hl' } });
              re(l, v => { t.n[id].l = v; });
            } else { r.code = 'balanceia'; r.step(5, 'Caso LL: uma rotação simples à direita resolve.', { cls: { [id]: 'bad' } }); }
            rd(id, set);
          } else if (b < -1) {
            const rr = t.n[id].r;
            if (fb(t, rr) > 0) {
              r.code = 'balanceia'; r.step(8, `Caso RL: o filho direito pende para a esquerda. Primeiro rot_dir nele, depois rot_esq em ${t.n[id].k}.`, { cls: { [id]: 'bad', [rr]: 'hl' } });
              rd(rr, v => { t.n[id].r = v; });
            } else { r.code = 'balanceia'; r.step(9, 'Caso RR: uma rotação simples à esquerda resolve.', { cls: { [id]: 'bad' } }); }
            re(id, set);
          }
        };
        if (ins(t.root, v => { t.root = v; }, null, null)) { r.code = 'avl_insere'; r.step(10, `Inserido. Altura da árvore: ${hh(t, t.root) - 1} com ${Object.keys(t.n).length} nós.`, { result: 'ok' }); }
      } },
      { label: 'Reiniciar vazia', code: 'avl_insere', run(t, _, r) { t.n = {}; t.root = null; r.step(-1, 'Árvore vazia. Insira 10, 20, 30 para ver a primeira rotação.'); } },
    ],
    render: f => drawTree(f.state, f.hl, id => fb(f.state, id)),
    side: f => `<span class="kv">nós: <b>${Object.keys(f.state.n).length}</b></span><span class="kv">altura: <b>${height(f.state, f.state.root)}</b></span>`,
  };

  /* ---------- Heap ---------- */
  const heapXY = (i, W) => { const lv = Math.floor(Math.log2(i + 1)), p = i - (2 ** lv - 1); return [W * (p + 0.5) / 2 ** lv, 34 + lv * 58]; };
  const heap = {
    name: 'Heap (fila de prioridade)',
    intro: 'Árvore binária completa guardada num vetor: filhos de i em 2i+1 e 2i+2, pai em (i−1)/2. No heap de máximo todo pai ≥ filhos, então o maior está sempre em v[0].',
    file: 'estruturas/04-arvores/heap.c',
    code: {
      heap_insere: [
        'bool heap_insere(Heap *h, int valor) {',
        '    /* ... cresce o vetor se precisar ... */',
        '    h->dados[h->tamanho] = valor;',
        '    sobe(h->dados, h->tamanho++);',
        '    return true;',
        '}',
        '',
        'static void sobe(int *v, int i) {',
        '    while (i > 0 && v[(i - 1) / 2] < v[i]) {',
        '        troca(&v[(i - 1) / 2], &v[i]);',
        '        i = (i - 1) / 2;',
        '    }',
        '}'],
      heap_remove_max: [
        'bool heap_remove_max(Heap *h, int *valor) {',
        '    if (!h->tamanho) return false;',
        '    if (valor) *valor = h->dados[0];',
        '    h->dados[0] = h->dados[--h->tamanho];',
        '    desce(h->dados, h->tamanho, 0);',
        '    return true;',
        '}',
        '',
        'static void desce(int *v, int n, int i) {',
        '    for (;;) {',
        '        int maior = i, e = 2 * i + 1, d = 2 * i + 2;',
        '        if (e < n && v[e] > v[maior]) maior = e;',
        '        if (d < n && v[d] > v[maior]) maior = d;',
        '        if (maior == i) return;',
        '        troca(&v[i], &v[maior]);',
        '        i = maior;',
        '    }',
        '}'],
    },
    curves: ['1', 'log n', 'n log n'],
    complexity: [['consultar máximo', 'O(1)', 'O(1)', 'O(1)'], ['inserir', 'O(1)', 'O(log n)', 'O(log n)'], ['remover máximo', 'O(log n)', 'O(log n)', 'O(log n)'], ['heapsort', 'O(n log n)', 'O(n log n)', 'O(n log n)']],
    note: 'Heapsort = montar o heap e remover o máximo n vezes. Ordena no próprio vetor, sem memória extra.',
    init: () => ({ a: [90, 70, 80, 30, 60, 50, 20].map(v => ({ v, id: uid++ })) }),
    ops: [
      { label: 'Inserir', arg: 'num', def: 85, auto: () => rnd(1, 99), primary: true, code: 'heap_insere', run(s, v, r) {
        if (s.a.length >= 15) { r.step(-1, 'Limite de 15 elementos nesta visualização.', { result: 'bad' }); return; }
        s.a.push({ v, id: uid++ });
        let i = s.a.length - 1;
        r.step(2, `Coloca ${v} na primeira posição livre: v[${i}].`, { on: [i] });
        while (i > 0) {
          const p = (i - 1) >> 1;
          r.step(8, `Pai de ${i} é ${p}: ${s.a[p].v} < ${s.a[i].v}?`, { on: [i], cmp: [p] });
          if (!(s.a[p].v < s.a[i].v)) break;
          [s.a[p], s.a[i]] = [s.a[i], s.a[p]];
          r.step(9, 'Sim: troca com o pai e sobe.', { on: [p] });
          i = p;
        }
        r.step(-1, `${v} parou em v[${i}]: subiu no máximo log₂ n níveis.`, { ok: [i], result: 'ok' });
      } },
      { label: 'Remover máximo', code: 'heap_remove_max', run(s, _, r) {
        if (!s.a.length) { r.step(1, 'Heap vazio.', { result: 'bad' }); return; }
        const mx = s.a[0].v;
        r.step(2, `O máximo é sempre v[0] = ${mx}.`, { bad: [0] });
        const last = s.a.pop();
        if (s.a.length) { s.a[0] = last; r.step(3, `O último (${last.v}) vai para a raiz. Agora precisa descer.`, { on: [0] }); }
        let i = 0; const n = s.a.length;
        while (n) {
          let m = i; const e = 2 * i + 1, d = 2 * i + 2;
          if (e < n && s.a[e].v > s.a[m].v) m = e;
          if (d < n && s.a[d].v > s.a[m].v) m = d;
          r.step(12, `Compara v[${i}] = ${s.a[i].v} com os filhos${e < n ? ' ' + s.a[e].v : ''}${d < n ? ' e ' + s.a[d].v : ''}.`, { on: [i], cmp: [e, d].filter(x => x < n) });
          if (m === i) break;
          [s.a[i], s.a[m]] = [s.a[m], s.a[i]];
          r.step(14, `Troca com o maior filho (${s.a[i].v}).`, { on: [m] });
          i = m;
        }
        r.step(-1, `Removeu ${mx}. Heap válido de novo.`, { result: 'ok' });
      } },
    ],
    render(f) {
      const a = f.state.a, hl = f.hl, W = 560;
      let edges = '', nodes = '', arr = '';
      a.forEach((it, i) => {
        const [x, y] = heapXY(i, W);
        if (i > 0) { const [px, py] = heapXY((i - 1) >> 1, W); const [p, q, rr, s2] = shorten(px, py, x, y, NR, NR); edges += S.line('he' + i, p, q, rr, s2); }
        const cls = (hl.ok || []).includes(i) ? 'ok' : (hl.bad || []).includes(i) ? 'bad' : (hl.on || []).includes(i) ? 'hl' : (hl.cmp || []).includes(i) ? 'visit' : '';
        nodes += S.circle('n' + it.id, x, y, NR, it.v, cls);
        arr += S.box('a' + it.id, 20 + i * 36, 262, 32, 28, it.v, cls, i);
      });
      return { svg: S.layer('e', edges) + S.layer('n', nodes) + S.text('vt', 20, 250, 'o mesmo heap no vetor', 'title') + S.layer('a', arr), w: W, h: 312 };
    },
  };

  registerUnit({
    id: 'arvores', num: 'IV', icon: '🌳', short: 'Árvores', title: 'Árvores',
    summary: 'ABB com inserção, busca, remoção e os quatro caminhamentos; AVL com rotações; heap e fila de prioridade.',
    theory: `
      <div><h3>Nomenclatura</h3><ul><li><b>Raiz</b>: o nó sem pai. <b>Folha</b>: nó sem filhos.</li><li><b>Altura</b>: maior caminho raiz → folha (vazia = −1).</li><li>Árvore binária cheia de altura h tem 2<sup>h+1</sup> − 1 nós, então a altura mínima é ≈ log₂ n.</li></ul></div>
      <div><h3>Caminhamentos</h3><p>Pré-ordem (raiz, esq, dir), em ordem (esq, raiz, dir), pós-ordem (esq, dir, raiz) e em nível (BFS com fila). Numa ABB, <b>em ordem sai ordenado</b>.</p></div>
      <div><h3>Remoção em ABB: 3 casos</h3><ul><li><b>Folha</b>: só remove.</li><li><b>1 filho</b>: o filho sobe.</li><li><b>2 filhos</b>: troca pelo sucessor (menor da direita) e remove o sucessor.</li></ul></div>`,
    modes: [abb, avl, heap],
    refs: [
      ['cormen', 'Cap. 6 (heaps e heapsort) e Cap. 12 (árvores binárias de busca).'],
      ['szwarcfiter', 'Capítulos de árvores, árvores binárias de busca e árvores balanceadas (AVL).'],
      ['goodrich', 'Capítulos de árvores, filas de prioridade e árvores AVL.'],
      ['feofiloff', 'Páginas sobre árvores binárias, árvores de busca e heapsort.'],
      ['usfca', 'Animações de AVL e heap para comparar com as daqui.'],
    ],
    exercises: [
      'Remova a raiz 50 da ABB inicial. Quem toma o lugar e por quê?',
      'Na AVL vazia, insira 30, 10, 20. Qual caso de rotação acontece?',
      'Em que posição do vetor fica o pai de v[9] num heap? E os filhos de v[3]?',
    ],
    links: [
      ['Teoria da unidade (README)', 'estruturas/04-arvores/README.md'],
      ['abb.c', 'estruturas/04-arvores/abb.c'],
      ['avl.c', 'estruturas/04-arvores/avl.c'],
      ['heap.c (com heapsort)', 'estruturas/04-arvores/heap.c'],
      ['Código do professor: ABP em C', 'material-do-professor/c/arvore-binaria-de-pesquisa'],
      ['Código do professor: árvore binária em Java', 'material-do-professor/java/arvbin'],
    ],
  });
})();
