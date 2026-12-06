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

  registerUnit({
    id: 'grafos', num: 'V', icon: '🕸️', short: 'Grafos', title: 'Grafos',
    summary: 'Representação por lista de adjacência, buscas em largura e profundidade e menor caminho com Dijkstra.',
    theory: `
      <div><h3>Conceitos</h3><p>G = (V, E): vértices e arestas. Pode ser <b>direcionado</b> ou não, <b>ponderado</b> ou não. Grau, caminho, ciclo, grafo conexo, componente conexa, DAG.</p></div>
      <div><h3>Matriz × lista</h3><p><b>Matriz</b> de adjacência: O(V²) de memória, testa aresta em O(1). <b>Lista</b> de adjacência: O(V + E), melhor para grafos esparsos, o caso comum. O repo usa lista.</p></div>
      <div><h3>Fila ou pilha?</h3><p>A mesma busca vira <b>BFS</b> com fila (camadas, menor nº de arestas) e <b>DFS</b> com pilha ou recursão (vai fundo). É a ligação direta com a Unidade III.</p></div>`,
    modes: [bfs, dfs, dijkstra],
    exercises: [
      'Rode a BFS e a DFS a partir do mesmo vértice. Por que as árvores (arestas azuis) são diferentes?',
      'Remova a aresta 4–5 e a 2–5 e rode a BFS de 0. Quais vértices continuam alcançáveis?',
      'No Dijkstra de 0, por que o vértice 3 é fechado antes do 1?',
    ],
    links: [
      ['Teoria da unidade (README)', 'estruturas/05-grafos/README.md'],
      ['grafo.c: BFS, DFS, componentes, topológica, Dijkstra', 'estruturas/05-grafos/grafo.c'],
      ['grafo.h', 'estruturas/05-grafos/grafo.h'],
    ],
  });
})();
