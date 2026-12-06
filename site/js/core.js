/* Núcleo do visualizador: registro de unidades, gravação de passos,
 * player, painel de código, desenho em SVG com transições e gráfico Big-O.
 * JavaScript puro, sem dependências: abre direto pelo arquivo ou pelo Pages. */
'use strict';

const REPO = 'https://github.com/dantaswebdev/Estrutura-de-Dados/blob/master/';
const UNITS = [];
function registerUnit(u) { UNITS.push(u); }

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clone = o => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
const $ = (sel, root = document) => root.querySelector(sel);
const h = (tag, attrs = {}, html = '') => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
};

/* ---------- Gravação de passos ----------
 * Cada operação roda de verdade sobre o estado e, a cada linha relevante,
 * tira uma "foto" do estado + linha do código + mensagem + destaques. */
class Rec {
  constructor(state, code) { this.s = state; this.code = code; this.frames = []; }
  step(line, msg, hl = {}) {
    this.frames.push({ state: clone(this.s), code: this.code, line, msg, hl: clone(hl) });
    return this;
  }
}

/* ---------- Desenho SVG com transição ----------
 * render() devolve uma string SVG. Elementos com data-k são "os mesmos" entre
 * passos: seus atributos numéricos são interpolados, então nós deslizam. */
const SVGNS = 'http://www.w3.org/2000/svg';
const TWEEN = ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'width', 'height', 'transform', 'd', 'points', 'viewBox'];
const NUM = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;

function tweenAttr(el, name, from, to, t) {
  const a = from.match(NUM), b = to.match(NUM);
  if (!a || !b || a.length !== b.length || from.replace(NUM, '#') !== to.replace(NUM, '#')) { el.setAttribute(name, to); return false; }
  let i = 0;
  el.setAttribute(name, to.replace(NUM, () => { const v = +a[i] + (+b[i] - +a[i]) * t; i++; return v.toFixed(2); }));
  return true;
}

function patchSVG(svg, markup, dur) {
  const tmp = document.createElementNS(SVGNS, 'svg');
  tmp.innerHTML = markup;
  const anims = [];
  patchChildren(svg, tmp, anims);
  const vb = tmp.getAttribute('viewBox');
  if (anims.length && dur > 0) {
    const t0 = performance.now();
    const ease = x => 1 - Math.pow(1 - x, 3);
    if (svg._raf) cancelAnimationFrame(svg._raf);
    const tick = now => {
      const t = Math.min(1, (now - t0) / dur), e = ease(t);
      for (const [el, name, from, to] of anims) tweenAttr(el, name, from, to, e);
      if (t < 1) svg._raf = requestAnimationFrame(tick);
    };
    svg._raf = requestAnimationFrame(tick);
  } else for (const [el, name, , to] of anims) el.setAttribute(name, to);
  return vb;
}

function patchChildren(cur, next, anims) {
  const old = new Map();
  for (const c of [...cur.children]) if (c.dataset && c.dataset.k) old.set(c.dataset.k, c); else c.remove();
  const keep = new Set();
  for (const n of [...next.children]) {
    const k = n.dataset && n.dataset.k;
    const o = k && old.get(k);
    if (o && o.tagName === n.tagName) {
      keep.add(k);
      for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
      for (const a of [...n.attributes]) {
        const prev = o.getAttribute(a.name);
        if (prev === a.value) continue;
        if (TWEEN.includes(a.name) && prev !== null) anims.push([o, a.name, prev, a.value]);
        else o.setAttribute(a.name, a.value);
      }
      if (n.hasAttribute('data-layer')) patchChildren(o, n, anims);
      else if (o.innerHTML !== n.innerHTML) o.innerHTML = n.innerHTML;
    } else {
      if (n.classList) n.classList.add('enter');
      cur.appendChild(n);
    }
  }
  for (const [k, o] of old) if (!keep.has(k)) {
    o.removeAttribute('data-k');
    o.classList.add('exit');
    setTimeout(() => o.remove(), 260);
  }
}

/* Primitivas de desenho */
const S = {
  box(k, x, y, w, ht, label, cls = '', sub = '') {
    return `<g data-k="${k}" class="box ${cls}" transform="translate(${x},${y})">` +
      `<rect width="${w}" height="${ht}" rx="7"></rect>` +
      `<text x="${w / 2}" y="${ht / 2 + 1}" class="lbl">${esc(label)}</text>` +
      (sub !== '' ? `<text x="${w / 2}" y="${ht + 15}" class="sub">${esc(sub)}</text>` : '') + `</g>`;
  },
  circle(k, x, y, r, label, cls = '', sub = '') {
    return `<g data-k="${k}" class="circ ${cls}" transform="translate(${x},${y})">` +
      `<circle r="${r}"></circle><text y="1" class="lbl">${esc(label)}</text>` +
      (sub !== '' ? `<text y="${r + 15}" class="sub">${esc(sub)}</text>` : '') + `</g>`;
  },
  arrow(k, x1, y1, x2, y2, cls = '') {
    return `<line data-k="${k}" class="arrow ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"></line>`;
  },
  line(k, x1, y1, x2, y2, cls = '') {
    return `<line data-k="${k}" class="edge ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>`;
  },
  path(k, d, cls = '', marker = true) {
    return `<path data-k="${k}" class="arrow ${cls}" d="${d}" ${marker ? 'marker-end="url(#ah)"' : ''}></path>`;
  },
  text(k, x, y, t, cls = '') {
    return `<text data-k="${k}" class="${cls}" x="${x}" y="${y}">${esc(t)}</text>`;
  },
  tag(k, x, y, t, cls = 'ptr') { // rótulo de ponteiro (ex.: "topo", "início")
    return `<g data-k="${k}" class="${cls}" transform="translate(${x},${y})"><text y="0">${esc(t)}</text></g>`;
  },
  layer(k, inner) { return `<g data-k="${k}" data-layer="1">${inner}</g>`; },
};
// encurta um segmento para não entrar nos círculos
function shorten(x1, y1, x2, y2, r1, r2) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  return [x1 + dx / L * r1, y1 + dy / L * r1, x2 - dx / L * r2, y2 - dy / L * r2];
}

/* ---------- Gráfico Big-O ---------- */
const CURVES = {
  '1': { f: () => 1, label: 'O(1)' },
  'log n': { f: n => Math.log2(Math.max(n, 1)), label: 'O(log n)' },
  'n': { f: n => n, label: 'O(n)' },
  'n log n': { f: n => n * Math.log2(Math.max(n, 1)), label: 'O(n log n)' },
  'n²': { f: n => n * n, label: 'O(n²)' },
  '2ⁿ': { f: n => Math.pow(2, n), label: 'O(2ⁿ)' },
};
const CURVE_ORDER = Object.keys(CURVES);

function bigOChart(container, highlight = [], startN = 16) {
  container.innerHTML = '';
  container.classList.add('bigo');
  const W = Math.round(Math.max(340, Math.min(520, container.clientWidth || 520))), H = Math.round(W / 2), P = { l: 40, r: 10, t: 12, b: 30 };
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Crescimento das funções de complexidade');
  const ctrl = h('div', { class: 'bigo-ctrl' });
  ctrl.innerHTML = `<label>n = <b>${startN}</b> <input type="range" min="4" max="64" value="${startN}"></label>`;
  const table = h('div', { class: 'bigo-table' });
  container.append(svg, ctrl, table);
  const input = $('input', ctrl), out = $('b', ctrl);
  const draw = () => {
    const N = +input.value; out.textContent = N;
    const ymax = N * N; // escala fixa em n² para a comparação ficar honesta
    const X = n => P.l + (n - 1) / (N - 1) * (W - P.l - P.r);
    const Y = v => H - P.b - Math.min(v, ymax) / ymax * (H - P.t - P.b);
    let s = `<line class="axis" x1="${P.l}" y1="${H - P.b}" x2="${W - P.r}" y2="${H - P.b}"/>` +
      `<line class="axis" x1="${P.l}" y1="${P.t}" x2="${P.l}" y2="${H - P.b}"/>` +
      `<text class="axis-l" x="${W - P.r}" y="${H - 8}" text-anchor="end">n (tamanho da entrada)</text>` +
      `<text class="axis-l" x="${P.l - 6}" y="${P.t + 8}" text-anchor="end">${ymax}</text>` +
      `<text class="axis-l" x="${P.l - 6}" y="${H - P.b}" text-anchor="end">0</text>`;
    const labels = [];
    CURVE_ORDER.forEach((key, i) => {
      const c = CURVES[key];
      let d = '', lastX = 0, lastY = 0;
      for (let n = 1; n <= N; n += 0.25) {
        const v = c.f(n);
        lastX = X(n); lastY = Y(v);
        d += (d ? 'L' : 'M') + lastX.toFixed(1) + ',' + lastY.toFixed(1);
        if (v > ymax) break;
      }
      const on = !highlight.length || highlight.includes(key);
      s += `<path class="curve c${i} ${on ? 'on' : 'off'}" d="${d}"/>`;
      labels.push({ i, on, x: Math.min(lastX + 4, W - 74), y: Math.max(lastY - 4, P.t + 10), t: c.label });
    });
    // afasta rótulos que ficariam sobrepostos (as curvas lentas se amontoam embaixo)
    labels.sort((a, b) => b.y - a.y);
    for (let j = 1; j < labels.length; j++) {
      const a = labels[j - 1], b = labels[j];
      if (Math.abs(a.x - b.x) < 60 && a.y - b.y < 13) b.y = a.y - 13;
    }
    for (const l of labels) s += `<text class="curve-l c${l.i} ${l.on ? 'on' : 'off'}" x="${l.x}" y="${l.y}">${l.t}</text>`;
    svg.innerHTML = s;
    table.innerHTML = '<table><tr><th>Ordem</th><th>passos com n = ' + N + '</th></tr>' +
      CURVE_ORDER.map((k, i) => {
        const v = CURVES[k].f(N);
        const on = !highlight.length || highlight.includes(k);
        return `<tr class="${on ? '' : 'dim'}"><td><span class="dot c${i}"></span>${CURVES[k].label}</td><td>${v > 1e9 ? v.toExponential(1) : Math.round(v).toLocaleString('pt-BR')}</td></tr>`;
      }).join('') + '</table>';
  };
  input.addEventListener('input', draw);
  draw();
}

/* ---------- Componente de visualização (um "modo" de uma unidade) ----------
 * mode = { name, intro, code:{op:[linhas]}, file, init(), ops:[{label, arg, run(state, v, rec)}],
 *          render(frame) -> {svg, w, h}, side(frame) -> html opcional, presets:[{label, run(state)}] } */
function mountMode(root, mode) {
  root.innerHTML = `
    <div class="ws">
      <div class="ws-main">
        <div class="ops" role="toolbar" aria-label="Operações"></div>
        <div class="stage"><svg class="viz" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid meet"></svg></div>
        <div class="msg" aria-live="polite"></div>
        <div class="player">
          <button data-a="first" title="Primeiro passo" aria-label="Primeiro passo">⏮</button>
          <button data-a="prev" title="Passo anterior (←)" aria-label="Passo anterior">◀</button>
          <button data-a="play" class="play" title="Tocar ou pausar (espaço)" aria-label="Tocar ou pausar">▶</button>
          <button data-a="next" title="Próximo passo (→)" aria-label="Próximo passo">▶︎|</button>
          <button data-a="last" title="Último passo" aria-label="Último passo">⏭</button>
          <span class="count"></span>
          <label class="speed">Velocidade <input type="range" min="1" max="5" value="3"></label>
        </div>
      </div>
      <aside class="ws-side">
        <div class="code">
          <div class="code-head"><span class="code-title"></span><a class="code-file" target="_blank" rel="noopener"></a></div>
          <pre></pre>
        </div>
        <div class="vars"><h3>Variáveis</h3><div class="side"></div></div>
      </aside>
    </div>`;
  const svg = $('svg.viz', root), pre = $('.code pre', root), msg = $('.msg', root), side = $('.side', root);
  const opsDiv = $('.ops', root), count = $('.count', root), playBtn = $('[data-a=play]', root);
  const speed = $('.speed input', root);
  svg.innerHTML = '';
  let state = mode.init();
  let frames = [{ state: clone(state), code: null, line: -1, msg: mode.start || 'Escolha uma operação acima do quadro.', hl: {} }];
  let idx = 0, timer = null, busy = false;
  const defs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="ahead"/></marker></defs>`;

  const delay = () => [1400, 1000, 700, 420, 220][speed.value - 1];
  function show(i, animate = true) {
    idx = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[idx];
    const r = mode.render(f);
    const vb = patchSVG(svg, S.layer('defs', defs) + r.svg, animate ? Math.min(380, delay() * 0.7) : 0);
    svg.setAttribute('viewBox', `0 0 ${r.w || 600} ${r.h || 260}`);
    // abaixo disso os rótulos ficam ilegíveis: o quadro rola de lado em vez de encolher
    svg.style.minWidth = Math.round((r.w || 600) * 0.72) + 'px';
    if (f.code && mode.code[f.code]) {
      $('.code-title', root).textContent = f.code;
      pre.innerHTML = mode.code[f.code].map((l, n) => `<span class="ln${n === f.line ? ' on' : ''}">${esc(l) || ' '}</span>`).join('');
      // rola só a listagem, nunca a página (no celular o scrollIntoView puxava a tela)
      const on = $('.ln.on', pre);
      if (on) {
        const top = on.offsetTop - pre.offsetTop, h = pre.clientHeight;
        if (top < pre.scrollTop || top + on.offsetHeight > pre.scrollTop + h) pre.scrollTop = Math.max(0, top - h / 3);
      }
    } else if (!f.code) {
      $('.code-title', root).textContent = 'código C';
      pre.innerHTML = '<span class="ln muted">// o código da operação aparece aqui,</span><span class="ln muted">// com a linha em execução destacada</span>';
    }
    const fileA = $('.code-file', root);
    if (mode.file) { fileA.href = REPO + mode.file; fileA.textContent = 'abrir ' + mode.file.split('/').pop(); }
    msg.innerHTML = f.msg || '';
    msg.className = 'msg' + (f.hl.result === 'ok' ? ' ok' : f.hl.result === 'bad' ? ' bad' : '');
    side.innerHTML = mode.side ? mode.side(f) : '';
    count.textContent = frames.length > 1 ? `Passo ${idx + 1} de ${frames.length}` : '';
    if (idx === frames.length - 1) stop();
  }
  function stop() { clearTimeout(timer); timer = null; playBtn.textContent = '▶'; }
  function play() {
    if (idx >= frames.length - 1) show(0);
    playBtn.textContent = '⏸';
    const tick = () => { if (idx < frames.length - 1) { show(idx + 1); timer = setTimeout(tick, delay()); } else stop(); };
    timer = setTimeout(tick, delay() * 0.5);
  }
  function runOp(op, arg) {
    stop();
    // o estado de partida é o último passo exibido da operação anterior
    state = clone(frames[frames.length - 1].state);
    const rec = new Rec(state, op.code || op.label);
    const ok = op.run(state, arg, rec);
    if (!rec.frames.length) rec.step(-1, ok === false ? 'Nada a fazer.' : 'Pronto.');
    frames = rec.frames;
    show(0);
    play();
  }

  // botões de operação
  for (const op of mode.ops) {
    const g = h('div', { class: 'op' });
    const specs = op.args || (op.arg ? [{ type: op.arg, ph: op.ph, def: op.def, auto: op.auto, next: op.next }] : []);
    const inputs = specs.map(sp => {
      const inp = h('input', { type: sp.type === 'text' ? 'text' : 'number', placeholder: sp.ph || 'valor', 'aria-label': op.label + ' (' + (sp.ph || 'valor') + ')', title: sp.ph || 'valor' });
      if (sp.type !== 'text') inp.setAttribute('step', '1');
      if (sp.def !== undefined) inp.value = typeof sp.def === 'function' ? sp.def() : sp.def;
      inp._sp = sp;
      const fld = h('label', { class: 'fld' });
      fld.append(h('span', {}, esc(sp.ph || 'valor')), inp);
      g.append(fld);
      return inp;
    });
    const b = h('button', { class: 'btn' + (op.primary ? ' primary' : '') }, esc(op.label));
    b.addEventListener('click', () => {
      const vals = [];
      for (const inp of inputs) {
        const sp = inp._sp;
        let v = sp.type === 'text' ? inp.value : (inp.value === '' ? null : parseInt(inp.value, 10));
        if ((v === null || Number.isNaN(v)) && sp.auto) { v = sp.auto(frames[frames.length - 1].state); inp.value = v; }
        if (v === null || (sp.type !== 'text' && Number.isNaN(v))) { inp.focus(); inp.classList.add('err'); setTimeout(() => inp.classList.remove('err'), 600); return; }
        vals.push(v);
      }
      runOp(op, specs.length > 1 ? vals : vals[0]);
      for (const inp of inputs) if (inp._sp.next) inp.value = inp._sp.next(+inp.value);
    });
    for (const inp of inputs) inp.addEventListener('keydown', e => { if (e.key === 'Enter') b.click(); });
    g.append(b);
    opsDiv.append(g);
  }
  const reset = h('button', { class: 'btn ghost' }, mode.resetLabel || 'Reiniciar');
  reset.addEventListener('click', () => { stop(); state = mode.init(); frames = [{ state: clone(state), code: null, line: -1, msg: 'Estrutura reiniciada.', hl: {} }]; show(0, false); });
  opsDiv.append(reset);

  root.querySelector('.player').addEventListener('click', e => {
    const a = e.target.closest('button'); if (!a) return;
    const act = a.dataset.a;
    if (act === 'play') return timer ? stop() : play();
    stop();
    if (act === 'first') show(0); else if (act === 'prev') show(idx - 1); else if (act === 'next') show(idx + 1); else if (act === 'last') show(frames.length - 1);
  });
  root.tabIndex = -1;
  root.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { stop(); show(idx + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { stop(); show(idx - 1); e.preventDefault(); }
    else if (e.key === ' ') { timer ? stop() : play(); e.preventDefault(); }
  });
  show(0, false);
  return {
    run(label, arg) { const op = mode.ops.find(o => o.label === label); if (op) runOp(op, arg); },
    end() { stop(); show(frames.length - 1, false); },
  };
}

/* ---------- Páginas ---------- */
function complexityTable(rows) {
  return `<div class="scroll"><table class="cx"><thead><tr><th>Operação</th><th>Melhor</th><th>Médio</th><th>Pior</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(c => `<td><code>${esc(c)}</code></td>`).join('')}</tr>`).join('') + '</tbody></table></div>';
}

/* ---------- Páginas ----------
 * Cada unidade tem uma URL própria (unidade/) para ser indexada; a aba
 * escolhida vai no #, como #busca-em-largura-bfs. As funções *HTML() são
 * puras: o gerador (tools/gerar.mjs) usa as mesmas para escrever o HTML
 * estático que o Google lê, e o navegador as usa de novo ao carregar. */
const SITE = 'https://estruturas.matheusdantas.com/';
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const repoHref = p => (p.startsWith('http') ? p : REPO + p);
const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

function navHTML(root, active) {
  return `<a href="${root}"${active === '' ? ' class="on" aria-current="page"' : ''}>Início</a>` +
    UNITS.map(u => `<a href="${root}${u.id}/"${active === u.id ? ' class="on" aria-current="page"' : ''}>${u.short || u.title}</a>`).join('') +
    `<a href="${root}questionarios/"${active === 'questionarios' ? ' class="on" aria-current="page"' : ''}>Questionários</a>` +
    `<a href="${root}referencias/"${active === 'referencias' ? ' class="on" aria-current="page"' : ''}>Referências</a>`;
}

function refItem(key, note) {
  const r = (typeof REFS !== 'undefined' && REFS[key]) || null;
  if (!r) return '';
  const title = r.url ? ext(r.url, r.title) : `<b>${r.title}</b>`;
  return `<li><span class="ref-who">${r.who}</span> ${title}${r.ed ? `. ${r.ed}` : ''}.${note ? ` <span class="ref-note">${note}</span>` : ''}</li>`;
}

function homeHTML(root) {
  return `
    <section class="hero">
      <div class="hero-text">
        <h1>O teste de mesa de cada estrutura de dados</h1>
        <p>Visualizador interativo de estruturas de dados em C: listas, pilhas, filas, árvores, grafos e tabelas hash. Escolha uma operação e acompanhe a estrutura mudando passo a passo, com a linha do código que está rodando marcada.</p>
        <p class="hero-hint">No exemplo, o 45 entra numa árvore binária de busca.</p>
      </div>
      <div class="hero-demo" aria-label="Demonstração: inserção numa árvore binária de busca"></div>
    </section>
    <section class="index">
      <h2>Unidades da disciplina</h2>
      <ol class="toc">${UNITS.map(u => `
        <li>
          <a class="toc-main" href="${root}${u.id}/"><span class="toc-num">${u.num}</span><span class="toc-title">${u.title}</span></a>
          <p class="toc-sum">${u.summary}</p>
          <p class="toc-modes">${u.modes.map(m => `<a href="${root}${u.id}/#${slug(m.name)}">${esc(m.name)}</a>`).join('')}</p>
        </li>`).join('')}
      </ol>
    </section>
    <section class="quiz-home">
      <h2>Teste o que aprendeu</h2>
      <p>Questionários de cada unidade, com questões de única escolha, múltipla escolha e certo ou errado. No fim aparecem a pontuação e a explicação de cada resposta.</p>
      <p><a class="btn primary as-link" href="${root}questionarios/">Fazer o simulado geral</a> <a class="btn as-link" href="${root}questionarios/#arvores">Só árvores</a></p>
    </section>
    <section class="panel growth">
      <h2>Por que a complexidade importa</h2>
      <p>Arraste o controle e compare quantos passos cada ordem de crescimento faz quando a entrada aumenta. A escala vai até n², então O(2ⁿ) sai do gráfico logo no começo.</p>
      <div id="home-bigo"></div>
    </section>`;
}

function unitHTML(u, m, root) {
  const i = UNITS.indexOf(u), prev = UNITS[i - 1], next = UNITS[i + 1], md = u.modes[m];
  return `
    <nav class="crumbs" aria-label="Você está em"><a href="${root}">Início</a> <span aria-hidden="true">/</span> Unidade ${u.num}</nav>
    <header class="unit-head">
      <span class="unit-num" aria-hidden="true">${u.num}</span>
      <div><h1>${u.title}</h1><p class="lead">${u.summary}</p></div>
    </header>
    <section class="bench" aria-label="Visualização">
      <nav class="tabs" aria-label="O que visualizar">${u.modes.map((x, j) => `<a href="#${slug(x.name)}" class="tab${j === m ? ' on' : ''}"${j === m ? ' aria-current="true"' : ''}>${esc(x.name)}</a>`).join('')}</nav>
      <p class="mode-intro">${md.intro || ''}</p>
      <div class="mode"><noscript><p>As animações precisam de JavaScript. A teoria e as referências abaixo funcionam sem ele.</p></noscript></div>
    </section>
    <div class="below">
      <div class="read">
        <h2>Como funciona</h2>
        <div class="theory">${u.theory}</div>
        <h2>O que dá para visualizar</h2>
        <dl class="modes-list">${u.modes.map(x => `<dt><a href="#${slug(x.name)}">${esc(x.name)}</a></dt><dd>${x.intro || ''}</dd>`).join('')}</dl>
        ${u.exercises ? `<h2>Para treinar</h2><ol class="ex">${u.exercises.map(e => `<li>${e}</li>`).join('')}</ol>` : ''}
        ${typeof QUESTOES !== 'undefined' && QUESTOES[u.id] ? `<h2>Teste seus conhecimentos</h2><p class="quiz-cta">${QUESTOES[u.id].length} questões de única escolha, múltipla escolha e certo ou errado, com pontuação e explicação de cada resposta.</p>
          <p><a class="btn primary as-link" href="${root}questionarios/#${u.id}">Fazer o questionário de ${u.title}</a></p>` : ''}
        ${u.refs ? `<h2>Para estudar mais</h2><ul class="refs">${u.refs.map(([k, n]) => refItem(k, n)).join('')}</ul>
          <p class="note"><a href="${root}referencias/">Bibliografia completa da disciplina</a></p>` : ''}
      </div>
      <aside class="ref">
        <section><h2>Complexidade <span class="h-sub">${esc(md.name)}</span></h2>${complexityTable(md.complexity || u.complexity || [])}
          ${md.note ? `<p class="note">${md.note}</p>` : ''}</section>
        <section><h2>Crescimento</h2><div class="unit-bigo"></div></section>
        <section><h2>Código e teoria no repositório</h2><ul class="links">${u.links.map(([t, href]) => `<li>${ext(repoHref(href), t)}</li>`).join('')}</ul></section>
      </aside>
    </div>
    <nav class="pager" aria-label="Outras unidades">
      ${prev ? `<a href="${root}${prev.id}/"><small>Unidade anterior</small>${prev.title}</a>` : '<span></span>'}
      ${next ? `<a class="nx" href="${root}${next.id}/"><small>Próxima unidade</small>${next.title}</a>` : `<a class="nx" href="${root}referencias/"><small>Para fechar</small>Referências</a>`}
    </nav>`;
}

function refsPageHTML(root) {
  const group = (title, intro, keys) => `<section class="refs-group"><h2>${title}</h2>${intro ? `<p class="note">${intro}</p>` : ''}<ul class="refs">${keys.map(k => refItem(k, REFS[k].about)).join('')}</ul></section>`;
  const by = g => Object.keys(REFS).filter(k => REFS[k].group === g);
  return `
    <nav class="crumbs" aria-label="Você está em"><a href="${root}">Início</a> <span aria-hidden="true">/</span> Referências</nav>
    <header class="unit-head"><div><h1>Referências</h1>
      <p class="lead">A bibliografia do programa da disciplina, mais livros e materiais gratuitos que ajudam a estudar cada unidade. Em cada unidade, a seção "Para estudar mais" indica o capítulo certo.</p></div></header>
    <div class="refs-page">
      ${group('Bibliografia básica da disciplina', 'Indicada no programa oficial.', by('basica'))}
      ${group('Bibliografia complementar da disciplina', 'Também indicada no programa oficial.', by('complementar'))}
      ${group('Outros livros recomendados', 'Não estão no programa, mas cobrem o mesmo conteúdo e são fáceis de achar em bibliotecas.', by('extra'))}
      ${group('Material gratuito na internet', 'Para revisar, ver outras animações e treinar.', by('online'))}
    </div>`;
}


/* ---------- Questionários ----------
 * quizHTML() é puro (o gerador usa para o HTML estático); mountQuiz() liga a correção. */
const QKIND = { unica: 'Uma resposta', multipla: 'Marque todas as corretas', vf: 'Certo ou errado' };
const qOpts = q => (q.t === 'vf' ? ['Certo', 'Errado'] : q.o);
const qRight = q => (q.t === 'vf' ? [q.c ? 0 : 1] : q.t === 'unica' ? [q.c] : q.c);
const unitName = id => { const u = UNITS.find(x => x.id === id); return u ? u.title : id; };

function quizSets() {
  const Q = typeof QUESTOES !== 'undefined' ? QUESTOES : {};
  return UNITS.filter(u => Q[u.id]).map(u => ({ key: u.id, title: u.title, qs: Q[u.id].map(q => ({ ...q, u: u.id })) }));
}
// simulado: 2 questões de cada unidade. Sem aleatoriedade, pega as duas primeiras (para o HTML estático).
function simulado(random) {
  return quizSets().flatMap(s => {
    const idx = s.qs.map((_, i) => i);
    if (random) for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx.slice(0, 2).sort((a, b) => a - b).map(i => s.qs[i]);
  });
}

function quizHTML(qs, key, showUnit) {
  return `<form class="quiz" data-set="${key}" novalidate>
    <ol class="qs">${qs.map((q, i) => `
      <li class="q" data-i="${i}"><fieldset>
        <legend><span class="q-kind">${QKIND[q.t]}${showUnit ? ` · ${unitName(q.u)}` : ''}</span><span class="q-text">${q.q}</span></legend>
        <div class="opts${q.t === 'vf' ? ' vf' : ''}">${qOpts(q).map((o, j) => `
          <label class="opt"><input type="${q.t === 'multipla' ? 'checkbox' : 'radio'}" name="${key}-${i}" value="${j}"><span>${o}</span></label>`).join('')}
        </div>
        <div class="q-fb" hidden></div>
      </fieldset></li>`).join('')}
    </ol>
    <div class="quiz-bar"><button type="submit" class="btn primary">Corrigir</button><span class="quiz-count">0 de ${qs.length} respondidas</span></div>
    <section class="quiz-result" hidden aria-live="polite"></section>
  </form>`;
}

function quizPageHTML(root, key) {
  const sets = quizSets();
  const cur = sets.find(s => s.key === key);
  const qs = cur ? cur.qs : simulado(false);
  return `
    <nav class="crumbs" aria-label="Você está em"><a href="${root}">Início</a> <span aria-hidden="true">/</span> Questionários</nav>
    <header class="unit-head"><div><h1>Questionários</h1>
      <p class="lead">Questões de única escolha, múltipla escolha e certo ou errado sobre cada unidade. Responda, corrija e veja a pontuação e a explicação de cada resposta.</p></div></header>
    <section class="bench quiz-bench" aria-label="Questionário">
      <nav class="tabs" aria-label="Escolha o questionário">
        <a href="#simulado" class="tab${cur ? '' : ' on'}"${cur ? '' : ' aria-current="true"'}>Simulado geral</a>${sets.map(s => `<a href="#${s.key}" class="tab${s === cur ? ' on' : ''}"${s === cur ? ' aria-current="true"' : ''}>${s.title}</a>`).join('')}
      </nav>
      <p class="mode-intro">${cur ? `${qs.length} questões sobre ${cur.title.toLowerCase()}. <a href="${root}${cur.key}/">Rever a unidade</a>` : `${qs.length} questões sorteadas, duas de cada unidade. Cada vez que você refaz, o sorteio muda.`}</p>
      <div class="quiz-wrap">${quizHTML(qs, cur ? cur.key : 'simulado', !cur)}</div>
    </section>`;
}

function mountQuiz(wrap, qs, key, root, again) {
  const form = $('form', wrap), count = $('.quiz-count', form), res = $('.quiz-result', form);
  const items = [...form.querySelectorAll('.q')];
  const picked = i => [...items[i].querySelectorAll('input:checked')].map(x => +x.value);
  const answered = () => items.filter((_, i) => picked(i).length).length;
  form.addEventListener('change', () => { count.textContent = `${answered()} de ${qs.length} respondidas`; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const blank = qs.length - answered();
    let score = 0;
    const perUnit = {};
    items.forEach((li, i) => {
      const q = qs[i], want = qRight(q), got = picked(i);
      const ok = got.length === want.length && want.every(w => got.includes(w));
      if (ok) score++;
      const pu = (perUnit[q.u] = perUnit[q.u] || [0, 0]); pu[1]++; if (ok) pu[0]++;
      li.classList.add(ok ? 'right' : 'wrong');
      li.querySelectorAll('.opt').forEach((lab, j) => {
        const inp = lab.querySelector('input'); inp.disabled = true;
        if (want.includes(j)) lab.classList.add('is-correct');
        else if (got.includes(j)) lab.classList.add('is-wrong');
      });
      let head = ok ? 'Você acertou.' : got.length ? 'Você errou.' : 'Sem resposta.';
      if (!ok && q.t === 'multipla' && got.length) {
        const hit = got.filter(g => want.includes(g)).length, miss = got.length - hit;
        head = `Quase: você marcou ${hit} de ${want.length} corretas${miss ? ` e ${miss} errada${miss > 1 ? 's' : ''}` : ''}. Aqui só vale o conjunto exato.`;
      }
      const fb = $('.q-fb', li);
      fb.innerHTML = `<b>${head}</b> ${q.e}`;
      fb.hidden = false;
    });
    const pct = Math.round(100 * score / qs.length);
    const store = 'ed-quiz-' + key;
    let best = null;
    try { best = +localStorage.getItem(store) || null; if (!best || pct > best) localStorage.setItem(store, pct); } catch (_) { /* sem localStorage */ }
    const msg = pct === 100 ? 'Gabaritou.' : pct >= 70 ? 'Bom resultado. Leia a explicação das que errou.' : pct >= 40 ? 'Dá para melhorar: reveja as explicações e rode as animações das que errou.' : 'Vale rever a teoria e as animações antes de tentar de novo.';
    const units = Object.keys(perUnit);
    res.innerHTML = `
      <div class="score"><span class="score-n">${score}<small>/${qs.length}</small></span><div><p class="score-pct">${pct}% de acerto</p><p>${msg}</p>
        ${blank ? `<p class="note">${blank} questão${blank > 1 ? 'ões' : ''} sem resposta contou como erro.</p>` : ''}
        ${best != null ? `<p class="note">Seu melhor resultado antes: ${best}%.</p>` : ''}</div></div>
      ${units.length > 1 ? `<table class="mini by-unit"><tr><th>Unidade</th><th>Acertos</th></tr>${units.map(u => `<tr><td><a href="${root}${u}/">${unitName(u)}</a></td><td>${perUnit[u][0]} de ${perUnit[u][1]}</td></tr>`).join('')}</table>` : ''}
      <div class="quiz-actions"><button type="button" class="btn primary" data-q="again">Refazer${key === 'simulado' ? ' com novo sorteio' : ''}</button>${score < qs.length ? '<button type="button" class="btn" data-q="wrong">Mostrar só as que errei</button>' : ''}</div>`;
    res.hidden = false;
    $('.quiz-bar', form).hidden = true;
    res.querySelector('[data-q=again]').addEventListener('click', again);
    const w = res.querySelector('[data-q=wrong]');
    if (w) w.addEventListener('click', () => { const on = form.classList.toggle('only-wrong'); w.textContent = on ? 'Mostrar todas' : 'Mostrar só as que errei'; });
    form.prepend(res);
    res.scrollIntoView({ behavior: REDUCED() ? 'auto' : 'smooth', block: 'start' });
  });
}

function renderQuiz(main, root) {
  const key = decodeURIComponent(location.hash.slice(1));
  main.innerHTML = quizPageHTML(root, key);
  const cur = quizSets().find(s => s.key === key);
  const draw = () => {
    const qs = cur ? cur.qs : simulado(true);
    const wrap = $('.quiz-wrap', main);
    wrap.innerHTML = quizHTML(qs, cur ? cur.key : 'simulado', !cur);
    mountQuiz(wrap, qs, cur ? cur.key : 'simulado', root, () => { draw(); fixLocalLinks(main); $('.quiz-bench', main).scrollIntoView({ block: 'start' }); });
  };
  draw();
  if (!renderQuiz.base) renderQuiz.base = document.title;
  document.title = cur ? `Questionário de ${cur.title} | Estruturas de Dados` : renderQuiz.base;
}

const REDUCED = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderHome(main, root) {
  main.innerHTML = homeHTML(root);
  bigOChart($('#home-bigo', main), []);
  const abb = UNITS.find(u => u.id === 'arvores');
  if (abb) {
    const demo = $('.hero-demo', main);
    demo.classList.add('compact');
    const ctl = mountMode(demo, abb.modes[0]);
    setTimeout(() => { ctl.run('Inserir', 45); if (REDUCED()) ctl.end(); }, 500);
  }
}

function modeFromHash(u) {
  const k = decodeURIComponent(location.hash.slice(1));
  const j = u.modes.findIndex(m => slug(m.name) === k);
  return j < 0 ? 0 : j;
}

function renderUnit(main, u, root) {
  const m = modeFromHash(u);
  main.innerHTML = unitHTML(u, m, root);
  mountMode($('.mode', main), u.modes[m]);
  bigOChart($('.unit-bigo', main), u.modes[m].curves || u.curves || [], u.modes[m].chartN || 16);
  if (!renderUnit.base) renderUnit.base = document.title;
  document.title = m ? `${u.modes[m].name} · ${renderUnit.base}` : renderUnit.base;
}

// abrindo direto do disco (file://), "listas/" mostraria a pasta: aponta para o index.html
function fixLocalLinks(root) {
  if (location.protocol !== 'file:') return;
  root.querySelectorAll('a[href]').forEach(a => {
    const v = a.getAttribute('href');
    if (/^(https?:|#|mailto:)/.test(v) || /\.html(#|$)/.test(v)) return;
    a.setAttribute('href', v.replace(/\/?(#|$)/, (mm, h) => '/index.html' + h).replace(/^\/index\.html/, 'index.html'));
  });
}

function boot() {
  const body = document.body, page = body.dataset.page || '', root = body.dataset.root || './';
  // links antigos, do tempo em que tudo era #/unidade/aba: manda para a página nova
  const old = page === '' && location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/);
  if (old) {
    const ou = UNITS.find(x => x.id === old[1]);
    if (ou) { const om = ou.modes[+old[2] || 0]; location.replace(`${root}${ou.id}/${old[2] ? '#' + slug(om ? om.name : '') : ''}`); return; }
  }
  const main = $('#main');
  $('.nav').innerHTML = navHTML(root, page);
  const u = UNITS.find(x => x.id === page);
  if (u) {
    renderUnit(main, u, root);
    window.addEventListener('hashchange', () => { renderUnit(main, u, root); fixLocalLinks(document); });
  } else if (page === 'questionarios') {
    renderQuiz(main, root);
    window.addEventListener('hashchange', () => { renderQuiz(main, root); fixLocalLinks(document); });
  } else if (page === '') renderHome(main, root);
  fixLocalLinks(document);
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('DOMContentLoaded', boot);

/* utilitários compartilhados pelas unidades */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
