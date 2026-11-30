// Shared HTML templates. Used by build.mjs (Node) and by the admin preview (browser).
// Every value that comes from content.json goes through esc() before reaching the HTML.

export function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Only allow http(s) links from content; anything else becomes '#'.
export function safeUrl(u) {
  const s = String(u ?? '').trim();
  return /^https?:\/\//i.test(s) ? s : '#';
}

export function asset(base, path) {
  if (!path) return '';
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return base + String(path).replace(/^\/+/, '');
}

export function projectUrl(base, p) {
  return `${base}p/${encodeURIComponent(p.slug)}/`;
}

const icon = {
  sun: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  left: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  right: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  expand: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  link: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  close: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

function catOf(content, id) {
  return content.categories.find((c) => c.id === id) || { id, label: id, single: id };
}

// Projects in display order: categories in their saved order, projects in their saved order inside each.
export function orderedProjects(content, section) {
  // "More work" is one free list in the panel: keep exactly the order you dragged there.
  if (section === 'more') return content.projects.filter((p) => p.section === 'more');
  const out = [];
  for (const c of content.categories) {
    for (const p of content.projects) if (p.section === section && p.category === c.id) out.push(p);
  }
  for (const p of content.projects) if (p.section === section && !out.includes(p)) out.push(p);
  return out;
}

function nameHtml(name) {
  const parts = String(name).trim().split(/\s+/);
  if (parts.length > 1) {
    const last = parts.pop();
    return `${esc(parts.join(' '))} <span class="grad">${esc(last)}</span>`;
  }
  return esc(name);
}

function img(base, im, alt, cls, eager) {
  if (!im) return `<div class="ph ${cls || ''}"></div>`;
  const lq = im.lqip ? ` style="background-image:url('${esc(im.lqip)}')"` : '';
  return `<img class="${cls || ''}" src="${esc(asset(base, im.thumb || im.src))}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1920" height="1080"${lq}>`;
}

function slots(site) {
  const total = Number(site.slotsTotal) || 0;
  const filled = Number(site.slotsFilled) || 0;
  return { total, filled, open: total === 0 || filled < total };
}

export function head(content, opts) {
  const { base, title, description, image, url } = opts;
  const s = content.site;
  const analytics = s.analyticsToken
    ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${esc(s.analyticsToken)}"}'></script>`
    : '';
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(s.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${image ? `<meta property="og:image" content="${esc(image)}">` : ''}
${url ? `<meta property="og:url" content="${esc(url)}">\n<link rel="canonical" href="${esc(url)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#09090c">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="${base}assets/styles.css">
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
<script type="module" src="${base}assets/site.js"></script>
${analytics}`;
}

function statusPill(s) {
  const sl = slots(s);
  const label = sl.open ? 'Commissions open' : 'Commissions closed';
  return `<span class="pill status mono"><span class="dot${sl.open ? '' : ' off'}"></span>${label}${sl.total ? ` · ${sl.filled}/${sl.total}` : ''}</span>`;
}

function themeBtn() {
  return `<button type="button" class="iconbtn" data-theme-toggle aria-label="Toggle light / dark mode"><span class="when-dark">${icon.sun}</span><span class="when-light">${icon.moon}</span></button>`;
}

function hasProof(content) {
  return (content.clients || []).length > 0 || (content.reviews || []).length > 0;
}

function siteHeader(content, base) {
  const s = content.site;
  return `<header class="hdr">
<a class="logo" href="${base}">${nameHtml(s.name)}</a>
<nav class="hdr-nav" aria-label="Sections"><a href="${base}#work">Work</a>${(content.wip || []).length ? `<a href="${base}#wip">WIP</a>` : ''}${hasProof(content) ? `<a href="${base}#reviews">Reviews</a>` : ''}</nav>
<div class="hdr-right">${themeBtn()}<a class="btn primary pill-btn" href="${esc(safeUrl(s.discordUrl))}" target="_blank" rel="noopener">Request a commission</a></div>
</header>`;
}

function siteFooter(content) {
  const s = content.site;
  return `<footer class="sec footer" id="contact">
<div><p class="muted">${esc(s.contactText)}</p>
<a class="talk" href="${esc(safeUrl(s.discordUrl))}" target="_blank" rel="noopener">Let’s talk <span class="accent">→</span></a></div>
<div class="footer-links mono"><a href="${esc(safeUrl(s.twitterUrl))}" target="_blank" rel="noopener">X / Twitter</a><a href="${esc(safeUrl(s.artstationUrl))}" target="_blank" rel="noopener">ArtStation</a></div>
</footer>
<div class="sec legal mono muted"><span>© ${new Date().getFullYear()} ${esc(s.name)}</span><span data-clock="${esc(s.timezone || 'UTC')}">--:--</span><span>local time (${esc(s.timezoneLabel || '')})</span></div>
<div class="mbar"><span class="mono">${slots(s).total ? `${slots(s).filled}/${slots(s).total} slots` : ''}</span><a class="btn primary" href="${esc(safeUrl(s.discordUrl))}" target="_blank" rel="noopener">Request a commission</a></div>`;
}

// A work in the dense 16:9 grid: image only, title and category on hover (always shown on touch screens).
function tile(content, base, p, small) {
  const imgs = (p.images || []).map((im) => asset(base, im.thumb || im.src));
  const cat = catOf(content, p.category);
  const n = imgs.length;
  return `<a class="tile${small ? ' small' : ''}" href="${projectUrl(base, p)}" data-cat="${esc(p.category)}" data-images="${esc(JSON.stringify(imgs))}">
<div class="frame">${img(base, (p.images || [])[0], p.title, 'cover')}
${n > 1 ? `<div class="bars" aria-hidden="true">${'<span></span>'.repeat(n)}</div>` : ''}
${(p.wireframes || []).length || p.isNew ? `<div class="badges">${(p.wireframes || []).length ? `<span class="chip wire mono" title="Includes wireframe"><svg class="wire-ic" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"><polygon points="32,8 54,20 54,44 32,56 10,44 10,20"/><path d="M10 20 L32 32 L54 20 M32 32 L32 56"/></g></svg>WIRE</span>` : ''}${p.isNew ? '<span class="chip new mono">NEW</span>' : ''}</div>` : ''}
<span class="ov"><strong>${esc(p.title)}</strong>${small ? '' : `<span class="mono up">${esc(cat.single)}</span>`}</span>
</div>
</a>`;
}

// One "Worked with" entry: icon + name, linked to the game or group when there is a link.
function clientHtml(base, c) {
  const inner = `${c.icon ? `<img src="${esc(asset(base, c.icon))}" alt="" width="40" height="40" loading="lazy">` : ''}<span>${esc(c.name || '')}</span>`;
  const href = safeUrl(c.url);
  return href !== '#'
    ? `<a class="client" href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>`
    : `<span class="client">${inner}</span>`;
}

// One review: a cropped screenshot of the client's message (click to enlarge) or a quote, plus who and an optional project link.
// Linked projects of a review: new entries keep a list, older ones a single slug.
export function reviewProjects(r) {
  return [...new Set([...(r.projects || []), ...(r.project ? [r.project] : [])])];
}

// One review card: a cropped screenshot of the client's message (click to enlarge) or a quote,
// plus who and links to the projects it was about.
function reviewHtml(content, base, r) {
  const projs = reviewProjects(r).map((slug) => content.projects.find((x) => x.slug === slug)).filter(Boolean);
  const links = projs.length
    ? `<div class="rv-projects">${projs.map((x) => `<a class="rv-link" href="${projectUrl(base, x)}">${esc(x.title)} →</a>`).join('')}</div>`
    : '';
  const foot = `${r.who ? `<figcaption class="mono muted">— ${esc(r.who)}</figcaption>` : ''}${links}`;
  if (r.shot) {
    const lq = r.shot.lqip ? ` style="background-image:url('${esc(r.shot.lqip)}')"` : '';
    return `<figure class="review shot">
<button type="button" class="shot-btn" data-zoom-src="${esc(asset(base, r.shot.src))}" aria-label="Open review screenshot${r.who ? ' from ' + esc(r.who) : ''}"><img src="${esc(asset(base, r.shot.src))}" alt="Review${r.who ? ' from ' + esc(r.who) : ''}${r.text ? ': ' + esc(r.text) : ''}" loading="lazy" decoding="async" width="1200" height="480"${lq}></button>
${foot ? `<div class="rv-foot">${foot}</div>` : ''}</figure>`;
  }
  return `<figure class="review"><blockquote>“${esc(r.text)}”</blockquote>${foot ? `<div class="rv-foot">${foot}</div>` : ''}</figure>`;
}

export function homeBody(content, base) {
  const s = content.site;
  const main = orderedProjects(content, 'main');
  const more = orderedProjects(content, 'more');
  const featured = content.projects.filter((p) => p.featured && (p.images || []).length);
  const counts = {};
  for (const p of main) counts[p.category] = (counts[p.category] || 0) + 1;
  const cats = content.categories.filter((c) => counts[c.id]);

  // Hero carousel: the share banner first, then the works marked as featured.
  const banner = (s.shareImage || [])[0];
  const slides = [
    ...(banner ? [{ href: '#work', im: banner, alt: `${s.name} — ${s.role || '3D Artist'}`, work: null }] : []),
    ...featured.map((p) => ({ href: projectUrl(base, p), im: p.images[0], alt: p.title, work: p })),
  ];
  const heroHtml = slides.length
    ? `<section class="hero-car" aria-label="Banner and featured work" data-featured>
<div class="feat-stage">
${slides
  .map((sl, i) => {
    const lq = sl.im.lqip ? ` style="background-image:url('${esc(sl.im.lqip)}')"` : '';
    return `<a class="slide${i === 0 ? ' on' : ''}" href="${sl.href}"${i ? ' aria-hidden="true" tabindex="-1"' : ''}>
<img src="${esc(asset(base, sl.im.src))}" alt="${esc(sl.alt)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1920" height="1080"${lq}>
${sl.work ? `<div class="cap"><div><div class="mono up">Featured · ${esc(catOf(content, sl.work.category).single)}</div><div class="cap-t">${esc(sl.work.title)}</div></div><span class="accent">View project →</span></div>` : ''}</a>`;
  })
  .join('\n')}
</div>
${slides.length > 1 ? `<div class="dots">${slides.map((sl, i) => `<button type="button" aria-label="${i === 0 && !sl.work ? 'Show banner' : 'Show ' + esc(sl.alt)}" aria-pressed="${i === 0}"><span></span></button>`).join('')}</div>` : ''}
</section>`
    : '';

  const reviews = (content.reviews || []).filter((r) => r && (r.text || r.shot));
  const clients = (content.clients || []).map((c) => (typeof c === 'string' ? { name: c } : c)).filter((c) => c && (c.name || c.icon));
  const proofHtml =
    clients.length || reviews.length
      ? `<section class="sec proof line" id="reviews">
${clients.length ? `<div class="clients"><span class="mono muted up">Worked with</span>${clients.map((c) => clientHtml(base, c)).join('')}</div>` : ''}
${
  reviews.length
    ? `<div class="reviews" data-reviews>
<button type="button" class="iconbtn" data-prev aria-label="Previous reviews" hidden>${icon.left}</button>
<div class="review-track" tabindex="0" aria-label="Client reviews">${reviews.map((r) => reviewHtml(content, base, r)).join('')}</div>
<button type="button" class="iconbtn" data-next aria-label="Next reviews" hidden>${icon.right}</button>
</div>`
    : ''
}
</section>`
      : '';

  const wip = content.wip || [];
  const wipHtml = wip.length
    ? `<section class="sec wip" id="wip">
<div class="sec-head"><h2 class="h2">${esc(s.wipHeading || 'Working right now on')}</h2><span class="mono muted">WIP</span></div>
<div class="wip-grid">${wip.map((im, i) => (im.type === 'video' && im.video?.parts?.length
      ? `<button type="button" class="wip-item is-video" data-video="${esc(JSON.stringify(im.video.parts.map((x) => asset(base, x))))}" data-video-type="${esc(im.video.mime || 'video/mp4')}" aria-label="Play WIP video ${i + 1}">${img(base, im, 'Work in progress video', 'cover')}<span class="play" aria-hidden="true">▶</span></button>`
      : `<button type="button" class="wip-item" data-zoom-src="${esc(asset(base, im.src))}" aria-label="Open WIP image ${i + 1}">${img(base, im, 'Work in progress', 'cover')}</button>`)).join('')}</div>
</section>`
    : '';

  return `${siteHeader(content, base)}
<main>
${heroHtml}
<section class="sec profile">
<div class="prof-text">
<h1 class="prof-name">${nameHtml(s.name)}</h1>
<p class="muted prof-sub">${esc(s.role || '3D Artist')} · ${esc(s.tagline)}</p>
${s.credentials ? `<p class="creds mono muted">${esc(s.credentials)}</p>` : ''}
</div>
<div class="pills">${statusPill(s)}<a class="pill" href="${esc(safeUrl(s.twitterUrl))}" target="_blank" rel="noopener">X / Twitter</a><a class="pill" href="${esc(safeUrl(s.artstationUrl))}" target="_blank" rel="noopener">ArtStation</a></div>
</section>
${wipHtml}
<div class="sec tabs-row">
${cats.length > 1 ? `<div class="tabs" role="group" aria-label="Filter by category">
<button type="button" class="tab" data-filter="" aria-pressed="true">All <span class="mono">${main.length}</span></button>
${cats.map((c) => `<button type="button" class="tab" data-filter="${esc(c.id)}" aria-pressed="false">${esc(c.label)} <span class="mono">${counts[c.id]}</span></button>`).join('\n')}
</div>` : '<div></div>'}
<span class="mono muted tabs-count"><span data-count>${main.length}</span> projects</span>
</div>
<section class="sec work" id="work">
<div class="grid">${main.map((p) => tile(content, base, p, false)).join('\n')}</div>
</section>
${
  more.length
    ? `<section class="sec more line">
<div class="sec-head"><div><h2 class="h2-big">More work <span class="mono muted">${more.length}</span></h2><p class="muted">Smaller pieces and quick studies.</p></div></div>
<div class="grid grid-more collapsed" id="more-grid">${more.map((p) => tile(content, base, p, true)).join('\n')}</div>
<div class="more-cta"><button type="button" class="btn more-btn" data-more data-label="Show all ${more.length} works" aria-expanded="false" aria-controls="more-grid"><span>Show all ${more.length} works</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>
</section>`
    : ''
}
${proofHtml}
</main>
${siteFooter(content)}
${zoomDialog()}`;
}

function zoomDialog() {
  return `<dialog class="zoom" aria-label="Full screen image">
<div class="zoom-bar"><span class="mono muted" data-zoom-label>100%</span>
<div class="zoom-btns"><button type="button" class="iconbtn" data-zoom-out aria-label="Zoom out">−</button><button type="button" class="iconbtn" data-zoom-in aria-label="Zoom in">+</button><button type="button" class="iconbtn" data-zoom-close aria-label="Close">${icon.close}</button></div></div>
<div class="zoom-area"><img alt="" data-zoom-img><video data-zoom-video muted loop playsinline controls hidden></video></div>
</dialog>`;
}

const normTag = (t) => String(t).trim().toLowerCase();

// Up to 3 recommendations: shared tags count most, then same category, then main portfolio over "More work".
export function relatedProjects(content, p, n = 3) {
  const mine = new Set((p.tags || []).map(normTag).filter(Boolean));
  const pool = [...orderedProjects(content, 'main'), ...orderedProjects(content, 'more')].filter((x) => x.id !== p.id);
  return pool
    .map((x, i) => {
      const shared = (x.tags || []).map(normTag).filter((t) => mine.has(t)).length;
      const score = shared * 10 + (x.category === p.category ? 5 : 0) + (x.section === 'main' ? 1 : 0);
      return { x, i, score };
    })
    .filter((r) => r.score >= 5)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, n)
    .map((r) => r.x);
}

export function projectBody(content, base, p) {
  const cat = catOf(content, p.category);
  const images = p.images || [];
  const wires = p.wireframes || [];
  const specs = [p.madeFor ? `Made for ${p.madeFor}` : '', p.tris ? `${p.tris} tris` : '', p.textures || ''].filter(Boolean);
  // about 3 recommendations per image so the column runs alongside the images (4 in a 2x2 grid on phones)
  const related = relatedProjects(content, p, Math.min(12, Math.max(4, images.length * 3)));
  const relatedTitle = related.length && related.every((x) => x.category === p.category) ? `More ${cat.label}` : 'Similar work';
  const tags = (p.tags || []).filter(Boolean);
  const set = (list) => JSON.stringify(list.map((im) => ({ src: asset(base, im.src), lqip: im.lqip || '' })));
  const shot = (im, i, kind) => `<img class="shot" src="${esc(asset(base, im.src))}" alt="${esc(p.title)} — ${kind} ${i + 1}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="1920" height="1080"${im.lqip ? ` style="background-image:url('${esc(im.lqip)}')"` : ''}>`;

  return `${siteHeader(content, base)}
<div class="proj" data-project>
<main class="proj-main">
<div class="proj-bar">
<nav class="crumbs mono" aria-label="Breadcrumb"><a href="${base}#work">← All work</a><span aria-hidden="true">/</span><a href="${base}#work">${esc(cat.label)}</a><span aria-hidden="true">/</span><span class="cur">${esc(p.title)}</span></nav>
${wires.length ? `<div class="modes" role="group" aria-label="View mode"><button type="button" data-mode="render" aria-pressed="true">Render · ${images.length}</button><button type="button" data-mode="wire" aria-pressed="false">Wireframe · ${wires.length}</button></div>` : ''}
</div>
<div class="shots" data-shots data-render='${esc(set(images))}' data-wire='${esc(set(wires))}'>
${images.length ? images.map((im, i) => shot(im, i, 'render')).join('\n') : '<div class="ph shot"></div>'}
</div>
<p class="mono muted shots-hint">Click any image to zoom</p>
</main>
<aside class="proj-side">
<div>
<span class="mono up accent">${esc(cat.single)}${p.year ? ` · ${esc(p.year)}` : ''}</span>
<h1 class="proj-title">${esc(p.title)}</h1>
${p.description ? `<p class="muted proj-desc">${esc(p.description)}</p>` : ''}
</div>
${specs.length || tags.length ? `<div class="pills">${specs.map((x) => `<span class="pill mono">${esc(x)}</span>`).join('')}${tags.map((t) => `<span class="pill mono accent">#${esc(t)}</span>`).join('')}</div>` : ''}
<div class="proj-actions"><a class="btn primary pill-btn grow" href="${esc(safeUrl(content.site.discordUrl))}" target="_blank" rel="noopener">Request similar</a><button type="button" class="pill" data-copy-link>${icon.link}<span>Copy link</span></button></div>
${
  related.length
    ? `<section class="sim-wrap"><div class="sec-head"><h2 class="h2">${esc(relatedTitle)}</h2></div>
<div class="sims">${related.map((x) => `<a class="sim" href="${projectUrl(base, x)}">${img(base, (x.images || [])[0], x.title, 'cover')}<span class="sim-cap"><span>${esc(x.title)}</span><span class="mono muted up">${esc(catOf(content, x.category).single)}</span></span></a>`).join('\n')}</div></section>`
    : ''
}
</aside>
</div>
${siteFooter(content)}
${zoomDialog()}`;
}

export function page(headHtml, bodyHtml, bodyAttrs = '') {
  return `<!doctype html>
<html lang="en">
<head>
${headHtml}
</head>
<body${bodyAttrs}>
${bodyHtml}
</body>
</html>
`;
}
