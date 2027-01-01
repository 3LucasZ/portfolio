import { access, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { collections, education, experience, layout, profile, projects } from './content.mjs';
import { stackTitle, stackTour, stackWalkthrough } from './stack/tour.mjs';
import { filmPage } from './stack/film.mjs';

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
const rich = value => escape(value)
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a class="inline-link" href="$2" target="_blank" rel="noopener">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const arrow = (symbol = '↗') => `<span class="arrow" aria-hidden="true">${symbol}</span>`;
const get = slug => projects.find(project => project.slug === slug);
const work = project => `work/${project.slug}/`;
const collectionPath = collection => `collections/${collection.slug}/`;
const homeTitle = 'Lucas Zheng | Systems & AI Infrastructure';
const homeDescription = 'Lucas Zheng, a UC Berkeley computer science student interested in building efficient systems across the computing stack.';
const publicURL = path => new URL(path, base).href;

/* Styles and scripts are inlined so every page is self-contained: it renders
   and animates even if a browser restores it from history without refetching
   subresources. Font URLs inside CSS are rebased to each page's depth. */
const sourceFile = name => readFile(new URL(name, source), 'utf8');
const [siteCss, stackCss, filmCss, siteJs, filmJs] = await Promise.all([
  sourceFile('site.css'), sourceFile('stack-tour.css'), sourceFile('stack-film.css'),
  sourceFile('site.js'), sourceFile('stack-film.js'),
]);
const rebaseCss = (css, prefix) => css.replace(/url\((["']?)assets\//g, `url($1${prefix}assets/`);
const inlineScript = js => js.replace(/<\/script/gi, '<\\/script');
const diagramFiles = [
  'fc1-weight-tiling.svg', 'conv1-patch-packing.svg', 'conv1-border-padding.svg', 'conv2-spatial-tiling.svg',
  'canny-stage-breakdown.svg', 'canny-separable-gaussian.svg', 'canny-boundary-specialization.svg', 'canny-gradient-direction.svg',
  'canny-row-buffer.svg', 'canny-openmp-rows.svg', 'canny-speedup-milestones.svg',
];
const diagrams = Object.fromEntries(await Promise.all(diagramFiles.map(async name => [name, await sourceFile('diagrams/' + name)])));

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
  return { href, ref, asset, img, prefix };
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

function cannyCardChart(project) {
  const { title, note, rows } = project.cardChart;
  const max = Math.max(...rows.map(([, value]) => value));
  return `<div class="perf-chart perf-chart--workloads">
      <div class="perf-head"><span>${escape(title)}</span><span>${escape(note)}</span></div>
      ${rows.map(([label, value]) => `<div class="perf-row"><span class="perf-label">${escape(label)}</span><span class="perf-track" aria-hidden="true"><i${value === max ? ' class="is-opt"' : ''} style="--w:${(value / max * 100).toFixed(1)}%"></i></span><span class="perf-value">${value.toFixed(3)}×</span></div>`).join('')}
    </div>`;
}

function neuronCoreVisual() {
  const engines = [
    { name: 'Tensor Engine', y: 37, hot: true },
    { name: 'Vector Engine', y: 64 },
    { name: 'Scalar Engine', y: 91 },
    { name: 'GPSIMD Engine', y: 118 },
  ];
  const head = (id, fill) => `<marker id="${id}" viewBox="0 0 8 8" refX="6.4" refY="4" markerWidth="5.5" markerHeight="5.5" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M1.2 1.2L6.8 4L1.2 6.8Z" fill="${fill}"/></marker>`;
  return `<svg class="work-svg nc-diagram" viewBox="0 0 360 204" role="img" aria-label="Diagram of a Trainium NeuronCore: HBM connects to the SBUF buffer, which feeds Tensor, Vector, Scalar, and GPSIMD engines through sequencing queues; the Tensor, Vector, and Scalar engines write results into PSUM.">
        <defs>${head('nc-head', '#456250')}${head('nc-head-hot', '#916034')}</defs>
        <rect class="nc-panel" x="4" y="6" width="352" height="152" rx="2.5"/>
        <text class="visual-label" x="14" y="20">NeuronCore</text>
        <rect class="nc-buffer" x="14" y="31" width="58" height="112" rx="2"/>
        <text class="nc-buffer-name" x="43" y="91" text-anchor="middle">SBUF</text>
        <rect class="nc-buffer" x="284" y="34" width="62" height="26" rx="2"/>
        <text class="nc-buffer-name nc-buffer-name--sm" x="315" y="51" text-anchor="middle">PSUM</text>
        <rect class="nc-sync" x="284" y="118" width="62" height="20" rx="1.6"/>
        <text class="nc-sync-name" x="315" y="131" text-anchor="middle">Sync Engine</text>
        ${engines.map(({ name, y, hot }) => `<g>
          <rect class="nc-seq" x="88" y="${y}" width="19" height="20" rx="1.4"/>
          <text class="nc-seq-name" x="97.5" y="${y + 12.6}" text-anchor="middle">SEQ</text>
          <rect class="nc-engine${hot ? ' is-hot' : ''}" x="109" y="${y}" width="137" height="20" rx="1.6"/>
          <text class="nc-name${hot ? ' is-light' : ''}" x="177.5" y="${y + 13.2}" text-anchor="middle">${name}</text>
        </g>`).join('')}
        <path class="nc-arrow is-hot" d="M72 47H88" marker-end="url(#nc-head-hot)"/>
        <path class="nc-arrow" d="M72 74H88" marker-start="url(#nc-head)" marker-end="url(#nc-head)"/>
        <path class="nc-arrow" d="M72 101H88" marker-start="url(#nc-head)" marker-end="url(#nc-head)"/>
        <path class="nc-arrow" d="M72 128H88" marker-start="url(#nc-head)" marker-end="url(#nc-head)"/>
        <path class="nc-arrow is-hot" d="M246 47H284" marker-end="url(#nc-head-hot)"/>
        <path class="nc-arrow" d="M246 74H300V60" marker-end="url(#nc-head)"/>
        <path class="nc-arrow" d="M246 101H320V60" marker-end="url(#nc-head)"/>
        <path class="nc-arrow" d="M43 143V168" marker-start="url(#nc-head)" marker-end="url(#nc-head)"/>
        <rect class="nc-buffer" x="4" y="168" width="352" height="28" rx="2.5"/>
        <text class="nc-buffer-name" x="180" y="186" text-anchor="middle">HBM</text>
      </svg>`;
}

function pipelineVisual() {
  const boxes = [
    { x: 4, name: 'IF', sub: 'Fetch', exec: false },
    { x: 128, name: 'EX', sub: 'Decode · ALU', exec: true },
    { x: 252, name: 'MEM/WB', sub: 'Memory · WB', exec: false },
  ];
  return `<svg class="work-svg" viewBox="0 0 360 152" role="img" aria-label="Three-stage pipeline diagram: IF to EX to MEM/WB, with synchronous instruction and data memories at the stage boundaries">
    <path d="M108 59H128M232 59H252" stroke="#456250" stroke-width="1.3" fill="none"/>
    <path d="M118 24V96M242 24V96" stroke="#9d6439" stroke-width="1" stroke-dasharray="2 4" fill="none" opacity=".75"/>
    ${boxes.map(({ x, name, sub, exec }) => `<g>
      <rect x="${x}" y="30" width="104" height="58" rx="2.5" fill="${exec ? '#2f5444' : '#f5f2e8'}" stroke="${exec ? '#2f5444' : '#456250'}" stroke-width="1.3"/>
      <text class="pipe-name${exec ? ' is-light' : ''}" x="${x + 52}" y="56" text-anchor="middle">${name}</text>
      <text class="pipe-sub${exec ? ' is-light' : ''}" x="${x + 52}" y="73" text-anchor="middle">${sub}</text>
    </g>`).join('')}
    <text class="visual-label" x="118" y="113" text-anchor="middle">IMEM</text>
    <text class="visual-label" x="242" y="113" text-anchor="middle">DMEM</text>
    <text class="visual-label" x="180" y="141" text-anchor="middle">Three-stage pipeline · direct-mapped cache</text>
  </svg>`;
}

function compilerVisual() {
  return `<svg class="work-svg" viewBox="0 0 360 132" role="img" aria-label="ChocoPy source code lowered through a typed abstract syntax tree into RV32I assembly">
    <text class="visual-label" x="8" y="16">ChocoPy</text>
    <text class="visual-code" x="8" y="44" xml:space="preserve">def add(a: int,</text>
    <text class="visual-code" x="8" y="58" xml:space="preserve">    b: int) -&gt; int:</text>
    <text class="visual-code" x="8" y="72" xml:space="preserve">    return a + b</text>
    <path class="visual-arrow" d="M112 58H138M132 53L138 58L132 63"/>
    <text class="visual-label" x="184" y="16" text-anchor="middle">Typed AST</text>
    <path class="visual-ast-line" d="M178 61L163 87M190 61L205 87"/>
    <circle class="visual-node" cx="184" cy="52" r="13"/>
    <text class="visual-ast-text" x="184" y="57" text-anchor="middle">+</text>
    <circle class="visual-node" cx="158" cy="98" r="11"/>
    <text class="visual-ast-text" x="158" y="103" text-anchor="middle">a</text>
    <circle class="visual-node" cx="210" cy="98" r="11"/>
    <text class="visual-ast-text" x="210" y="103" text-anchor="middle">b</text>
    <path class="visual-arrow" d="M232 58H258M252 53L258 58L252 63"/>
    <text class="visual-label" x="302" y="16" text-anchor="middle">RV32I</text>
    <text class="visual-code" x="262" y="50">add a0, a0, a1</text>
    <text class="visual-code" x="262" y="66">jalr zero, ra, 0</text>
  </svg>`;
}

function compilerFigure() {
  return `<figure class="media-figure compiler-figure">
    <div class="compiler-panel">
      <p class="eyebrow">Compiler pipeline</p>
      <ol class="compiler-stages">
        <li><span>01</span><strong>Lexing</strong></li>
        <li><span>02</span><strong>Parsing</strong></li>
        <li><span>03</span><strong>Semantic analysis</strong></li>
        <li><span>04</span><strong>Type inference</strong></li>
        <li><span>05</span><strong>RISC-V codegen</strong></li>
      </ol>
      <div class="compiler-artifacts">
        <div class="artifact">
          <span class="artifact-label">ChocoPy</span>
          <pre><code>def add(a: int, b: int) -&gt; int:
    return a + b</code></pre>
        </div>
        <div class="artifact artifact-tree">
          <span class="artifact-label">Typed AST</span>
          <svg viewBox="0 0 180 150" role="img" aria-label="Syntax tree for a plus b">
            <path d="M82 57L57 92M98 57L123 92" stroke="#718a77" stroke-width="1.8" fill="none" stroke-linecap="round"/>
            <circle cx="90" cy="42" r="21" fill="#f0e7d2" stroke="#456250" stroke-width="1.6"/>
            <text x="90" y="50" text-anchor="middle">+</text>
            <circle cx="52" cy="112" r="18" fill="#f0e7d2" stroke="#456250" stroke-width="1.6"/>
            <text x="52" y="119" text-anchor="middle">a</text>
            <circle cx="128" cy="112" r="18" fill="#f0e7d2" stroke="#456250" stroke-width="1.6"/>
            <text x="128" y="119" text-anchor="middle">b</text>
            <text class="artifact-type" x="36" y="145" text-anchor="middle">int</text>
            <text class="artifact-type" x="146" y="145" text-anchor="middle">int</text>
          </svg>
        </div>
        <div class="artifact">
          <span class="artifact-label">RV32I</span>
          <pre><code>add a0, a0, a1
jalr zero, ra, 0</code></pre>
        </div>
      </div>
    </div>
    <figcaption>Example lowering: a typed syntax tree for <code>a + b</code> becomes two RV32I instructions. The compiler implements lexing, parsing, semantic analysis, type inference, and RISC-V code generation.</figcaption>
  </figure>`;
}

function workVisual(view, project) {
  if (project.slug === 'canny') return `<figure class="work-visual work-visual--perf">
      ${cannyCardChart(project)}
      <figcaption>Four-core Arm CPU · APerf-guided</figcaption>
    </figure>`;
  if (project.slug === 'alexnet') return `<figure class="work-visual">
      ${neuronCoreVisual()}
    </figure>`;
  if (project.slug === 'chocopy') return `<figure class="work-visual">
      ${compilerVisual()}
      <figcaption>ChocoPy source → typed AST → RV32I assembly</figcaption>
    </figure>`;
  if (project.slug === 'risc-v') return `<figure class="work-visual">
      ${pipelineVisual()}
      <figcaption>Verilog core · placed and routed in SkyWater 130 nm</figcaption>
    </figure>`;
  return '';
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

function processor(view) {
  return `<figure class="processor media-figure">
    <div class="processor-mat">
      <div class="processor-plate">
        <div class="plate-header eyebrow">RISC-V floorplan</div>
        <div class="plate-body">
          <div class="silicon">${view.img(layout.image, layout.alt, { eager: true, size: [1000,1330] })}</div>
          <div class="plate-details">
            <div><strong>3</strong><span>pipeline stages</span></div>
            <div><strong>19.375<small> ns</small></strong><span>post-route critical path</span></div>
            <p>Verilog<br>SkyWater 130 nm</p>
          </div>
        </div>
      </div>
    </div>
    <figcaption>${escape(layout.caption)}</figcaption>
  </figure>`;
}

function media(view, item, label) {
  switch (item.type) {
    case 'comparison': return compare(view, item, label, true);
    case 'compiler': return compilerFigure();
    case 'layout': return processor(view);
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
    if (project.group === 'systems') return `<a class="experience-row project-row work-card" href="${view.href(work(project))}">
        <div class="work-copy">
          ${project.category ? `<p class="eyebrow">${escape(project.category)}</p>` : ''}
          <h3>${escape(project.title)}${arrow()}</h3>
          ${project.subtitle ? `<p class="work-subtitle">${escape(project.subtitle)}</p>` : ''}
          ${project.rowMetric ? `<p class="work-metric"><strong>${escape(project.rowMetric.value)}</strong>${project.rowMetric.unit ? `<small>${escape(project.rowMetric.unit)}</small>` : ''}<span${project.rowMetric.unit || project.rowMetric.block ? ' class="work-metric-label"' : ''}>${escape(project.rowMetric.label)}</span></p>` : ''}
          <p class="work-desc">${escape(project.description)}</p>
          <span class="work-link">Read case study${arrow()}</span>
        </div>
        ${workVisual(view, project)}
      </a>`;
    const preview = ['image', 'video'].includes(project.media?.type) ? project.media : null;
    const portrait = preview?.type === 'video' && preview.portrait;
    const previewMarkup = !preview ? '' :
      preview.type === 'video' ? film(view, preview, { className: `row-preview${portrait ? ' row-preview--portrait' : ''}`, caption: false }) :
      view.img(preview.image, preview.alt, { className: 'row-preview' });
    return `<a class="experience-row project-row${preview ? ' has-preview' : ''}${portrait ? ' has-portrait-preview' : ''}" href="${view.href(work(project))}">
        <div><h3>${escape(project.title)}${arrow()}</h3><p>${escape(project.category)}</p></div>
        <p>${escape(project.description)}</p>${previewMarkup}
      </a>`;
  };
  const collectionPreview = item => {
    if (item.type === 'pan') return `<figure class="row-preview-item row-preview-item--pan">
          <div class="preview-frame preview-pan" role="img" aria-label="${escape(item.alt)}"><div class="preview-pan-track">${view.img(item.image, '')}${view.img(item.image, '')}</div></div>
        </figure>`;
    if (item.type === 'blend') return `<figure class="row-preview-item row-preview-item--blend">
          <div class="preview-frame preview-blend" role="img" aria-label="${escape(item.alt)}">${view.img(item.image, '')}${view.img(item.hard, '', { className: 'preview-blend-hard' })}</div>
        </figure>`;
    return `<figure class="row-preview-item">
          <div class="preview-frame">${view.img(item.image, item.alt)}</div>
          <figcaption>${escape(item.label)}</figcaption>
        </figure>`;
  };
  const collectionRow = collection => `<a class="experience-row project-row${collection.previews?.length ? ' has-previews' : ''}" href="${view.href(collection.external ? collection.original : collectionPath(collection))}"${collection.external ? ' target="_blank" rel="noopener"' : ''}>
        <div><h3>${escape(collection.title)}${arrow()}</h3></div>
        <p>${escape(collection.description)}</p>${collection.previews?.length ? `
        <div class="row-previews">${collection.previews.map(collectionPreview).join('')}</div>` : ''}
      </a>`;

  return `<main id="main" class="wrap home">
    <section class="hero" aria-labelledby="intro">
      <div class="hero-copy">
        <h1 id="intro"><span>Lucas</span> <span>Zheng</span></h1>
        <p class="hero-focus">${escape(profile.headline)}</p>
        <p class="hero-intro">${escape(profile.intro)}</p>
        ${social(view)}
      </div>
      ${stackTour(view)}
    </section>

    ${current.map(project => `<a class="current" href="${view.href(work(project))}">
      <span class="current-status eyebrow"><i aria-hidden="true"></i>${escape(project.status)}</span>
      <strong>${escape(project.title)}</strong>${arrow()}
    </a>`).join('')}

    <section class="editorial-section experience" id="experience">
      <h2>Experience</h2>
      <div class="experience-list">${experience.map(item => `<article class="experience-row">
        <div><h3>${item.url ? `<a class="org-link" href="${escape(item.url)}" target="_blank" rel="noopener">${escape(item.company)}</a>` : escape(item.company)}</h3><p>${escape(item.role)}</p><span class="role-date">${escape(item.period)}</span></div>
        <p>${rich(item.contribution)}</p>
      </article>`).join('')}</div>
    </section>

    <section class="editorial-section work" id="work">
      <h2>Selected work</h2>
      <div class="experience-list">${systems.map(projectRow).join('')}</div>
    </section>

    <section class="editorial-section experience education" id="education">
      <h2>Education</h2>
      <div class="experience-list">
        <article class="experience-row education-row">
          <div><h3><a class="org-link" href="${escape(education.url)}" target="_blank" rel="noopener">${escape(education.school)}</a></h3><p>${escape(education.degree)}</p><span class="role-date">${escape(education.period)}</span><p class="education-gpa"><strong>${escape(education.gpa)}</strong></p></div>
        </article>
        <div class="coursework">
          <div class="coursework-groups">${education.coursework.map(group => `<div class="coursework-group">
            <h4>${escape(group.group)}</h4>
            <ul>${group.courses.map(([code, name]) => `<li><span>${escape(code)}</span>${escape(name)}</li>`).join('')}</ul>
          </div>`).join('')}</div>
        </div>
        ${education.awards?.length ? `<div class="education-awards">${education.awards.map(award => `<p class="education-award"><strong>${escape(award.name)}</strong><span>${escape(award.result)}</span></p>`).join('')}</div>` : ''}
      </div>
    </section>

    <section class="editorial-section work creative-work" id="creative">
      <h2>Creative work</h2>
      <div class="experience-list">${creative.map(projectRow).join('')}${collections.map(collectionRow).join('')}</div>
    </section>
  </main>`;
}

function inlineDiagram(file, alt) {
  const svg = diagrams[file];
  if (!svg) throw new Error('Unknown diagram ' + file);
  return svg.replace(/^<svg /, () => `<svg class="study-svg" role="img" aria-label="${escape(alt)}" `);
}

function profilerShot(view, shot) {
  const caption = [shot.label, shot.time, shot.detail].filter(Boolean).join(' · ');
  return `<figure class="profiler-shot">
    <a class="shot-frame" href="${view.asset(shot.image)}" data-expand data-caption="${escape(caption)}">
      ${view.img(shot.image, shot.alt, { size: shot.size })}
    </a>
    <figcaption>
      <span class="shot-label">${escape(shot.label)}</span>
      <strong class="shot-time">${escape(shot.time)}</strong>
      ${shot.detail ? `<span class="shot-detail">${escape(shot.detail)}</span>` : ''}
    </figcaption>
  </figure>`;
}

function studySection(view, item) {
  const diagrams = item.diagrams || (item.diagram ? [item.diagram] : []);
  const diagramMarkup = diagrams.map(diagram => `<figure class="study-diagram">
      <div class="study-diagram-frame">${inlineDiagram(diagram.file, diagram.alt)}</div>
      <figcaption>${escape(diagram.caption)}<span class="diagram-hint">Swipe sideways to explore the diagram.</span></figcaption>
    </figure>`).join('');
  const profilerLabel = item.profiler?.label || 'Neuron Explorer captures';
  const profilerMarkup = item.profiler ? `<section class="study-profiler" aria-label="${escape(profilerLabel)}">
      <div class="profiler-head">
        <h3>${escape(profilerLabel)}</h3>
        <p>${escape(item.profiler.lead || 'Original captures at their supplied zoom. Read the labeled timings; bar widths are not on a common time axis.')}</p>
      </div>
      <div class="profiler-shots">${item.profiler.shots.map(shot => profilerShot(view, shot)).join('')}</div>
      ${item.profiler.note ? `<p class="profiler-note">${escape(item.profiler.note)}</p>` : ''}
    </section>` : '';
  const content = item.order === 'profiler-first' ? profilerMarkup + diagramMarkup : diagramMarkup + profilerMarkup;
  return `<article class="study"${item.id ? ` id="${escape(item.id)}"` : ''}>
    <div class="study-grid">
      <header class="study-title">
        <p class="study-kicker">${item.index ? `<span>${escape(item.index)}</span>` : ''}${escape(item.kicker)}</p>
        <h2>${escape(item.title)}</h2>
        ${item.outcome ? `<p class="study-outcome"><strong>${escape(item.outcome.value)}</strong><span>${escape(item.outcome.label)}</span></p>` : ''}
        <p class="study-lede">${escape(item.lede)}</p>
      </header>
      <div class="study-prose">
        ${item.points.map(([label, text]) => `<p><strong class="run-in">${escape(label)}.</strong> ${escape(text)}</p>`).join('')}
      </div>
    </div>
    ${content}
  </article>`;
}

function finalSection(final) {
  const max = Math.max(...final.rows.map(([, value]) => value));
  return `<section class="study study-final" id="final-results">
    <div class="study-grid">
      <header class="study-title">
        <p class="study-kicker">${escape(final.kicker)}</p>
        <h2>${escape(final.title)}</h2>
        <p class="study-outcome"><strong>${escape(final.outcome.value)}</strong><span>${escape(final.outcome.label)}</span></p>
        <p class="study-lede">${escape(final.lede)}</p>
      </header>
      <div class="study-prose">
        ${final.points.map(([label, text]) => `<p><strong class="run-in">${escape(label)}.</strong> ${escape(text)}</p>`).join('')}
      </div>
    </div>
    <figure class="study-diagram final-chart">
      <div class="study-diagram-frame final-chart-frame">
        <div class="final-chart-head">
          <p class="final-chart-title">${escape(final.chartTitle)}</p>
          <p class="final-chart-sub">${escape(final.chartSub)}</p>
        </div>
        <ol class="final-bars" aria-label="Speedup by workload">
          ${final.rows.map(([name, value]) => `<li${value === max ? ' class="is-peak"' : ''}><span class="final-id">${escape(name)}</span><span class="final-track" aria-hidden="true"><i style="--w:${(value / max * 100).toFixed(2)}%"></i></span><span class="final-value">${value.toFixed(3)}×</span></li>`).join('')}
        </ol>
        <div class="final-foot">
          <span>Geometric mean: <strong>${escape(final.geometric)}</strong></span>
        </div>
      </div>
      <figcaption>${escape(final.caption)}</figcaption>
    </figure>
  </section>`;
}

function studyArticle(view, project) {
  const { overview, profiling, studies, failed, closing, final, compare: comparison, output } = project;
  const unit = overview.endToEnd.unit ? `<small>${escape(overview.endToEnd.unit)}</small>` : '';
  return `<div class="case-article alex-article">
    <section class="alex-overview">
      <div class="alex-overview-copy">
        <p class="alex-lede">${escape(overview.lede)}</p>
        <p class="alex-note">${escape(overview.note)}</p>
      </div>
      <aside class="alex-summary" aria-label="${escape(overview.summaryLabel || 'Measured results')}">
        <p class="eyebrow">${escape(overview.primaryLabel || 'End-to-end benchmark')}</p>
        <p class="alex-e2e"><strong>${escape(overview.endToEnd.value)}${unit}</strong><span>${escape(overview.endToEnd.label)}</span></p>
        <p class="alex-e2e-detail">${escape(overview.endToEnd.detail)}</p>
        <div class="alex-kernels">
          <p class="eyebrow">${escape(overview.secondaryLabel || 'Individual kernel measurements')}</p>
          <ul>${overview.kernels.map(([name, time]) => `<li><span>${escape(name)}</span><strong>${escape(time)}</strong></li>`).join('')}</ul>
          <p class="alex-kernels-note">${escape(overview.kernelsNote)}</p>
        </div>
      </aside>
    </section>
    ${profiling ? studySection(view, profiling) : ''}
    ${studies.map(item => studySection(view, item)).join('')}
    ${closing ? studySection(view, closing) : ''}
    ${failed ? `<section class="study study-failed" id="negative-results">
      <div class="study-grid">
        <header class="study-title">
          <p class="study-kicker"><span>${escape(failed.index)}</span>${escape(failed.kicker)}</p>
          <h2>${escape(failed.title)}</h2>
          <p class="study-lede">${escape(failed.lede)}</p>
        </header>
        <div class="failed-list">${failed.items.map(item => `<article class="failed-item">
          <p class="failed-meta"><span>${escape(item.context)}</span><strong>${escape(item.time)}</strong></p>
          <h3>${escape(item.title)}</h3>
          <p>${escape(item.text)}</p>
          ${profilerShot(view, item.shot)}
        </article>`).join('')}</div>
      </div>
    </section>` : ''}
    ${comparison && output ? `<section class="study study-output" id="output">
      <div class="study-grid">
        <header class="study-title">
          <p class="study-kicker">${escape(output.kicker)}</p>
          <h2>${escape(output.title)}</h2>
          <p class="study-lede">${escape(output.lede)}</p>
        </header>
        <div class="study-prose">${compare(view, comparison, 'Canny edge comparison')}</div>
      </div>
    </section>` : ''}
    ${final ? finalSection(final) : ''}
  </div>`;
}

function projectPage(view, project) {
  return `<main id="main" class="wrap case">
    <div class="case-top">${view.ref('index.html#work', 'Selected work', 'back-link', '←')}</div>
    <header class="case-heading">
      <div>
        ${project.category || project.status ? `<p class="eyebrow">${project.category ? escape(project.category) : ''}${project.status ? `${project.category ? ' ' : ''}<span class="case-status">· ${escape(project.status)}</span>` : ''}</p>` : ''}
        <h1>${escape(project.title)}</h1>
        ${project.subtitle ? `<p class="case-subtitle">${escape(project.subtitle)}</p>` : ''}
        <p class="case-description">${escape(project.description)}</p>
      </div>
      ${project.headerVisual === 'neuroncore' ? `<figure class="case-visual">${neuronCoreVisual()}</figure>` : `<div class="case-meta">
        ${project.metric ? `<div class="case-metric${project.metric[0].length > 11 ? ' case-metric--long' : ''}"><strong>${escape(project.metric[0])}</strong><span>${escape(project.metric[1])}</span></div>` : ''}
        ${project.context ? `<p>${escape(project.context)}</p>` : ''}<p>${escape(project.stack)}</p>
        ${project.links.length ? `<div class="case-links">${project.links.map(([label, url]) => view.ref(url, label, 'text-link', '↗')).join('')}</div>` : ''}
      </div>`}
    </header>
    ${project.media ? `<div class="case-showcase${project.diagram ? ' case-with-diagram' : ''}">
      <div class="case-hero case-${project.slug}"${project.media.type === 'layout' ? ' id="physical-layout"' : ''}>${media(view, project.media, 'Image comparison')}</div>
      ${project.diagram ? diagram(project.diagram, 'instruction-trace') : ''}
    </div>` : ''}
    ${project.media?.type === 'profile' ? `<div class="case-compare">${compare(view, project.media.compare, 'Canny edge comparison', true)}</div>` : ''}
    ${project.overview ? studyArticle(view, project) : `<div class="case-article">
      ${project.sections.map(section => `<section class="case-section"><h2>${escape(section.title)}</h2><p>${escape(section.text)}</p></section>`).join('')}
    </div>`}
    ${project.gallery ? `<div class="case-gallery">${project.gallery.map(item => photo(view, item)).join('')}</div>` : ''}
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

async function page({ route, key, title, description, render, stack = false, film = false }) {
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
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <script>document.documentElement.classList.replace('no-js','js');</script>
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
  <style>${rebaseCss(siteCss, view.prefix)}</style>
  ${stack ? `<style>${rebaseCss(stackCss, view.prefix)}</style>` : ''}
  ${film ? `<style>${rebaseCss(filmCss, view.prefix)}</style>` : ''}
  ${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  ${nav(view, route)}
  ${render(view)}
  ${footer(view)}
  ${film ? `<script>${inlineScript(filmJs)}</script>` : ''}
  <script>${inlineScript(siteJs)}</script>
</body>
</html>`;
}

const pages = [
  { route:'', key:'home', title:homeTitle, description:homeDescription, render:home, film:true },
  { route:'stack-film/', key:'home', title:'Computing stack film | Lucas Zheng', description:'One continuous animated shot through one calculation: from a neuron to a routed ASIC layout.', render:filmPage, film:true },
  { route:'stack/', key:'home', title:stackTitle + ' | Lucas Zheng', description:'Follow one calculation from a neural network through a compiler, virtual memory, RISC-V execution, and digital gates to a physical chip layout.', render:stackWalkthrough, stack:true, film:true },
  ...projects.map(project => ({
    route: work(project),
    key: project.slug,
    title: project.title + ' | Lucas Zheng',
    description: project.description,
    render: view => projectPage(view, project),
  })),
  ...collections.filter(collection => !collection.external).map(collection => ({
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
  cp(new URL('stack-tour.css', source), new URL('stack-tour.css', out)),
  cp(new URL('stack-tour.js', source), new URL('stack-tour.js', out)),
  cp(new URL('stack-film.css', source), new URL('stack-film.css', out)),
  cp(new URL('stack-film.js', source), new URL('stack-film.js', out)),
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
