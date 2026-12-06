/* Unidade III · Pilhas e Filas */
'use strict';
(() => {
  let uid = 1000;
  // desenha uma pilha vertical: base em (x, yBase), cresce para cima
  function stackCol(items, x, yBase, hl = {}, cap = 0, bw = 80, bh = 32) {
    let s = '';
    const n = Math.max(cap, items.length);
    for (let i = 0; i < cap; i++) s += S.box('slot' + i, x, yBase - (i + 1) * (bh + 4), bw, bh, '', 'empty', '');
    if (cap) for (let i = 0; i < cap; i++) s += S.text('idx' + i, x - 18, yBase - (i + 1) * (bh + 4) + bh / 2, `[${i}]`, 'small');
    items.forEach((it, i) => {
      const cls = hl.top && i === items.length - 1 ? hl.top : (hl.cls && hl.cls[it.id]) || '';
      s += S.box('s' + it.id, x + (cap ? 4 : 0), yBase - (i + 1) * (bh + 4) + (cap ? 3 : 0), bw - (cap ? 8 : 0), bh - (cap ? 6 : 0), it.v, cls);
    });
    if (items.length) s += S.tag('topo', x + bw + 26, yBase - items.length * (bh + 4) + bh / 2 + 4, '← topo');
    else s += S.tag('topo', x + bw + 26, yBase - bh / 2, cap ? '← topo = −1' : '← topo = NULL');
    s += S.line('base', x - 6, yBase + 2, x + bw + 6, yBase + 2);
    return s;
  }

  /* ---------- Pilha ---------- */
  const PMAX = 6;
  const pilha = {
    name: 'Pilha (LIFO)',
    intro: 'Último a entrar, primeiro a sair. Só o topo é acessível. Aqui a versão sequencial, com vetor de tamanho fixo e o índice do topo.',
    file: 'estruturas/03-pilhas-e-filas/pilha.c',
    code: {
      ps_empilha: [
        'bool ps_empilha(PilhaSeq *p, int valor) {',
        '    if (ps_cheia(p)) return false;     /* overflow */',
        '    p->dados[++p->topo] = valor;',
        '    return true;',
        '}'],
      ps_desempilha: [
        'bool ps_desempilha(PilhaSeq *p, int *valor) {',
        '    if (ps_vazia(p)) return false;     /* underflow */',
        '    int v = p->dados[p->topo--];',
        '    if (valor) *valor = v;',
        '    return true;',
        '}'],
    },
    curves: ['1'],
    complexity: [['empilhar (push)', 'O(1)', 'O(1)', 'O(1)'], ['desempilhar (pop)', 'O(1)', 'O(1)', 'O(1)'], ['consultar topo', 'O(1)', 'O(1)', 'O(1)']],
    note: 'Na versão encadeada (PilhaEnc) o topo é a cabeça da lista: push e pop são inserir e remover no início.',
    init: () => ({ st: [{ v: 10, id: uid++ }, { v: 20, id: uid++ }], out: [] }),
    ops: [
      { label: 'Empilhar', arg: 'num', def: 30, next: v => v + 10, primary: true, code: 'ps_empilha', run(s, v, r) {
        if (s.st.length === PMAX) { r.step(1, `Pilha cheia (${PMAX} posições): overflow.`, { result: 'bad' }); return; }
        r.step(1, `Não está cheia: topo = ${s.st.length - 1}.`);
        s.st.push({ v, id: uid++ });
        r.step(2, `++topo → ${s.st.length - 1}, dados[${s.st.length - 1}] = ${v}.`, { top: 'ok', result: 'ok' });
      } },
      { label: 'Desempilhar', code: 'ps_desempilha', run(s, _, r) {
        if (!s.st.length) { r.step(1, 'Pilha vazia: underflow.', { result: 'bad' }); return; }
        r.step(2, `Lê dados[topo] = ${s.st[s.st.length - 1].v}.`, { top: 'bad' });
        const it = s.st.pop(); s.out.unshift(it);
        r.step(2, `topo-- → ${s.st.length - 1}. Saiu ${it.v}: o último que entrou.`, { result: 'ok' });
      } },
    ],
    render(f) {
      const s = f.state;
      let out = S.text('t1', 40, 24, 'dados[' + PMAX + ']', 'title') + stackCol(s.st, 80, 240, f.hl, PMAX);
      out += S.text('t2', 330, 24, 'saíram (mais recente primeiro)', 'title');
      s.out.slice(0, 6).forEach((it, i) => { out += S.box('s' + it.id, 330 + i * 48, 50, 40, 30, it.v, i === 0 ? 'faded' : 'faded'); });
      return { svg: out, w: 640, h: 260 };
    },
  };

  /* ---------- Fila circular ---------- */
  const FMAX = 8, CX = 220, CY = 140, R = 92;
  const slotXY = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / FMAX; return [CX + R * Math.cos(a), CY + R * Math.sin(a)]; };
  const fila = {
    name: 'Fila circular (FIFO)',
    intro: 'Primeiro a entrar, primeiro a sair. Com vetor, os índices andam em módulo: quando chegam ao fim voltam para o 0, então nada precisa ser deslocado.',
    file: 'estruturas/03-pilhas-e-filas/fila.c',
    code: {
      fs_insere: [
        'bool fs_insere(FilaSeq *f, int valor) {',
        '    if (fs_cheia(f)) return false;',
        '    f->dados[(f->inicio + f->tamanho) % FILA_MAX] = valor;',
        '    f->tamanho++;',
        '    return true;',
        '}'],
      fs_remove: [
        'bool fs_remove(FilaSeq *f, int *valor) {',
        '    if (fs_vazia(f)) return false;',
        '    if (valor) *valor = f->dados[f->inicio];',
        '    f->inicio = (f->inicio + 1) % FILA_MAX;',
        '    f->tamanho--;',
        '    return true;',
        '}'],
    },
    curves: ['1', 'n'],
    complexity: [['inserir (enqueue)', 'O(1)', 'O(1)', 'O(1)'], ['remover (dequeue)', 'O(1)', 'O(1)', 'O(1)'], ['fila "reta" com deslocamento', 'O(n)', 'O(n)', 'O(n)']],
    note: 'FILA_MAX = 8 aqui. Remova alguns e insira de novo para ver o índice dar a volta.',
    init: () => ({ d: [{ v: 10, id: uid++ }, { v: 20, id: uid++ }, { v: 30, id: uid++ }, null, null, null, null, null], ini: 0, n: 3 }),
    ops: [
      { label: 'Inserir', arg: 'num', def: 40, next: v => v + 10, primary: true, code: 'fs_insere', run(s, v, r) {
        if (s.n === FMAX) { r.step(1, 'Fila cheia.', { result: 'bad' }); return; }
        const pos = (s.ini + s.n) % FMAX;
        r.step(2, `posição = (${s.ini} + ${s.n}) % ${FMAX} = ${pos}.`, { slot: pos });
        s.d[pos] = { v, id: uid++ };
        r.step(2, `dados[${pos}] = ${v}.`, { slot: pos, ok: pos });
        s.n++;
        r.step(3, `tamanho = ${s.n}.`, { ok: pos, result: 'ok' });
      } },
      { label: 'Remover', code: 'fs_remove', run(s, _, r) {
        if (!s.n) { r.step(1, 'Fila vazia.', { result: 'bad' }); return; }
        const v = s.d[s.ini].v;
        r.step(2, `Lê o primeiro: dados[${s.ini}] = ${v}.`, { bad: s.ini });
        s.d[s.ini] = null;
        const old = s.ini;
        s.ini = (s.ini + 1) % FMAX;
        r.step(3, `inicio = (${old} + 1) % ${FMAX} = ${s.ini}. Ninguém foi deslocado.`, {});
        s.n--;
        r.step(4, `Saiu ${v}, o mais antigo. tamanho = ${s.n}.`, { result: 'ok' });
      } },
    ],
    render(f) {
      const s = f.state, hl = f.hl;
      let out = `<circle data-k="ring" cx="${CX}" cy="${CY}" r="${R}" class="edge dim"></circle>`;
      for (let i = 0; i < FMAX; i++) {
        const [x, y] = slotXY(i);
        out += S.box('slot' + i, x - 24, y - 18, 48, 36, '', 'empty' + (hl.slot === i ? ' hl' : ''));
        const [lx, ly] = [CX + (R + 38) * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / FMAX), CY + (R + 38) * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / FMAX)];
        out += S.text('ix' + i, lx, ly, `[${i}]`, 'small');
      }
      s.d.forEach((c, i) => {
        if (!c) return;
        const [x, y] = slotXY(i);
        out += S.box('v' + c.id, x - 20, y - 15, 40, 30, c.v, hl.ok === i ? 'ok' : hl.bad === i ? 'bad' : '');
      });
      const ptr = (k, i, label, cls, dy) => { const [x, y] = slotXY(i); return S.tag(k, CX + (x - CX) * 0.52, CY + (y - CY) * 0.52 + dy, label, cls); };
      out += ptr('pi', s.ini, 'início', 'ptr', -6);
      out += ptr('pf', (s.ini + s.n) % FMAX, s.n === FMAX ? '' : 'próx. livre', 'ptr2', 8);
      // vista linear
      out += S.text('tl', 420, 40, 'mesmo vetor, em linha', 'title');
      for (let i = 0; i < FMAX; i++) {
        const c = s.d[i];
        out += S.box('lin' + i, 420 + (i % 4) * 46, 60 + Math.floor(i / 4) * 62, 40, 32, c ? c.v : '', c ? (hl.ok === i ? 'ok' : hl.bad === i ? 'bad' : '') : 'empty', `[${i}]`);
      }
      out += S.text('st', 510, 200, `inicio = ${s.ini}   tamanho = ${s.n}`, 'small');
      return { svg: out, w: 640, h: 280 };
    },
  };

  /* ---------- Parênteses balanceados ---------- */
  const strip = (str, i, x0 = 30, y = 50, okUntil = -1, bad = -1) => {
    let s = '';
    [...str].forEach((c, j) => {
      const cls = j === bad ? 'bad' : j === i ? 'hl' : j <= okUntil ? 'faded' : '';
      s += S.box('c' + j, x0 + j * 30, y, 26, 32, c, cls);
    });
    return s;
  };
  const balance = {
    name: 'Parênteses balanceados',
    intro: 'Aplicação clássica: abre → empilha; fecha → desempilha e confere se é o par certo. No final a pilha tem que estar vazia.',
    file: 'estruturas/03-pilhas-e-filas/pilha.c',
    code: {
      expressao_balanceada: [
        'bool expressao_balanceada(const char *s) {',
        '    PilhaEnc p; int topo;',
        '    bool ok = true;',
        '    pe_cria(&p);',
        '    for (; *s && ok; s++) {',
        "        if (*s == '(' || *s == '[' || *s == '{') {",
        '            pe_empilha(&p, *s);',
        "        } else if (*s == ')' || *s == ']' || *s == '}') {",
        "            char esperado = (*s == ')') ? '(' : (*s == ']') ? '[' : '{';",
        '            ok = pe_desempilha(&p, &topo) && topo == esperado;',
        '        }',
        '    }',
        '    ok = ok && pe_vazia(&p);',
        '    pe_destroi(&p);',
        '    return ok;',
        '}'],
    },
    curves: ['n'],
    complexity: [['verificar expressão', 'O(1)', 'O(n)', 'O(n)']],
    note: 'O(1) no melhor caso porque o laço para no primeiro erro, como em ")(".',
    init: () => ({ str: '{a*[b+(c-d)]}', st: [], i: -1 }),
    ops: [
      { label: 'Verificar', arg: 'text', ph: 'expressão', def: '{a*[b+(c-d)]}', primary: true, code: 'expressao_balanceada', run(s, str, r) {
        s.str = str.slice(0, 18); s.st = [];
        r.step(3, 'Pilha vazia; percorre a expressão.', {});
        const pair = { ')': '(', ']': '[', '}': '{' };
        for (let i = 0; i < s.str.length; i++) {
          const c = s.str[i];
          if ('([{'.includes(c)) { s.st.push({ v: c, id: uid++ }); r.step(6, `'${c}' abre: empilha.`, { i, top: 'hl' }); }
          else if (')]}'.includes(c)) {
            if (!s.st.length) { r.step(9, `'${c}' fecha, mas a pilha está vazia: desbalanceada.`, { i, bad: i, result: 'bad' }); return; }
            const t = s.st[s.st.length - 1].v;
            r.step(8, `'${c}' fecha: espera '${pair[c]}' no topo, e o topo é '${t}'.`, { i, top: t === pair[c] ? 'ok' : 'bad' });
            if (t !== pair[c]) { r.step(9, `Par errado: '${t}' com '${c}'. Desbalanceada.`, { i, bad: i, top: 'bad', result: 'bad' }); return; }
            s.st.pop(); r.step(9, 'Par certo: desempilha.', { i });
          } else r.step(4, `'${c}' não é parêntese: ignora.`, { i });
        }
        if (s.st.length) r.step(12, `Acabou a expressão com ${s.st.length} abertura(s) sobrando: desbalanceada.`, { i: s.str.length, top: 'bad', result: 'bad' });
        else r.step(12, 'Acabou e a pilha está vazia: balanceada.', { i: s.str.length, result: 'ok' });
      } },
    ],
    render(f) {
      const s = f.state, hl = f.hl;
      const out = S.text('t', 30, 26, 'expressão', 'title') + strip(s.str, hl.i, 30, 44, (hl.i ?? -1) - 1, hl.bad ?? -1) +
        S.text('t2', 30, 112, 'pilha', 'title') + stackCol(s.st, 60, 250, hl, 0, 60, 26);
      return { svg: out, w: Math.max(600, 60 + s.str.length * 30), h: 260 };
    },
  };

  /* ---------- Notação pós-fixa ---------- */
  const posfixa = {
    name: 'Notação pós-fixa',
    intro: 'Em "23*4+" os operadores vêm depois dos operandos, sem parênteses. Número → empilha; operador → desempilha dois, calcula e empilha o resultado.',
    file: 'estruturas/03-pilhas-e-filas/pilha.c',
    code: {
      avalia_posfixa: [
        'int avalia_posfixa(const char *s, bool *ok) {',
        '    PilhaEnc p; int a, b;',
        '    pe_cria(&p);',
        '    *ok = true;',
        '    for (; *s && *ok; s++) {',
        '        if (isspace((unsigned char)*s)) continue;',
        "        if (isdigit((unsigned char)*s)) { pe_empilha(&p, *s - '0'); continue; }",
        '        if (!pe_desempilha(&p, &b) || !pe_desempilha(&p, &a)) { *ok = false; break; }',
        '        switch (*s) {',
        "            case '+': pe_empilha(&p, a + b); break;",
        "            case '-': pe_empilha(&p, a - b); break;",
        "            case '*': pe_empilha(&p, a * b); break;",
        "            case '/': if (b == 0) *ok = false; else pe_empilha(&p, a / b); break;",
        '            default:  *ok = false;',
        '        }',
        '    }',
        '    int r = 0;',
        '    if (*ok) *ok = pe_desempilha(&p, &r) && pe_vazia(&p);',
        '    pe_destroi(&p);',
        '    return r;',
        '}'],
    },
    curves: ['n'],
    complexity: [['avaliar expressão', 'O(n)', 'O(n)', 'O(n)']],
    note: 'A conversão infixa → pós-fixa (shunting-yard) também usa pilha e resolve o SPOJ ONP. Está em infixa_para_posfixa.',
    init: () => ({ str: '23*4+', st: [] }),
    ops: [
      { label: 'Avaliar', arg: 'text', ph: 'expressão', def: '562+*3-', primary: true, code: 'avalia_posfixa', run(s, str, r) {
        s.str = str.replace(/\s+/g, '').slice(0, 18); s.st = [];
        const line = { '+': 9, '-': 10, '*': 11, '/': 12 };
        for (let i = 0; i < s.str.length; i++) {
          const c = s.str[i];
          if (/\d/.test(c)) { s.st.push({ v: +c, id: uid++ }); r.step(6, `'${c}' é número: empilha.`, { i, top: 'hl' }); continue; }
          if (s.st.length < 2) { r.step(7, `'${c}' precisa de dois operandos e a pilha tem ${s.st.length}: expressão inválida.`, { i, bad: i, result: 'bad' }); return; }
          const b = s.st.pop(), a = s.st.pop();
          r.step(7, `'${c}': desempilha b = ${b.v} e depois a = ${a.v}. A ordem importa em − e /.`, { i });
          if (!(c in line) || (c === '/' && b.v === 0)) { r.step(13, `Operador inválido ou divisão por zero em '${c}'.`, { i, bad: i, result: 'bad' }); return; }
          const v = c === '+' ? a.v + b.v : c === '-' ? a.v - b.v : c === '*' ? a.v * b.v : Math.trunc(a.v / b.v);
          s.st.push({ v, id: uid++ });
          r.step(line[c], `${a.v} ${c} ${b.v} = ${v}: empilha.`, { i, top: 'ok' });
        }
        if (s.st.length === 1) r.step(17, `Fim: sobrou só ${s.st[0].v} na pilha. Esse é o resultado.`, { i: s.str.length, top: 'ok', result: 'ok' });
        else r.step(17, `Fim com ${s.st.length} valores na pilha: faltam operadores.`, { i: s.str.length, result: 'bad' });
      } },
    ],
    render: balance.render,
  };

  registerUnit({
    id: 'pilhas-filas', num: 'III', icon: '📚', short: 'Pilhas e filas', title: 'Pilhas e Filas',
    summary: 'LIFO e FIFO em vetor e em nós encadeados, fila circular e duas aplicações clássicas de pilha.',
    theory: `
      <div><h3>Pilha: LIFO</h3><p>Só se mexe no topo: <code>push</code>, <code>pop</code>, <code>top</code>. Aparece em desfazer (Ctrl+Z), na pilha de chamadas de função e na avaliação de expressões.</p></div>
      <div><h3>Fila: FIFO</h3><p>Entra no fim, sai do início. Aparece em fila de impressão, escalonamento de processos e na busca em largura (BFS) em grafos.</p></div>
      <div><h3>Por que circular?</h3><p>Num vetor "reto", cada remoção deslocaria tudo (O(n)) ou desperdiçaria o começo. Com <code>% MAX</code> os índices dão a volta e tudo fica O(1).</p>
      <pre>fim    = (inicio + tamanho) % MAX;
inicio = (inicio + 1) % MAX;</pre></div>`,
    modes: [pilha, fila, balance, posfixa],
    exercises: [
      'Teste <code>{[(])}</code> no verificador. Por que só contar parênteses não basta?',
      'Avalie <code>93-</code> e <code>39-</code>. Por que o primeiro desempilhado é o <code>b</code>?',
      'Como implementar uma fila usando duas pilhas? Qual o custo amortizado?',
    ],
    links: [
      ['Teoria da unidade (README)', 'estruturas/03-pilhas-e-filas/README.md'],
      ['pilha.c (com parênteses, pós-fixa e shunting-yard)', 'estruturas/03-pilhas-e-filas/pilha.c'],
      ['fila.c (fila circular, encadeada e deque)', 'estruturas/03-pilhas-e-filas/fila.c'],
      ['SPOJ ONP resolvido', 'exercicios/spoj/onp/onp.c'],
      ['Código do professor (Java)', 'material-do-professor/java/pilhas'],
    ],
  });
})();
