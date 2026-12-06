/* Unidade V · Grafos */
'use strict';
(() => {
  const R = 20;
  // grafo de exemplo, não direcionado e ponderado
  const POS = [[70, 70], [210, 40], [350, 70], [70, 220], [210, 160], [350, 220], [500, 140], [500, 270]];
  const EDGES = [[0, 1, 4], [0, 3, 2], [1, 2, 6], [1, 4, 3], [3, 4, 1], [2, 5, 2], [4, 5, 7], [2, 6, 5], [5, 7, 3], [6, 7, 1]];
  const init = () => ({ V: POS.length, E: EDGES.map(e => [...e]) });
  const adj = (g, u) => g.E.filter(e => e[0] === u || e[1] === u).map(e => ({ v: e[0] === u ? e[1] : e[0], w: e[2] })).sort((a, b) => a.v - b.v);
  const ek = (u, v) => (u < v ? `${u}-${v}` : `${v}-${u}`);

  function draw(g, hl = {}, weights = false, label = null) {
    let edges = '', nodes = '';
    for (const [u, v, w] of g.E) {
      const [x1, y1] = POS[u], [x2, y2] = POS[v];
      const [a, b, c, d] = shorten(x1, y1, x2, y2, R, R);
      const k = ek(u, v);
      const cls = (hl.tree || []).includes(k) ? 'tree' : hl.edge === k ? 'hl' : hl.dimEdges ? 'dim' : '';
      edges += S.line('e' + k, a, b, c, d, cls);
      if (weights) edges += S.text('w' + k, (x1 + x2) / 2 + (y1 === y2 ? 0 : 9), (y1 + y2) / 2 - (y1 === y2 ? 9 : 0), w, 'wt');
    }
    for (let u = 0; u < g.V; u++) {
      const [x, y] = POS[u];
      const cls = hl.cur === u ? 'hl' : hl.nb === u ? 'visit' : (hl.closed || []).includes(u) ? 'done' : (hl.seen || []).includes(u) ? 'visit' : '';
      nodes += S.circle('v' + u, x, y, R, u, cls, label ? label(u) : '');
    }
    return { svg: S.layer('edges', edges) + S.layer('nodes', nodes), w: 570, h: 310 };
  }
  const listView = items => `[${items.join(', ')}]`;
  const distTable = (V, dist, cur, inf = '∞') =>
    `<table class="mini"><tr><th>v</th>${[...Array(V).keys()].map(v => `<th class="${v === cur ? 'on' : ''}">${v}</th>`).join('')}</tr>` +
    `<tr><th>dist</th>${dist.map((d, v) => `<td class="${v === cur ? 'on' : ''}">${d === Infinity ? inf : d}</td>`).join('')}</tr></table>`;

  const edgeOp = {
    label: 'Aresta u–v', args: [{ ph: 'u', def: 0 }, { ph: 'v', def: 5 }], code: null,
    run(g, [u, v], r) {
      if (u === v || u < 0 || v < 0 || u >= g.V || v >= g.V) { r.step(-1, `Vértices válidos: 0 a ${g.V - 1}, e diferentes.`, { result: 'bad' }); return; }
      const i = g.E.findIndex(e => ek(e[0], e[1]) === ek(u, v));
      if (i >= 0) { g.E.splice(i, 1); r.step(-1, `Removeu a aresta ${u}–${v}.`); }
      else { g.E.push([u, v, rnd(1, 9)]); r.step(-1, `Adicionou a aresta ${u}–${v}.`, { edge: ek(u, v) }); }
    },
  };
  const adjSide = g => `<span class="kv">lista de adjacência:</span> ` +
    [...Array(g.V).keys()].map(u => `<span class="kv"><b>${u}</b>: ${adj(g, u).map(a => a.v).join(' → ') || '∅'}</span>`).join('');

  const bfs = {
    name: 'Busca em largura (BFS)',
    intro: 'Explora por camadas usando uma fila: primeiro todos a 1 aresta da origem, depois os a 2, e assim por diante. Por isso dist[] sai com o menor número de arestas.',
    file: 'estruturas/05-grafos/grafo.c',
    code: {
      bfs: [
        'void bfs(const Grafo *g, int origem, int *dist) {',
        '    int *fila = malloc(g->V * sizeof *fila), ini = 0, fim = 0;',
        '    for (int v = 0; v < g->V; v++) dist[v] = -1;',
        '    dist[origem] = 0;',
        '    fila[fim++] = origem;',
        '    while (ini < fim) {',
        '        int u = fila[ini++];',
        '        for (Aresta *a = g->adj[u]; a; a = a->prox)',
        '            if (dist[a->destino] == -1) {',
        '                dist[a->destino] = dist[u] + 1;',
        '                fila[fim++] = a->destino;',
        '            }',
        '    }',
        '    free(fila);',
        '}'],
    },
    curves: ['n'],
    complexity: [['BFS (lista de adjacência)', 'O(V + E)', 'O(V + E)', 'O(V + E)'], ['BFS (matriz de adjacência)', 'O(V²)', 'O(V²)', 'O(V²)']],
    note: 'Cada vértice entra na fila uma vez e cada aresta é olhada duas vezes (uma de cada ponta).',
    init,
    ops: [
      { label: 'BFS a partir de', arg: 'num', ph: 'origem', def: 0, primary: true, code: 'bfs', run(g, o, r) {
        if (o < 0 || o >= g.V) { r.step(-1, `Origem entre 0 e ${g.V - 1}.`, { result: 'bad' }); return; }
        const dist = Array(g.V).fill(-1), q = [], tree = [], closed = [];
        const H = (x = {}) => ({ dist: [...dist], q: [...q], tree: [...tree], closed: [...closed], seen: dist.map((d, v) => (d >= 0 ? v : -1)), ...x });
        dist[o] = 0; q.push(o);
        r.step(4, `dist[${o}] = 0 e ${o} entra na fila.`, H({ cur: o }));
        while (q.length) {
          const u = q.shift();
          r.step(6, `Tira ${u} da fila (distância ${dist[u]}).`, H({ cur: u }));
          for (const { v } of adj(g, u)) {
            if (dist[v] === -1) {
              dist[v] = dist[u] + 1; q.push(v); tree.push(ek(u, v));
              r.step(10, `${v} ainda não foi visto: dist[${v}] = ${dist[v]}, entra na fila.`, H({ cur: u, nb: v, edge: ek(u, v) }));
            } else r.step(8, `${v} já foi visto: ignora.`, H({ cur: u, nb: v, edge: ek(u, v) }));
          }
          closed.push(u);
        }
        const un = dist.map((d, v) => (d < 0 ? v : null)).filter(x => x !== null);
        r.step(13, 'Fila vazia. As arestas azuis formam a árvore da BFS: o caminho mais curto (em nº de arestas) até cada vértice.' + (un.length ? ` Inalcançáveis: ${un.join(', ')}.` : ''), H({ result: 'ok' }));
      } },
      edgeOp,
    ],
    render: f => draw(f.state, f.hl, false, f.hl.dist ? u => (f.hl.dist[u] >= 0 ? 'd=' + f.hl.dist[u] : '') : null),
    side: f => (f.hl.dist ? `<span class="kv">fila: <b>${listView(f.hl.q)}</b></span>` + distTable(f.state.V, f.hl.dist.map(d => (d < 0 ? '−1' : d)), f.hl.cur) : adjSide(f.state)),
  };

  const dfs = {
    name: 'Busca em profundidade (DFS)',
    intro: 'Vai o mais fundo possível antes de voltar. A recursão faz o papel de uma pilha: quando um vértice não tem mais vizinhos novos, a chamada retorna e a busca recua.',
    file: 'estruturas/05-grafos/grafo.c',
    code: {
      dfs: [
        'static int dfs_rec(const Grafo *g, int u, bool *visitado, int *ordem, int k) {',
        '    visitado[u] = true;',
        '    ordem[k++] = u;',
        '    for (Aresta *a = g->adj[u]; a; a = a->prox)',
        '        if (!visitado[a->destino])',
        '            k = dfs_rec(g, a->destino, visitado, ordem, k);',
        '    return k;',
        '}'],
    },
    curves: ['n'],
    complexity: [['DFS (lista de adjacência)', 'O(V + E)', 'O(V + E)', 'O(V + E)']],
    note: 'Base para componentes conexas, detecção de ciclos e ordenação topológica.',
    init,
    ops: [
      { label: 'DFS a partir de', arg: 'num', ph: 'origem', def: 0, primary: true, code: 'dfs', run(g, o, r) {
        if (o < 0 || o >= g.V) { r.step(-1, `Origem entre 0 e ${g.V - 1}.`, { result: 'bad' }); return; }
        const vis = Array(g.V).fill(false), ordem = [], stack = [], tree = [], closed = [];
        const H = (x = {}) => ({ ordem: [...ordem], stack: [...stack], tree: [...tree], closed: [...closed], seen: vis.map((b, v) => (b ? v : -1)), ...x });
        const go = u => {
          vis[u] = true; ordem.push(u); stack.push(u);
          r.step(2, `Visita ${u}. Pilha de chamadas: ${listView(stack)}.`, H({ cur: u }));
          for (const { v } of adj(g, u)) {
            if (!vis[v]) {
              tree.push(ek(u, v));
              r.step(5, `${v} não visitado: desce para ele.`, H({ cur: u, nb: v, edge: ek(u, v) }));
              go(v);
              r.step(3, `Voltou para ${u}; continua olhando os vizinhos.`, H({ cur: u }));
            } else r.step(4, `${v} já visitado.`, H({ cur: u, nb: v, edge: ek(u, v) }));
          }
          stack.pop(); closed.push(u);
          r.step(6, `${u} não tem mais vizinhos novos: retorna.`, H({}));
        };
        go(o);
        r.step(-1, `Ordem de visita: ${ordem.join(' → ')}. As arestas azuis formam a árvore da DFS.`, H({ result: 'ok' }));
      } },
      edgeOp,
    ],
    render: f => draw(f.state, f.hl, false, f.hl.ordem ? u => { const i = f.hl.ordem.indexOf(u); return i >= 0 ? '#' + (i + 1) : ''; } : null),
    side: f => (f.hl.ordem ? `<span class="kv">pilha (recursão): <b>${listView(f.hl.stack)}</b></span><span class="kv">ordem: <b>${f.hl.ordem.join(' → ') || '—'}</b></span>` : adjSide(f.state)),
  };

  const dijkstra = {
    name: 'Dijkstra (menor caminho)',
    intro: 'Com pesos ≥ 0: a cada rodada fecha o vértice aberto com menor distância e "relaxa" as arestas dele, ou seja, tenta melhorar a distância dos vizinhos passando por ele.',
    file: 'estruturas/05-grafos/grafo.c',
    code: {
      dijkstra: [
        'void dijkstra(const Grafo *g, int origem, int *dist) {',
        '    bool *fechado = calloc(g->V, sizeof *fechado);',
        '    for (int v = 0; v < g->V; v++) dist[v] = INFINITO;',
        '    dist[origem] = 0;',
        '    for (int it = 0; it < g->V; it++) {',
        '        int u = -1;',
        '        for (int v = 0; v < g->V; v++)',
        '            if (!fechado[v] && (u == -1 || dist[v] < dist[u])) u = v;',
        '        if (u == -1 || dist[u] == INFINITO) break;',
        '        fechado[u] = true;',
        '        for (Aresta *a = g->adj[u]; a; a = a->prox)',
        '            if (dist[u] + a->peso < dist[a->destino])',
        '                dist[a->destino] = dist[u] + a->peso;',
        '    }',
        '    free(fechado);',
        '}'],
    },
    curves: ['n log n', 'n²'],
    complexity: [['Dijkstra com vetor (este)', 'O(V²)', 'O(V²)', 'O(V²)'], ['Dijkstra com heap', 'O((V+E) log V)', 'O((V+E) log V)', 'O((V+E) log V)']],
    note: 'Com aresta de peso negativo o Dijkstra pode errar; aí se usa Bellman-Ford.',
    init,
    ops: [
      { label: 'Dijkstra a partir de', arg: 'num', ph: 'origem', def: 0, primary: true, code: 'dijkstra', run(g, o, r) {
        if (o < 0 || o >= g.V) { r.step(-1, `Origem entre 0 e ${g.V - 1}.`, { result: 'bad' }); return; }
        const dist = Array(g.V).fill(Infinity), fech = Array(g.V).fill(false), pai = Array(g.V).fill(-1);
        const tree = () => pai.map((p, v) => (p >= 0 ? ek(p, v) : null)).filter(Boolean);
        const H = (x = {}) => ({ dist: [...dist], closed: fech.map((b, v) => (b ? v : -1)), tree: tree(), ...x });
        dist[o] = 0;
        r.step(3, `Todas as distâncias começam em ∞, menos dist[${o}] = 0.`, H({ cur: o }));
        for (let it = 0; it < g.V; it++) {
          let u = -1;
          for (let v = 0; v < g.V; v++) if (!fech[v] && (u === -1 || dist[v] < dist[u])) u = v;
          if (u === -1 || dist[u] === Infinity) { r.step(8, 'Os que sobraram são inalcançáveis.', H()); break; }
          fech[u] = true;
          r.step(9, `Fecha ${u}: é o aberto com menor distância (${dist[u]}). Essa distância não muda mais.`, H({ cur: u }));
          for (const { v, w } of adj(g, u)) {
            if (fech[v]) continue;
            if (dist[u] + w < dist[v]) {
              const old = dist[v];
              dist[v] = dist[u] + w; pai[v] = u;
              r.step(12, `Relaxa ${u}–${v}: ${dist[u]} + ${w} = ${dist[v]} < ${old === Infinity ? '∞' : old}. Melhorou!`, H({ cur: u, nb: v, edge: ek(u, v) }));
            } else r.step(11, `${u}–${v}: ${dist[u]} + ${w} = ${dist[u] + w} não melhora ${dist[v]}.`, H({ cur: u, nb: v, edge: ek(u, v) }));
          }
        }
        r.step(14, 'Pronto. As arestas azuis formam a árvore de menores caminhos a partir da origem.', H({ result: 'ok' }));
      } },
      edgeOp,
    ],
    render: f => draw(f.state, f.hl, true, f.hl.dist ? u => (f.hl.dist[u] === Infinity ? '∞' : 'd=' + f.hl.dist[u]) : null),
    side: f => (f.hl.dist ? distTable(f.state.V, f.hl.dist, f.hl.cur) : adjSide(f.state)),
  };


  /* ---------- Matriz × lista de adjacência ---------- */
  const MX = 610, MY = 46, MC = 26;
  const cell = (k, x, y, w, h, label, cls) => `<g data-k="${k}" class="box ${cls}" transform="translate(${x},${y})"><rect width="${w}" height="${h}" rx="3"></rect><text x="${w / 2}" y="${h / 2 + 1}" class="lbl">${label}</text></g>`;
  function drawRep(g, hl) {
    const base = draw(g, { cur: hl.u, nb: hl.v, edge: hl.edge, seen: hl.found || [] });
    let m = S.text('mt', MX - 14, 22, 'matriz de adjacência', 'title');
    for (let i = 0; i < g.V; i++) {
      m += S.text('mr' + i, MX - 10, MY + i * MC + MC / 2 + 4, i, 'small');
      m += S.text('mc' + i, MX + i * MC + MC / 2, MY - 7, i, 'small');
      for (let j = 0; j < g.V; j++) {
        const on = g.E.some(e => ek(e[0], e[1]) === ek(i, j));
        const hot = hl.mrow === i && (hl.mcol === j || (hl.mdone != null && j <= hl.mdone));
        const cls = hot ? (on ? 'ok' : 'hl') : on ? '' : 'zero';
        m += cell(`m${i}_${j}`, MX + j * MC, MY + i * MC, MC - 3, MC - 3, on ? 1 : 0, cls);
      }
    }
    const LY = MY + g.V * MC + 40;
    m += S.text('lt', MX - 14, LY - 12, 'lista de adjacência', 'title');
    for (let u = 0; u < g.V; u++) {
      m += S.text('lr' + u, MX - 10, LY + u * 25 + 14, u, 'small');
      adj(g, u).forEach((a, i) => {
        const hot = hl.lrow === u && i <= hl.ldone;
        if (i) m += S.arrow(`la${u}_${i}`, MX + i * 34 - 8, LY + u * 25 + 10, MX + i * 34 - 1, LY + u * 25 + 10);
        m += cell(`l${u}_${a.v}`, MX + i * 34, LY + u * 25, 24, 21, a.v, hot ? (i === hl.ldone && hl.lhit ? 'ok' : 'hl') : '');
      });
    }
    return { svg: base.svg + S.layer('mat', m), w: MX + g.V * MC + 16, h: LY + g.V * 25 + 6 };
  }
  const repr = {
    name: 'Matriz × lista',
    intro: 'O mesmo grafo guardado de dois jeitos. A matriz responde "existe a aresta u–v?" num acesso só, mas para listar os vizinhos precisa varrer a linha inteira. A lista faz o contrário.',
    file: 'estruturas/05-grafos/grafo.c',
    code: {
      tem_aresta: [
        '/* lista de adjacência (como no grafo.c) */',
        'bool grafo_tem_aresta(const Grafo *g, int u, int v) {',
        '    for (Aresta *a = g->adj[u]; a; a = a->prox) if (a->destino == v) return true;',
        '    return false;',
        '}',
        '/* matriz de adjacência, para comparar */',
        'bool mat_tem_aresta(int **m, int u, int v) {',
        '    return m[u][v];',
        '}'],
      vizinhos: [
        '/* matriz: olha a linha inteira, O(V) */',
        'for (int v = 0; v < V; v++)',
        '    if (m[u][v]) visita(v);',
        '/* lista: só os vizinhos de verdade, O(grau(u)) */',
        'for (Aresta *a = g->adj[u]; a; a = a->prox)',
        '    visita(a->destino);'],
    },
    curves: ['1', 'n', 'n²'],
    complexity: [['memória (matriz)', 'O(V²)', 'O(V²)', 'O(V²)'], ['memória (lista)', 'O(V + E)', 'O(V + E)', 'O(V + E)'], ['existe u–v? (matriz)', 'O(1)', 'O(1)', 'O(1)'], ['existe u–v? (lista)', 'O(1)', 'O(grau)', 'O(grau)'], ['vizinhos de u (matriz)', 'O(V)', 'O(V)', 'O(V)'], ['vizinhos de u (lista)', 'O(grau)', 'O(grau)', 'O(grau)']],
    note: 'Num grafo esparso (E perto de V) a matriz é quase toda zero. Por isso o repo usa lista; a matriz compensa em grafos densos ou pequenos.',
    init,
    ops: [
      { label: 'Vizinhos de', arg: 'num', ph: 'u', def: 4, primary: true, code: 'vizinhos', run(g, u, r) {
        if (u < 0 || u >= g.V) { r.step(-1, `u entre 0 e ${g.V - 1}.`, { result: 'bad' }); return; }
        const found = [];
        let mc = 0;
        for (let v = 0; v < g.V; v++) {
          mc++;
          const on = g.E.some(e => ek(e[0], e[1]) === ek(u, v));
          if (on) found.push(v);
          r.step(on ? 2 : 1, `Matriz: m[${u}][${v}] = ${on ? 1 : 0}${on ? `, ${v} é vizinho` : ''}. ${mc} de ${g.V} posições olhadas.`, { u, mrow: u, mcol: v, mdone: v, found: [...found], edge: on ? ek(u, v) : null, cnt: { m: mc, l: 0 } });
        }
        const L = adj(g, u);
        L.forEach((a, i) => r.step(5, `Lista: ${a.v} é vizinho. ${i + 1} de ${L.length} nós percorridos.`, { u, mrow: u, mdone: g.V - 1, lrow: u, ldone: i, lhit: true, found, edge: ek(u, a.v), cnt: { m: mc, l: i + 1 } }));
        r.step(-1, `Vizinhos de ${u}: ${found.join(', ') || 'nenhum'}. A matriz olhou ${g.V} posições; a lista, só ${L.length}.`, { u, found, mrow: u, mdone: g.V - 1, lrow: u, ldone: L.length - 1, cnt: { m: mc, l: L.length }, result: 'ok' });
      } },
      { label: 'Existe aresta?', args: [{ ph: 'u', def: 2 }, { ph: 'v', def: 7 }], code: 'tem_aresta', run(g, [u, v], r) {
        if (u < 0 || v < 0 || u >= g.V || v >= g.V) { r.step(-1, `Vértices entre 0 e ${g.V - 1}.`, { result: 'bad' }); return; }
        const on = g.E.some(e => ek(e[0], e[1]) === ek(u, v));
        r.step(7, `Matriz: um acesso, m[${u}][${v}] = ${on ? 1 : 0}.`, { u, v, mrow: u, mcol: v, cnt: { m: 1, l: 0 } });
        const L = adj(g, u);
        let k = 0;
        for (let i = 0; i < L.length; i++) {
          k++;
          const hit = L[i].v === v;
          r.step(2, `Lista: o nó ${L[i].v} ${hit ? 'é' : 'não é'} o ${v}.`, { u, v, mrow: u, mcol: v, lrow: u, ldone: i, lhit: hit, cnt: { m: 1, l: k } });
          if (hit) break;
        }
        r.step(on ? 2 : 3, `${on ? 'Existe' : 'Não existe'}. Matriz: 1 acesso. Lista: ${k} nó(s) visitado(s).`, { u, v, mrow: u, mcol: v, lrow: u, ldone: k - 1, lhit: on, cnt: { m: 1, l: k }, result: on ? 'ok' : 'bad' });
      } },
      edgeOp,
    ],
    render: f => drawRep(f.state, f.hl),
    side: f => (f.hl.cnt ? `<span class="kv">acessos na matriz <b>${f.hl.cnt.m}</b></span><span class="kv">nós da lista <b>${f.hl.cnt.l}</b></span><span class="kv">V, E <b>${f.state.V}, ${f.state.E.length}</b></span>` : `<span class="kv">células da matriz <b>${f.state.V * f.state.V}</b></span><span class="kv">nós da lista (2E) <b>${2 * f.state.E.length}</b></span>`),
  };

  /* ---------- Ordenação topológica (Kahn) ---------- */
  const DPOS = [[70, 60], [70, 230], [240, 60], [240, 230], [400, 145], [400, 40], [550, 145]];
  const DNAME = ['Prog. I', 'Discreta', 'Estr. Dados', 'Lógica', 'Grafos', 'Banco Dados', 'Compiladores'];
  const DEDGES = [[0, 2], [2, 4], [1, 4], [1, 3], [3, 6], [4, 6], [2, 5]];
  function drawDag(g, hl) {
    let edges = '', nodes = '';
    for (const [u, v] of g.E) {
      const [x1, y1] = DPOS[u], [x2, y2] = DPOS[v];
      const [a, b, c, d] = shorten(x1, y1, x2, y2, R, R + 3);
      const k = `${u}>${v}`;
      edges += S.arrow('d' + k, a, b, c, d, hl.edge === k ? 'hl' : (hl.done || []).includes(u) ? 'dim' : '');
    }
    for (let u = 0; u < g.V; u++) {
      const [x, y] = DPOS[u];
      const cls = hl.cur === u ? 'hl' : (hl.done || []).includes(u) ? 'done' : (hl.q || []).includes(u) ? 'visit' : (hl.left || []).includes(u) ? 'cyc' : '';
      const sub = hl.grau ? `${DNAME[u]} · g=${hl.grau[u]}` : DNAME[u];
      nodes += S.circle('v' + u, x, y, R, u, cls, sub);
    }
    return { svg: S.layer('edges', edges) + S.layer('nodes', nodes), w: 620, h: 270 };
  }
  const topo = {
    name: 'Ordenação topológica',
    intro: 'Num grafo dirigido sem ciclos (DAG), põe os vértices numa ordem em que toda aresta u→v tem u antes de v. Pense em pré-requisitos: não dá para cursar Grafos antes de Estrutura de Dados.',
    file: 'estruturas/05-grafos/grafo.c',
    code: {
      ordenacao_topologica: [
        'bool ordenacao_topologica(const Grafo *g, int *ordem) {',
        '    int *grau_ent = calloc((size_t)g->V, sizeof *grau_ent);',
        '    int *fila = malloc((size_t)g->V * sizeof *fila), ini = 0, fim = 0, k = 0;',
        '    for (int u = 0; u < g->V; u++)',
        '        for (Aresta *a = g->adj[u]; a; a = a->prox) grau_ent[a->destino]++;',
        '    for (int v = 0; v < g->V; v++) if (!grau_ent[v]) fila[fim++] = v;',
        '    while (ini < fim) {',
        '        int u = fila[ini++];',
        '        ordem[k++] = u;',
        '        for (Aresta *a = g->adj[u]; a; a = a->prox)',
        '            if (--grau_ent[a->destino] == 0) fila[fim++] = a->destino;',
        '    }',
        '    free(grau_ent);',
        '    free(fila);',
        '    return k == g->V;     /* sobrou vértice => existe ciclo */',
        '}'],
    },
    curves: ['n'],
    complexity: [['ordenação topológica (Kahn)', 'O(V + E)', 'O(V + E)', 'O(V + E)']],
    note: 'Algoritmo de Kahn: g é o grau de entrada, quantos pré-requisitos ainda faltam. Crie a aresta 6→2 e rode de novo para ver o ciclo travar a fila.',
    init: () => ({ V: DPOS.length, E: DEDGES.map(e => [...e]) }),
    ops: [
      { label: 'Ordenar', primary: true, code: 'ordenacao_topologica', run(g, _, r) {
        const out = u => g.E.filter(e => e[0] === u).map(e => e[1]).sort((a, b) => a - b);
        const grau = Array(g.V).fill(0), q = [], ordem = [];
        const H = (x = {}) => ({ grau: [...grau], q: [...q], ordem: [...ordem], done: [...ordem], ...x });
        for (const [, v] of g.E) grau[v]++;
        r.step(4, `Conta o grau de entrada de cada vértice: ${grau.join(', ')}.`, H());
        for (let v = 0; v < g.V; v++) if (!grau[v]) q.push(v);
        r.step(5, `Sem pré-requisito (g = 0): ${q.join(', ') || 'nenhum'}. Entram na fila.`, H());
        while (q.length) {
          const u = q.shift(); ordem.push(u);
          r.step(8, `Tira ${u} (${DNAME[u]}) da fila e põe na ordem.`, H({ cur: u }));
          for (const v of out(u)) {
            grau[v]--;
            if (grau[v] === 0) { q.push(v); r.step(10, `${u}→${v}: g[${v}] cai para 0. Todos os pré-requisitos de ${DNAME[v]} já saíram: entra na fila.`, H({ cur: u, edge: `${u}>${v}` })); }
            else r.step(10, `${u}→${v}: g[${v}] cai para ${grau[v]}. Ainda falta pré-requisito.`, H({ cur: u, edge: `${u}>${v}` }));
          }
        }
        if (ordem.length === g.V) r.step(14, `Ordem: ${ordem.join(' → ')}. Toda seta aponta para frente nessa sequência.`, H({ result: 'ok' }));
        else {
          const left = [...Array(g.V).keys()].filter(v => !ordem.includes(v));
          r.step(14, `A fila esvaziou e ${left.join(', ')} ficaram de fora: estão num ciclo ou dependem de quem está. Não existe ordem topológica.`, H({ left, result: 'bad' }));
        }
      } },
      { label: 'Aresta u→v', args: [{ ph: 'u', def: 6 }, { ph: 'v', def: 2 }], code: null, run(g, [u, v], r) {
        if (u === v || u < 0 || v < 0 || u >= g.V || v >= g.V) { r.step(-1, `Vértices válidos: 0 a ${g.V - 1}, e diferentes.`, { result: 'bad' }); return; }
        const i = g.E.findIndex(e => e[0] === u && e[1] === v);
        if (i >= 0) { g.E.splice(i, 1); r.step(-1, `Removeu ${u}→${v}.`); }
        else { g.E.push([u, v]); r.step(-1, `Adicionou ${u}→${v}. Rode a ordenação de novo.`, { edge: `${u}>${v}` }); }
      } },
    ],
    render: f => drawDag(f.state, f.hl),
    side: f => (f.hl.grau ? `<span class="kv">fila <b>${listView(f.hl.q)}</b></span><span class="kv">ordem <b>${f.hl.ordem.join(' → ') || '—'}</b></span>` : `<span class="kv">arestas <b>${f.state.E.map(([u, v]) => u + '→' + v).join(' ')}</b></span>`),
  };

  registerUnit({
    id: 'grafos', num: 'V', icon: '🕸️', short: 'Grafos', title: 'Grafos',
    summary: 'Matriz e lista de adjacência, buscas em largura e profundidade, menor caminho com Dijkstra e ordenação topológica.',
    theory: `
      <div><h3>Conceitos</h3><p>G = (V, E): vértices e arestas. Pode ser <b>direcionado</b> ou não, <b>ponderado</b> ou não. Grau, caminho, ciclo, grafo conexo, componente conexa, DAG.</p></div>
      <div><h3>Matriz × lista</h3><p><b>Matriz</b> de adjacência: O(V²) de memória, testa aresta em O(1). <b>Lista</b> de adjacência: O(V + E), melhor para grafos esparsos, o caso comum. O repo usa lista. Compare as duas no primeiro modo.</p></div>
      <div><h3>Fila ou pilha?</h3><p>A mesma busca vira <b>BFS</b> com fila (camadas, menor nº de arestas) e <b>DFS</b> com pilha ou recursão (vai fundo). É a ligação direta com a Unidade III.</p></div>`,
    modes: [repr, bfs, dfs, dijkstra, topo],
    refs: [
      ['cormen', 'Cap. 22 (representações, BFS, DFS e ordenação topológica) e Seção 24.3 (Dijkstra).'],
      ['sedgewick', 'Cap. 4 (grafos não direcionados, dirigidos e caminhos mínimos).'],
      ['ziviani', 'Capítulo de algoritmos em grafos.'],
      ['visualgo', 'Animações de percurso em grafos e de caminhos mínimos.'],
    ],
    exercises: [
      'Rode a BFS e a DFS a partir do mesmo vértice. Por que as árvores (arestas azuis) são diferentes?',
      'Remova a aresta 4–5 e a 2–5 e rode a BFS de 0. Quais vértices continuam alcançáveis?',
      'No Dijkstra de 0, por que o vértice 3 é fechado antes do 1?',
      'Na ordenação topológica, crie a aresta 6→2. Que ciclo apareceu e por que a fila trava?',
    ],
    links: [
      ['Teoria da unidade (README)', 'estruturas/05-grafos/README.md'],
      ['grafo.c: BFS, DFS, componentes, topológica, Dijkstra', 'estruturas/05-grafos/grafo.c'],
      ['grafo.h', 'estruturas/05-grafos/grafo.h'],
    ],
  });
})();
