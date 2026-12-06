/* Unidade VI · Tabelas Hash */
'use strict';
(() => {
  let uid = 3000;
  const hdiv = (k, m) => ((k % m) + m) % m;
  const isPrime = x => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
  const nextPrime = x => { while (!isPrime(x)) x++; return x; };

  /* ---------- Encadeamento separado ---------- */
  const enc = {
    name: 'Encadeamento separado',
    intro: 'Cada posição do vetor guarda uma lista. Chaves que colidem (mesmo h(k)) vão para a mesma lista. Aqui h(k) = k mod m e a nova chave entra no início da lista.',
    file: 'estruturas/06-tabelas-hash/hash.c',
    code: {
      he_insere: [
        'bool he_insere(HashEnc *h, int chave, int valor) {',
        '    int i = hash_divisao(chave, h->m);',
        '    for (NoHash *p = h->baldes[i]; p; p = p->prox)',
        '        if (p->chave == chave) { p->valor = valor; return true; }',
        '    NoHash *n = malloc(sizeof *n);',
        '    n->chave = chave; n->valor = valor;',
        '    n->prox = h->baldes[i];',
        '    h->baldes[i] = n;',
        '    h->n++;',
        '    if (he_fator_carga(h) > 1.0) he_rehash(h);   /* mantém listas curtas */',
        '    return true;',
        '}'],
      he_busca: [
        'bool he_busca(const HashEnc *h, int chave, int *valor) {',
        '    for (NoHash *p = h->baldes[hash_divisao(chave, h->m)]; p; p = p->prox)',
        '        if (p->chave == chave) { if (valor) *valor = p->valor; return true; }',
        '    return false;',
        '}'],
      he_remove: [
        'bool he_remove(HashEnc *h, int chave) {',
        '    NoHash **pp = &h->baldes[hash_divisao(chave, h->m)];',
        '    for (; *pp; pp = &(*pp)->prox)',
        '        if ((*pp)->chave == chave) {',
        '            NoHash *alvo = *pp;',
        '            *pp = alvo->prox;',
        '            free(alvo);',
        '            h->n--;',
        '            return true;',
        '        }',
        '    return false;',
        '}'],
    },
    curves: ['1', 'n'],
    complexity: [['inserir / buscar / remover', 'O(1)', 'O(1 + α)', 'O(n)'], ['rehash', 'O(n)', 'O(n)', 'O(n)']],
    note: 'α = n/m é o tamanho médio das listas. O pior caso O(n) é quando todas as chaves caem na mesma posição. O rehash custa O(n), mas é raro: O(1) amortizado por inserção.',
    init() {
      const t = { m: 7, b: Array.from({ length: 7 }, () => []), n: 0 };
      for (const k of [10, 3, 17, 22, 5]) { t.b[hdiv(k, 7)].unshift({ k, id: uid++ }); t.n++; }
      return t;
    },
    ops: [
      { label: 'Inserir', arg: 'num', def: 24, auto: () => rnd(1, 99), next: v => v + 7, primary: true, code: 'he_insere', run(t, k, r) {
        const i = hdiv(k, t.m);
        r.step(1, `h(${k}) = ${k} mod ${t.m} = ${i}.`, { row: i });
        for (const it of t.b[i]) {
          r.step(3, `Compara com ${it.k}.`, { row: i, on: it.id });
          if (it.k === k) { r.step(3, `${k} já existe: só atualiza o valor.`, { row: i, ok: it.id, result: 'ok' }); return; }
        }
        const it = { k, id: uid++ };
        t.b[i].unshift(it); t.n++;
        r.step(7, t.b[i].length > 1 ? `Colisão: a posição ${i} já tinha chave. ${k} entra no início da lista.` : `Posição ${i} estava vazia: ${k} entra.`, { row: i, ok: it.id });
        const a = t.n / t.m;
        r.step(9, `α = ${t.n}/${t.m} = ${a.toFixed(2).replace('.', ',')}${a > 1 ? ' > 1: hora do rehash.' : '.'}`, { row: i, ok: it.id, result: a > 1 ? undefined : 'ok' });
        if (a > 1) {
          const om = t.m, nm = nextPrime(2 * t.m), all = t.b.flat();
          t.m = nm; t.b = Array.from({ length: nm }, () => []);
          for (const x of all) t.b[hdiv(x.k, nm)].unshift(x);
          r.step(9, `Nova tabela com m = ${nm} (próximo primo ≥ ${2 * om}). Todas as chaves foram redistribuídas com k mod ${nm}. As listas encurtaram.`, { result: 'ok' });
        }
      } },
      { label: 'Buscar', arg: 'num', def: 17, code: 'he_busca', run(t, k, r) {
        const i = hdiv(k, t.m);
        r.step(1, `Vai direto à posição h(${k}) = ${i}. Só esta lista é percorrida.`, { row: i });
        for (const it of t.b[i]) {
          if (it.k === k) { r.step(2, `Achou ${k}.`, { row: i, ok: it.id, result: 'ok' }); return; }
          r.step(2, `${it.k} ≠ ${k}, segue na lista.`, { row: i, on: it.id });
        }
        r.step(3, `Fim da lista: ${k} não está na tabela.`, { row: i, result: 'bad' });
      } },
      { label: 'Remover', arg: 'num', def: 3, code: 'he_remove', run(t, k, r) {
        const i = hdiv(k, t.m);
        r.step(1, `Posição h(${k}) = ${i}.`, { row: i });
        const j = t.b[i].findIndex(it => it.k === k);
        t.b[i].slice(0, j < 0 ? undefined : j).forEach(it => r.step(3, `${it.k} ≠ ${k}.`, { row: i, on: it.id }));
        if (j < 0) { r.step(10, `${k} não está na tabela.`, { row: i, result: 'bad' }); return; }
        r.step(4, `Achou ${k}: o ponteiro anterior passa a apontar para o próximo.`, { row: i, bad: t.b[i][j].id });
        t.b[i].splice(j, 1); t.n--;
        r.step(6, `free. n = ${t.n}.`, { row: i, result: 'ok' });
      } },
    ],
    render(f) {
      const t = f.state, hl = f.hl, RH = Math.min(40, 280 / t.m);
      let out = '';
      for (let i = 0; i < t.m; i++) {
        const y = 14 + i * RH, bh = RH - 8;
        out += S.box('b' + i, 36, y, 44, bh, '[' + i + ']', 'idx' + (hl.row === i ? ' hl' : ''));
        if (!t.b[i].length) out += S.text('nil' + i, 100, y + bh / 2, '∅', 'small');
        t.b[i].forEach((it, j) => {
          const x = 108 + j * 76;
          out += S.arrow('a' + it.id, x - 22, y + bh / 2, x - 2, y + bh / 2);
          out += S.box('k' + it.id, x, y, 50, bh, it.k, hl.ok === it.id ? 'ok' : hl.bad === it.id ? 'bad' : hl.on === it.id ? 'visit' : '');
        });
      }
      const maxLen = Math.max(4, ...t.b.map(l => l.length));
      return { svg: out, w: Math.max(560, 140 + maxLen * 76), h: Math.max(240, 24 + t.m * RH) };
    },
    side: f => `<span class="kv">m = <b>${f.state.m}</b></span><span class="kv">n = <b>${f.state.n}</b></span><span class="kv">α = n/m = <b>${(f.state.n / f.state.m).toFixed(2).replace('.', ',')}</b></span><span class="kv">limite: α ≤ 1</span>`,
  };

  /* ---------- Endereçamento aberto ---------- */
  const PER_ROW = 12;
  const aberta = {
    name: 'Endereçamento aberto',
    intro: 'Tudo fica no próprio vetor. Se h(k) está ocupada, tenta a próxima (sondagem linear). Ao remover, a posição vira uma lápide (†), senão a busca de outras chaves pararia no buraco.',
    file: 'estruturas/06-tabelas-hash/hash.c',
    code: {
      ha_insere: [
        'bool ha_insere(HashAberta *h, int chave, int valor) {',
        '    int i = ha_procura(h, chave);',
        '    if (i >= 0) { h->slots[i].valor = valor; return true; }',
        '    /* fator de carga (contando lápides) <= 0.5 mantém sondagens curtas */',
        '    if (2 * (h->n + h->removidos + 1) > h->m && !ha_rehash(h, 2 * h->m)) return false;',
        '    i = hash_divisao(chave, h->m);',
        '    while (h->slots[i].estado == OCUPADO) i = (i + 1) % h->m;',
        '    if (h->slots[i].estado == REMOVIDO) h->removidos--;   /* reaproveita lápide */',
        '    h->slots[i] = (Slot){ chave, valor, OCUPADO };',
        '    h->n++;',
        '    return true;',
        '}'],
      ha_procura: [
        '/* Retorna o índice da chave, ou -1. Sondagem linear: h(k), h(k)+1, ... */',
        'static int ha_procura(const HashAberta *h, int chave) {',
        '    int i = hash_divisao(chave, h->m);',
        '    for (int t = 0; t < h->m; t++, i = (i + 1) % h->m) {',
        '        if (h->slots[i].estado == LIVRE) return -1;   /* fim da sondagem */',
        '        if (h->slots[i].estado == OCUPADO && h->slots[i].chave == chave) return i;',
        '    }',
        '    return -1;',
        '}'],
      ha_remove: [
        'bool ha_remove(HashAberta *h, int chave) {',
        '    int i = ha_procura(h, chave);',
        '    if (i < 0) return false;',
        '    /* não pode virar LIVRE: quebraria a cadeia de sondagem de outras chaves */',
        '    h->slots[i].estado = REMOVIDO;',
        '    h->n--;',
        '    h->removidos++;',
        '    return true;',
        '}'],
    },
    curves: ['1', 'n'],
    complexity: [['inserir / buscar / remover', 'O(1)', 'O(1)', 'O(n)'], ['rehash', 'O(n)', 'O(n)', 'O(n)']],
    note: 'Com sondagem linear surgem "aglomerados": blocos ocupados contíguos que crescem e deixam as sondagens longas. Por isso o limite de α é 0,5.',
    init() {
      const t = { m: 11, s: Array(11).fill(null), n: 0, rem: 0 };
      for (const k of [1, 12, 23, 5]) { let i = hdiv(k, 11); while (t.s[i]) i = (i + 1) % 11; t.s[i] = { k, id: uid++, st: 'O' }; t.n++; }
      return t;
    },
    ops: [
      { label: 'Inserir', arg: 'num', def: 34, auto: () => rnd(1, 99), primary: true, code: 'ha_insere', run(t, k, r) {
        // ha_procura (simplificado na animação)
        let i = hdiv(k, t.m);
        for (let c = 0; c < t.m; c++, i = (i + 1) % t.m) {
          const sl = t.s[i];
          if (!sl) break;
          if (sl.st === 'O' && sl.k === k) { r.step(2, `${k} já está na posição ${i}: atualiza o valor.`, { ok: i, result: 'ok' }); return; }
        }
        r.step(1, `ha_procura: ${k} ainda não está na tabela.`, {});
        if (2 * (t.n + t.rem + 1) > t.m) {
          const nm = nextPrime(2 * t.m), old = t.s.filter(x => x && x.st === 'O');
          r.step(4, `2 × (${t.n} + ${t.rem} + 1) = ${2 * (t.n + t.rem + 1)} > ${t.m}: α passaria de 0,5. Rehash para m = ${nm}.`, {});
          t.m = nm; t.s = Array(nm).fill(null); t.n = 0; t.rem = 0;
          for (const x of old) { let j = hdiv(x.k, nm); while (t.s[j]) j = (j + 1) % nm; t.s[j] = x; t.n++; }
          r.step(4, `Reinseriu as ${old.length} chaves com k mod ${nm}. As lápides sumiram.`, {});
        }
        i = hdiv(k, t.m);
        r.step(5, `h(${k}) = ${k} mod ${t.m} = ${i}.`, { on: i });
        while (t.s[i] && t.s[i].st === 'O') {
          r.step(6, `Posição ${i} ocupada por ${t.s[i].k}: colisão, tenta a próxima.`, { on: i, bad: i });
          i = (i + 1) % t.m;
          r.step(6, `Sonda a posição ${i}.`, { on: i });
        }
        const reuse = t.s[i] && t.s[i].st === 'R';
        if (reuse) t.rem--;
        t.s[i] = { k, id: uid++, st: 'O' }; t.n++;
        r.step(reuse ? 7 : 8, reuse ? `Posição ${i} tem lápide: reaproveita.` : `Posição ${i} livre: grava ${k}.`, { ok: i, result: 'ok' });
      } },
      { label: 'Buscar', arg: 'num', def: 23, code: 'ha_procura', run(t, k, r) {
        let i = hdiv(k, t.m);
        r.step(2, `Começa em h(${k}) = ${i}.`, { on: i });
        for (let c = 0; c < t.m; c++, i = (i + 1) % t.m) {
          const sl = t.s[i];
          if (!sl) { r.step(4, `Posição ${i} LIVRE: a sondagem acaba. ${k} não está na tabela.`, { on: i, result: 'bad' }); return; }
          if (sl.st === 'O' && sl.k === k) { r.step(5, `Achou ${k} na posição ${i} após ${c + 1} sondagens.`, { ok: i, result: 'ok' }); return; }
          r.step(3, sl.st === 'R' ? `Posição ${i} é lápide: não para, continua sondando.` : `${sl.k} ≠ ${k}: próxima.`, { on: i });
        }
        r.step(7, 'Deu a volta na tabela.', { result: 'bad' });
      } },
      { label: 'Remover', arg: 'num', def: 12, code: 'ha_remove', run(t, k, r) {
        let i = hdiv(k, t.m), found = -1;
        for (let c = 0; c < t.m; c++, i = (i + 1) % t.m) {
          const sl = t.s[i];
          if (!sl) break;
          if (sl.st === 'O' && sl.k === k) { found = i; break; }
          r.step(1, `ha_procura: posição ${i} não é ${k}.`, { on: i });
        }
        if (found < 0) { r.step(2, `${k} não está na tabela.`, { result: 'bad' }); return; }
        r.step(1, `Achou ${k} na posição ${found}.`, { bad: found });
        t.s[found].st = 'R'; t.n--; t.rem++;
        r.step(4, 'Marca REMOVIDO (lápide), não LIVRE. Busque uma chave que estava depois dela para ver por quê.', { on: found, result: 'ok' });
      } },
    ],
    render(f) {
      const t = f.state, hl = f.hl, BW = 42;
      let out = '';
      for (let i = 0; i < t.m; i++) {
        const x = 20 + (i % PER_ROW) * (BW + 6), y = 40 + Math.floor(i / PER_ROW) * 80;
        out += S.box('slot' + i, x, y, BW, 40, '', 'empty' + (hl.on === i ? ' hl' : ''), i);
        const sl = t.s[i];
        if (sl) {
          const cls = hl.ok === i ? 'ok' : hl.bad === i ? 'bad' : sl.st === 'R' ? 'tomb' : '';
          out += S.box('k' + sl.id, x + 3, y + 3, BW - 6, 34, sl.st === 'R' ? '†' + sl.k : sl.k, cls);
        }
      }
      if (hl.on !== undefined) { const x = 20 + (hl.on % PER_ROW) * (BW + 6) + BW / 2, y = 40 + Math.floor(hl.on / PER_ROW) * 80; out += S.tag('ip', x, y - 12, 'i ↓'); }
      return { svg: out, w: 40 + Math.min(t.m, PER_ROW) * (BW + 6), h: 60 + Math.ceil(t.m / PER_ROW) * 80 };
    },
    side: f => `<span class="kv">m = <b>${f.state.m}</b></span><span class="kv">ocupadas = <b>${f.state.n}</b></span><span class="kv">lápides = <b>${f.state.rem}</b></span><span class="kv">(n + lápides)/m = <b>${((f.state.n + f.state.rem) / f.state.m).toFixed(2).replace('.', ',')}</b></span><span class="kv">limite: 0,5</span>`,
  };

  registerUnit({
    id: 'hash', num: 'VI', icon: '#️⃣', short: 'Hash', title: 'Tabelas Hash',
    summary: 'Função hash pelo método da divisão, colisões por encadeamento ou endereçamento aberto, lápides e rehash.',
    theory: `
      <div><h3>A ideia</h3><p>Transformar a chave num índice com uma <b>função hash</b> <code>h(k)</code> e acessar o vetor direto: <b>O(1) em média</b>. Método da divisão: <code>h(k) = k mod m</code>, com <b>m primo</b> para espalhar melhor.</p></div>
      <div><h3>Colisões são inevitáveis</h3><p>Há mais chaves possíveis que posições (casa dos pombos). Tratamentos: <b>encadeamento separado</b> (uma lista por posição) ou <b>endereçamento aberto</b> (procura outra posição no próprio vetor).</p></div>
      <div><h3>Fator de carga e rehash</h3><p><code>α = n / m</code>. Quando passa do limite, aloca uma tabela maior (próximo primo ≥ 2m) e reinsere tudo. Custa O(n), mas é raro: <b>O(1) amortizado</b>.</p></div>`,
    modes: [enc, aberta],
    refs: [
      ['cormen', 'Cap. 11 (tabelas hash, encadeamento e endereçamento aberto).'],
      ['ziviani', 'Seção de transformação de chave (hashing).'],
      ['sedgewick', 'Seção 3.4 (hash tables).'],
      ['usfca', 'Animações de hashing com encadeamento e sondagem linear.'],
    ],
    exercises: [
      'No endereçamento aberto, remova 12 e depois busque 23. Por que a busca não para na posição 2?',
      'Insira chaves até forçar um rehash em cada modo. Qual o m novo?',
      'Por que m = 10 seria uma má escolha para chaves que terminam quase sempre em 0?',
    ],
    links: [
      ['Teoria da unidade (README)', 'estruturas/06-tabelas-hash/README.md'],
      ['hash.c: encadeamento, endereçamento aberto e rehash', 'estruturas/06-tabelas-hash/hash.c'],
      ['hash.h', 'estruturas/06-tabelas-hash/hash.h'],
    ],
  });
})();
