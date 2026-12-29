import { access, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { collections, experience, kingfisherCredit, latency, layout, profile, projects } from './content.mjs';

const out = new URL('./dist/', import.meta.url);
const source = new URL('./src/', import.meta.url);
const base = new URL(process.env.SITE_URL || 'https://3lucasz.github.io/portfolio/');
if (!['https:', 'http:'].includes(base.protocol) || base.search || base.hash) {
  throw new Error('SITE_URL must be a public HTTP(S) site address without a query or fragment.');
}
if (!base.pathname.endsWith('/')) base.pathname += '/';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const arrow = (symbol = '↗') => `<span class="arrow" aria-hidden="true">${symbol}</span>`;
const get = slug => projects.find(project => project.slug === slug);
const work = project => `work/${project.slug}/`;
const collectionPath = collection => `collections/${collection.slug}/`;
const homeTitle = 'Lucas Zheng | Systems & AI Infrastructure';
const homeDescription = 'Lucas Zheng, a UC Berkeley computer science student building systems, AI infrastructure, and creative tools.';
const publicURL = path => new URL(path, base).href;

function makeView(route) {
  const prefix = '../'.repeat(route.split('/').filter(Boolean).length);
  const url = target => /^(https?:|mailto:|#)/.test(target)
    ? target
    : prefix + (target === '' || target.endsWith('/') ? target + 'index.html' : target);
  const href = target => escape(url(target));
  const asset = file => href('assets/' + file);
  const ref = (target, label, className = '', symbol = '') =>
    `<a${className ? ` class="${className}"` : ''} href="${href(target)}">${escape(label)}${symbol ? arrow(symbol) : ''}</a>`;
  const img = (file, alt, { eager = false, className = '', size } = {}) =>
    `<img${className ? ` class="${className}"` : ''} src="${asset(file)}" alt="${escape(alt)}" ${size ? `width="${size[0]}" height="${size[1]}" ` : ''}${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  return { href, ref, asset, img };
}

function nav(view, route) {
  const home = !route;
  const section = id => home ? '#' + id : 'index.html#' + id;
  return `<header class="masthead wrap">
    <a class="monogram" href="${view.href('')}" aria-label="Lucas Zheng homepage">L<span>Z</span></a>
    <nav aria-label="Main navigation">
      ${view.ref(section('experience'), 'Experience')}
      ${view.ref(section('work'), 'Work')}
    </nav>
    ${view.ref('assets/' + profile.resume, 'Résumé', 'resume', '↗')}
  </header>`;
}

function social(view) {
  return `<div class="social-links">${view.ref(profile.github, 'GitHub', '', '↗')}${view.ref(profile.linkedin, 'LinkedIn', '', '↗')}${view.ref('mailto:' + profile.email, 'Email', '', '↗')}</div>`;
}

function footer(view) {
  return `<footer class="footer wrap">
    <div><span class="footer-name">Lucas Zheng</span>${view.ref('mailto:' + profile.email, profile.email, '', '↗')}</div>
    <div>${view.ref('index.html#work', 'Work')}${view.ref('assets/' + profile.resume, 'Résumé', '', '↗')}${view.ref(profile.github, 'GitHub', '', '↗')}${view.ref(profile.linkedin, 'LinkedIn', '', '↗')}</div>
  </footer>`;
}

function photo(view, item, options = {}) {
  return `<figure class="media-figure">
    <div class="media-image">${view.img(item.image, item.alt, options)}</div>
    ${item.caption ? `<figcaption>${escape(item.caption)}</figcaption>` : ''}
  </figure>`;
}

function film(view, item, { className = '', caption = true } = {}) {
  const video = `<video${className ? ` class="${className}"` : ''} autoplay muted loop playsinline preload="metadata" poster="${view.asset(item.poster)}" aria-label="${escape(item.alt)}">
      <source src="${view.asset(item.sources.webm)}" type="video/webm">
      <source src="${view.asset(item.sources.mp4)}" type="video/mp4">
    </video>`;
  return caption ? `<figure class="media-figure">
    <div class="media-image">${video}</div>
    ${item.caption ? `<figcaption>${escape(item.caption)}</figcaption>` : ''}
  </figure>` : video;
}

function compare(view, item, label, eager = false) {
  return `<figure class="media-figure comparison" data-compare="${escape(item.start)}">
    <div class="compare-image">
      ${view.img(item.image, item.alt, {eager})}
      ${view.img(item.overlay, item.overlayAlt, {className:'compare-overlay',eager})}
      <div class="compare-divider" aria-hidden="true"><span>↔</span></div>
    </div>
    <div class="compare-controls">
      <span>${escape(item.start)}</span>
      <input type="range" min="0" max="100" value="48" aria-label="${escape(label)}" hidden>
      <span>${escape(item.end)}</span>
    </div>
    <figcaption>${escape(item.caption)}</figcaption>
  </figure>`;
}

function benchmark() {
  const reduction = Math.round((1 - latency.tuned / latency.baseline) * 100);
  return `<figure class="benchmark media-figure">
    <div class="benchmark-panel">
      <div class="bench-head eyebrow">${escape(latency.label)}</div>
      <div class="bench-metric"><strong>${reduction}%</strong><span>lower latency</span></div>
      <div class="bench-bars">
        ${[['Baseline', latency.baseline], ['Wider tile', latency.tuned]].map(([label, value]) => `<div class="bench-row">
          <span>${escape(label)}</span><strong>${value} ${escape(latency.unit)}</strong>
          <div class="bar-track" aria-hidden="true"><span style="--bar:${value / latency.baseline * 100}%"></span></div>
        </div>`).join('')}
      </div>
    </div>
    <figcaption>${escape(latency.detail)}</figcaption>
  </figure>`;
}

function diagram(item, name, compact = false) {
  return `<figure class="media-figure diagram">
    <div class="diagram-panel">
      <p class="eyebrow">${escape(item.title)}</p>
      ${compact ? `<ol class="mini-pipeline">${item.steps.map(step => `<li><strong>${escape(step.name)}</strong><span>${escape(step.label)}</span></li>`).join('')}</ol>` :
        `<div class="trace">${item.steps.map((step, index) => `<details name="${escape(name)}"${index === 0 ? ' open' : ''}>
          <summary><strong>${escape(step.name)}</strong><span>${escape(step.label)}</span></summary>
          <p>${escape(step.detail)}</p>
        </details>`).join('')}</div>`}
    </div>
    <figcaption>${escape(item.caption)}</figcaption>
  </figure>`;
}

function fieldhaven(view, eager = false) {
  return `<figure class="media-figure fieldhaven-figure">
    <div class="fieldhaven-image">
      ${view.img('projects/fieldhaven.webp', 'A belted kingfisher perched on a stump', {eager,className:'bird-photo'})}
      ${view.img('projects/fieldhaven-museum.webp', 'The Fieldhaven Museum screen showing bird collections', {eager,className:'bird-ui'})}
    </div>
  </figure>`;
}

function fieldhavenCredit(view) {
  return `<details class="image-credit">
    <summary>Image credit</summary>
    <p>Belted kingfisher by ${view.ref(kingfisherCredit.source, kingfisherCredit.name)}. ${view.ref(kingfisherCredit.license, 'CC BY-SA 4.0')}. Cropped for display.</p>
  </details>`;
}

function pipelineViz() {
  const stages = ['IF', 'ID / EX', 'MEM / WB'];
  const instructions = ['I0', 'I1', 'I2', 'I3'];
  const cols = 6, x0 = 56, y0 = 30, cw = 35, ch = 44, rowH = 62, gapX = 5, gapY = 14;
  const right = x0 + cols * cw + (cols - 1) * gapX;
  const rows = stages.map((stage, r) => {
    const y = y0 + r * (rowH + gapY);
    return `<text class="pipe-stage" x="${x0 - 8}" y="${y + ch / 2 + 3}" text-anchor="end">${escape(stage)}</text>
      <line class="pipe-guide" x1="${x0}" x2="${right}" y1="${y + ch / 2}" y2="${y + ch / 2}"/>`;
  }).join('');
  const cycles = Array.from({ length: cols }, (_, c) =>
    `<text class="pipe-cycle" x="${x0 + c * (cw + gapX) + cw / 2}" y="${y0 - 11}" text-anchor="middle">C${c + 1}</text>`).join('');
  const tokens = instructions.map((name, i) => stages.map((_, r) => {
    const x = x0 + (i + r) * (cw + gapX), y = y0 + r * (rowH + gapY);
    return `<g class="pipe-token" style="--c:${i + r}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}"/><text x="${x + cw / 2}" y="${y + ch / 2 + 4}" text-anchor="middle">${name}</text></g>`;
  }).join('')).join('');
  const bottom = y0 + stages.length * rowH + (stages.length - 1) * gapY;
  return `<svg class="pipeline" viewBox="0 0 300 ${bottom + 42}" role="img" aria-label="Timing diagram: four instructions move through the IF, ID/EX, and MEM/WB stages over six clock cycles.">
    <title>Three-stage pipeline timing</title>
    ${cycles}${rows}${tokens}
    <line class="pipe-axis" x1="${x0}" x2="${right}" y1="${bottom + 16}" y2="${bottom + 16}"/>
    <path class="pipe-axis" d="M${right - 6} ${bottom + 12} L${right} ${bottom + 16} L${right - 6} ${bottom + 20}"/>
    <text class="pipe-cycle" x="${x0}" y="${bottom + 32}">one column = one clock cycle</text>
  </svg>`;
}

function processor(view, linked) {
  const project = get('risc-v');
  const plate = `<div class="processor-mat">
      <div class="processor-plate${linked ? ' is-pipeline' : ''}">
        <div class="plate-header eyebrow">RISC-V ${linked ? 'pipeline' : 'floorplan'} ${linked ? arrow() : ''}</div>
        <div class="plate-body">
          ${linked ? `<div class="pipeline-viz">${pipelineViz()}</div>` :
            `<div class="silicon">${view.img(layout.image, layout.alt, { eager: true, size: [1000,1330] })}</div>`}
          <div class="plate-details">
            <div><strong>3</strong><span>pipeline stages</span></div>
            <div><strong>19.375<small> ns</small></strong><span>post-route critical path</span></div>
            <p>Verilog<br>SkyWater 130 nm</p>
          </div>
        </div>
      </div>
    </div>`;
  return `<figure class="processor media-figure">
    ${linked ? `<a class="processor-link" href="${view.href(work(project))}" aria-label="Read the RISC-V case study">${plate}</a>` :
      `${plate}<figcaption>${escape(layout.caption)}</figcaption>`}
  </figure>`;
}

function media(view, item, label) {
  switch (item.type) {
    case 'comparison': return compare(view, item, label, true);
    case 'benchmark': return benchmark();
    case 'layout': return processor(view, false);
    case 'flow': return diagram(item, 'request-flow');
    case 'fieldhaven': return fieldhaven(view, true);
    case 'image': return photo(view, item, {eager:true});
    case 'video': return film(view, item);
    default: throw new Error('Unknown media type ' + item.type);
  }
}

function home(view) {
  const current = projects.filter(project => project.group === 'current');
  const systems = projects.filter(project => project.group === 'systems');
  const creative = projects.filter(project => project.group === 'creative' && project.slug !== 'reconstructing-color');

  const projectRow = project => {
    const preview = ['image', 'video'].includes(project.media?.type) ? project.media : null;
    const previewMarkup = !preview ? '' :
      preview.type === 'video' ? film(view, preview, { className: 'row-preview', caption: false }) :
      view.img(preview.image, preview.alt, { className: 'row-preview' });
    return `<a class="experience-row project-row${preview ? ' has-preview' : ''}" href="${view.href(work(project))}">
        <div><h3>${escape(project.title)}${arrow()}</h3><p>${escape(project.category)}</p></div>
        <p>${escape(project.description)}</p>${previewMarkup}
      </a>`;
  };
  const collectionRow = collection => `<a class="experience-row project-row" href="${view.href(collectionPath(collection))}">
        <div><h3>${escape(collection.title)}${arrow()}</h3><p>Collection</p></div>
        <p>${escape(collection.description)}</p>
      </a>`;

  return `<main id="main" class="wrap home">
    <section class="hero" aria-labelledby="intro">
      <div class="hero-copy">
        <h1 id="intro"><span>Lucas</span> <span>Zheng</span></h1>
        <p class="hero-focus">${escape(profile.headline)}</p>
        <p class="hero-intro">${escape(profile.intro)}</p>
        ${social(view)}
      </div>
    </section>

    ${current.map(project => `<a class="current" href="${view.href(work(project))}">
      <span class="current-status eyebrow"><i aria-hidden="true"></i>${escape(project.status)}</span>
      <strong>${escape(project.title)}</strong>${arrow()}
    </a>`).join('')}

    <section class="editorial-section experience" id="experience">
      <h2>Experience</h2>
      <div class="experience-list">${experience.map(item => `<article class="experience-row">
        <div><h3>${escape(item.company)}</h3><p>${escape(item.role)}</p><span class="role-date">${escape(item.period)}</span></div>
        <p>${escape(item.contribution)}</p>
      </article>`).join('')}</div>
    </section>

    <section class="editorial-section work" id="work">
      <h2>Selected work</h2>
      <div class="experience-list">${systems.map(projectRow).join('')}</div>
    </section>

    <section class="editorial-section work creative-work" id="creative">
      <h2>Creative work</h2>
      <div class="experience-list">${creative.map(projectRow).join('')}${collections.map(collectionRow).join('')}</div>
    </section>
  </main>`;
}

function projectPage(view, project) {
  const siblings = projects.filter(item => item !== project);
  const next = projects[projects.indexOf(project) + 1] || siblings[0];
  return `<main id="main" class="wrap case">
    <div class="case-top">${view.ref('index.html#work', 'Selected work', 'back-link', '←')}</div>
    <header class="case-heading">
      <div>
        <p class="eyebrow">${escape(project.category)}${project.status ? ` <span class="case-status">· ${escape(project.status)}</span>` : ''}</p>
        <h1>${escape(project.title)}</h1>
        <p class="case-description">${escape(project.description)}</p>
      </div>
      <div class="case-meta">
        ${project.metric ? `<div class="case-metric"><strong>${escape(project.metric[0])}</strong><span>${escape(project.metric[1])}</span></div>` : ''}
        <p>${escape(project.context)}</p><p>${escape(project.stack)}</p>
        ${project.links.length ? `<div class="case-links">${project.links.map(([label, url]) => view.ref(url, label, 'text-link', '↗')).join('')}</div>` : ''}
      </div>
    </header>
    <div class="case-showcase${project.diagram ? ' case-with-diagram' : ''}">
      <div class="case-hero case-${project.slug}">${media(view, project.media, 'Image comparison')}</div>
      ${project.diagram ? diagram(project.diagram, 'instruction-trace') : ''}
    </div>
    <div class="case-article">
      ${project.sections.map(section => `<section class="case-section"><h2>${escape(section.title)}</h2><p>${escape(section.text)}</p></section>`).join('')}
    </div>
    ${project.gallery ? `<div class="case-gallery">${project.gallery.map(item => photo(view, item)).join('')}</div>` : ''}
    ${project.slug === 'fieldhaven' ? fieldhavenCredit(view) : ''}
    <a class="next-project" href="${view.href(work(next))}"><span class="eyebrow">Next project</span><strong>${escape(next.title)}</strong>${arrow()}</a>
  </main>`;
}

function collectionPage(view, collection) {
  return `<main id="main" class="wrap archive-page">
    <div class="case-top">${view.ref('index.html#creative', 'Creative work', 'back-link', '←')}</div>
    <header class="archive-heading"><div><h1>${escape(collection.title)}</h1><p>${escape(collection.description)}</p></div>
      ${view.ref(collection.original, 'Open original portfolio', 'text-link', '↗')}</header>
    <div class="archive-items">${collection.items.map(item => `<article class="archive-row${item.image ? '' : ' archive-text-row'}">
      ${item.image ? `<div class="archive-art">${view.img(item.image, '')}</div>` : ''}
      <div><p class="eyebrow">${escape(item.kind)}</p><h2>${escape(item.title)}</h2><p>${escape(item.description)}</p>
      ${view.ref(item.href, 'Original project', 'text-link', '↗')}
      ${item.video ? `<details class="archive-demo"><summary>Watch the original demo</summary>
        <video controls playsinline preload="none" poster="${view.asset(item.image)}" aria-label="${escape(item.title + ' silent project demonstration')}">
          <source src="${view.asset(item.video.replace(/\.mp4$/, '.webm'))}" type="video/webm">
          <source src="${view.asset(item.video)}" type="video/mp4">
          ${view.ref('assets/' + item.video, 'Open demo video')}
        </video></details>` : ''}
      </div>
    </article>`).join('')}</div>
  </main>`;
}

async function socialImage(key) {
  try {
    await access(new URL('assets/social/' + key + '.jpg', source));
    return 'assets/social/' + key + '.jpg';
  } catch {
    return 'assets/social/home.jpg';
  }
}

async function page({ route, key, title, description, render }) {
  const view = makeView(route);
  const image = publicURL(await socialImage(key));
  const canonical = publicURL(route);
  const schema = route ? null : {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: canonical,
    jobTitle: 'Systems & AI Infrastructure Engineer',
    affiliation: { '@type': 'CollegeOrUniversity', name: 'University of California, Berkeley' },
    sameAs: [profile.github, profile.linkedin],
  };
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${escape(canonical)}">
  <meta property="og:type" content="${route.startsWith('work/') ? 'article' : 'website'}">
  <meta property="og:site_name" content="Lucas Zheng">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:image" content="${escape(image)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${escape(image)}">
  <meta name="twitter:image:alt" content="${escape(title)}">
  <meta name="theme-color" content="#f3f1e9">
  <link rel="icon" href="${view.asset('favicon.png')}" type="image/png">
  <link rel="stylesheet" href="${view.href('site.css')}">
  <script defer src="${view.href('site.js')}"></script>
  ${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  ${nav(view, route)}
  ${render(view)}
  ${footer(view)}
</body>
</html>`;
}

const pages = [
  { route:'', key:'home', title:homeTitle, description:homeDescription, render:home },
  ...projects.map(project => ({
    route: work(project),
    key: project.slug,
    title: project.title + ' | Lucas Zheng',
    description: project.description,
    render: view => projectPage(view, project),
  })),
  ...collections.map(collection => ({
    route: collectionPath(collection),
    key: collection.slug,
    title: collection.title + ' | Lucas Zheng',
    description: collection.description,
    render: view => collectionPage(view, collection),
  })),
];

await rm(out, { recursive:true, force:true });
await mkdir(out, { recursive:true });
await Promise.all([
  cp(new URL('assets/', source), new URL('assets/', out), { recursive:true }),
  cp(new URL('site.css', source), new URL('site.css', out)),
  cp(new URL('site.js', source), new URL('site.js', out)),
  writeFile(new URL('.nojekyll', out), ''),
  writeFile(new URL('robots.txt', out), 'User-agent: *\nAllow: /\nSitemap: ' + publicURL('sitemap.xml') + '\n'),
  writeFile(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(item => `  <url><loc>${escape(publicURL(item.route))}</loc></url>`).join('\n')}
</urlset>\n`),
  ...pages.map(async item => {
    const directory = new URL(item.route, out);
    await mkdir(directory, { recursive:true });
    await writeFile(new URL('index.html', directory), await page(item));
  }),
]);

console.log(`Built ${pages.length} pages for ${base.href}`);
