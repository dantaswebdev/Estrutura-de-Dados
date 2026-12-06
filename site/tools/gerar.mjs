// Gera as páginas estáticas do site (uma por unidade), o sitemap e o robots.txt.
// Uso: node site/tools/gerar.mjs   (sem dependências; rode de novo ao mudar o conteúdo)
// O texto de cada página sai das mesmas funções que o navegador usa (js/core.js),
// então o HTML que o Google lê é o mesmo que a pessoa vê.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = ['core.js', 'referencias.js', 'questoes.js', 'u1-analise.js', 'u2-listas.js', 'u3-pilhas-filas.js', 'u4-arvores.js', 'u5-grafos.js', 'u6-hash.js'];

const ctx = vm.createContext({ console, structuredClone });
for (const f of SCRIPTS) vm.runInContext(readFileSync(join(DIR, 'js', f), 'utf8'), ctx, { filename: f });
const { UNITS, REFS, QUESTOES, SITE, homeHTML, unitHTML, refsPageHTML, quizPageHTML, navHTML, slug } = vm.runInContext('({ UNITS, REFS, QUESTOES, SITE, homeHTML, unitHTML, refsPageHTML, quizPageHTML, navHTML, slug })', ctx);

const NAME = 'Visualizador de Estruturas de Dados';
// títulos curtos (até ~60 caracteres) com os termos que as pessoas buscam
const TITLES = {
  analise: 'Análise de algoritmos: Big-O, busca binária e ordenação',
  listas: 'Listas encadeadas em C: simples, dupla e circular',
  'pilhas-filas': 'Pilhas e filas em C: vetor, encadeada e fila circular',
  arvores: 'Árvores em C: ABB, AVL e heap passo a passo',
  grafos: 'Grafos: BFS, DFS, Dijkstra e ordenação topológica',
  hash: 'Tabela hash: encadeamento e endereçamento aberto',
};
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const cut = (s, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…');
const json = o => JSON.stringify(o, null, 0).replace(/</g, '\\u003c');

function page({ path, root, id, title, desc, body, ld }) {
  const url = SITE + path;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${attr(title)}</title>
  <meta name="description" content="${attr(desc)}">
  <link rel="canonical" href="${url}">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#18221f">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="${NAME}">
  <meta property="og:title" content="${attr(title)}">
  <meta property="og:description" content="${attr(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Árvore binária de busca desenhada passo a passo ao lado do código em C">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🗂️</text></svg>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=JetBrains+Mono:wght@400;600&family=Kalam:wght@400;700&display=swap">
  <link rel="stylesheet" href="${root}css/style.css">
  <script type="application/ld+json">${json(ld)}</script>
</head>
<body data-page="${id}" data-root="${root}">
  <header class="top">
    <a class="brand" href="${root}"><svg class="logo" viewBox="0 0 40 24" aria-hidden="true"><rect x="1" y="5" width="14" height="14" rx="2"/><rect x="25" y="5" width="14" height="14" rx="2"/><path d="M15 12h8m-3-3 3 3-3 3"/></svg>Estruturas de Dados</a>
    <nav class="nav" aria-label="Unidades">${navHTML(root, id)}</nav>
  </header>
  <main id="main">${body}
  </main>
  <footer class="foot">
    Feito para a disciplina de Estrutura de Dados do Centro de Informática da UFPB.
    O código de todas as estruturas está <a href="https://github.com/dantaswebdev/Estrutura-de-Dados" target="_blank" rel="noopener">no GitHub</a>.
  </footer>
${SCRIPTS.map(f => `  <script src="${root}js/${f}"></script>`).join('\n')}
</body>
</html>
`;
}

const website = { '@type': 'WebSite', '@id': SITE + '#site', name: NAME, url: SITE, inLanguage: 'pt-BR' };
const crumbs = (...items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });

const out = [];
const write = (path, html) => {
  const file = join(DIR, path || '.', path.endsWith('.html') ? '' : 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  out.push(path);
};

write('', page({
  path: '', root: './', id: '',
  title: 'Estruturas de Dados em C: visualizador interativo passo a passo',
  desc: 'Veja listas, pilhas, filas, árvores, grafos e tabelas hash funcionando passo a passo, com a linha do código C marcada e a complexidade de cada operação.',
  body: homeHTML('./'),
  ld: { '@context': 'https://schema.org', '@graph': [website, {
    '@type': 'ItemList', name: 'Unidades', itemListElement: UNITS.map((u, i) => ({ '@type': 'ListItem', position: i + 1, name: u.title, url: `${SITE}${u.id}/` })),
  }] },
}));

for (const u of UNITS) {
  const modes = u.modes.map(m => m.name);
  const desc = cut(`${plain(u.summary)} Animações passo a passo de ${modes.join(', ')}, com código C e complexidade.`);
  write(`${u.id}/`, page({
    path: `${u.id}/`, root: '../', id: u.id,
    title: TITLES[u.id] || `${u.title} | Estruturas de Dados`,
    desc,
    body: unitHTML(u, 0, '../'),
    ld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'LearningResource', name: `${u.title} (Unidade ${u.num})`, description: desc, url: `${SITE}${u.id}/`, inLanguage: 'pt-BR',
        learningResourceType: 'Simulação interativa', educationalLevel: 'Ensino superior', isAccessibleForFree: true,
        teaches: modes, isPartOf: { '@id': SITE + '#site' } },
      crumbs(['Início', SITE], [u.title, `${SITE}${u.id}/`]),
    ] },
  }));
}

const nQ = Object.values(QUESTOES).reduce((a, l) => a + l.length, 0);
write('questionarios/', page({
  path: 'questionarios/', root: '../', id: 'questionarios',
  title: 'Questões de Estrutura de Dados com gabarito comentado',
  desc: `${nQ} questões de Estrutura de Dados (Big-O, listas, pilhas, filas, árvores, grafos e hash): múltipla escolha e certo ou errado, com pontuação e explicação.`,
  body: quizPageHTML('../', ''),
  ld: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Quiz', name: 'Questionários de Estrutura de Dados', url: `${SITE}questionarios/`, inLanguage: 'pt-BR', educationalLevel: 'Ensino superior',
      isAccessibleForFree: true, about: UNITS.map(u => ({ '@type': 'Thing', name: u.title })), isPartOf: { '@id': SITE + '#site' } },
    crumbs(['Início', SITE], ['Questionários', `${SITE}questionarios/`]),
  ] },
}));

write('referencias/', page({
  path: 'referencias/', root: '../', id: 'referencias',
  title: 'Bibliografia de Estrutura de Dados: livros e materiais',
  desc: 'Livros de Estrutura de Dados (Tenenbaum, Cormen, Celes, Szwarcfiter, Ziviani, Sedgewick) e material gratuito, com o capítulo certo para cada assunto.',
  body: refsPageHTML('../'),
  ld: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: 'Referências', url: `${SITE}referencias/`, inLanguage: 'pt-BR', isPartOf: { '@id': SITE + '#site' },
      hasPart: Object.values(REFS).filter(r => r.group !== 'online').map(r => ({ '@type': 'Book', name: r.title, author: r.who, bookEdition: r.ed })) },
    crumbs(['Início', SITE], ['Referências', `${SITE}referencias/`]),
  ] },
}));

// 404 com caminhos absolutos: o GitHub Pages serve este arquivo em qualquer URL que não exista
writeFileSync(join(DIR, '404.html'), page({
  path: '404.html', root: '/', id: '404',
  title: 'Página não encontrada | Estruturas de Dados', desc: 'Esta página não existe.',
  body: `<section class="panel"><h1>Página não encontrada</h1><p>Esse endereço não existe. Escolha uma unidade no menu ou <a href="/">volte ao início</a>.</p></section>`,
  ld: { '@context': 'https://schema.org', ...website },
}).replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n  <meta name="viewport"').replace(/\n  <link rel="canonical"[^\n]*/, ''));

const today = process.env.SITEMAP_DATE || '';
writeFileSync(join(DIR, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${out.map(p => `  <url><loc>${SITE}${p}</loc>${today ? `<lastmod>${today}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
// Com domínio próprio o site fica na raiz, então o robots.txt vale e aponta o sitemap.
writeFileSync(join(DIR, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`gerou ${out.length} páginas, 404.html, sitemap.xml e robots.txt`);
