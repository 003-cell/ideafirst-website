// HTML/XML/텍스트 렌더링 — 순수 함수 (파일 시스템 사용 안 함)
import { escText, escAttr, ymdDots, rfc822, jsonForScript } from './util.mjs';
import { extractTldr } from './articles.mjs';

export const LIST_DESC = '병원 경영·브랜딩·의료광고·해외환자·AI 검색(GEO) 실무 컬럼';

export const pagePath = (cfg, slug) => `/columns/${slug}${cfg.urlStyle === 'clean' ? '' : '.html'}`;
export const pageUrl = (cfg, slug) => cfg.siteUrl + pagePath(cfg, slug);
export const absUrl = (cfg, p) => (/^https?:\/\//.test(p) ? p : cfg.siteUrl + p);
export const catKo = (cfg, key) => (cfg.categories[key] ? cfg.categories[key].ko : key);
export const catEn = (cfg, key) => (cfg.categories[key] ? cfg.categories[key].en : String(key).toUpperCase());

/* ---------- 항목(entry) 정규화: 기존 12편(legacy.json) + 신규 아티클을 같은 모양으로 ---------- */
export function legacyToEntry(l) {
  return {
    slug: l.slug, title: l.title, description: l.description, date: l.date, lastmod: l.date,
    category: l.category, home: l.home !== false,
    homeTitle: l.home_title || l.title, homeDesc: l.home_desc || l.description,
    llmsTitle: l.llms_title || l.title, llmsDesc: l.llms_desc || l.description,
    feedDesc: l.feed_desc || l.description, ldTitle: l.ld_title || l.title,
    isNew: false, order: l.order ?? 999
  };
}
export function articleToEntry(a) {
  return {
    slug: a.slug, title: a.title, description: a.description, date: a.date, lastmod: a.updated || a.date,
    category: a.category, home: a.home,
    homeTitle: a.title, homeDesc: a.summary,
    llmsTitle: a.title, llmsDesc: a.summary,
    feedDesc: a.description, ldTitle: a.title,
    isNew: true, order: 0
  };
}
/** 최신순. 같은 날짜면 신규 글이 위, 기존 글은 order 순 */
export function sortEntries(list) {
  return [...list].sort((a, b) =>
    b.date.localeCompare(a.date) ||
    (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1) ||
    a.order - b.order ||
    a.slug.localeCompare(b.slug));
}

/* ---------- 마커 사이 교체 ---------- */
export function replaceBetween(text, name, content) {
  const start = `<!-- AUTO:${name}:START -->`;
  const end = `<!-- AUTO:${name}:END -->`;
  const i = text.indexOf(start);
  const j = text.indexOf(end);
  if (i === -1 || j === -1 || j < i) throw new Error(`자동 갱신 표시(${start} … ${end})를 찾을 수 없습니다.`);
  return `${text.slice(0, i + start.length)}\n${content}\n${text.slice(j)}`;
}
export const stripMarkers = (text) => text.replace(/^<!-- AUTO:[A-Z-]+:(?:START|END) -->\n/gm, '');

/* ---------- 목록·메인·사이트맵·피드·llms ---------- */
export function renderHomeLatest(entries, cfg) {
  return entries.filter((e) => e.home).slice(0, cfg.homeLatestCount)
    .map((e) => `      <li><a href="${pagePath(cfg, e.slug)}"><time datetime="${e.date}">${ymdDots(e.date)}</time><span><b>${escText(e.homeTitle)}</b><small>${escText(e.homeDesc)}</small></span></a></li>`)
    .join('\n');
}

export function renderListItems(entries, cfg) {
  return entries
    .map((e) => `    <li><a href="${pagePath(cfg, e.slug)}"><time datetime="${e.date}">${ymdDots(e.date)}</time><div><span class="cat">${escText(catKo(cfg, e.category))}</span><h2>${escText(e.title)}</h2><p>${escText(e.description)}</p></div></a></li>`)
    .join('\n');
}

export function renderListJsonLd(entries, cfg) {
  const j = (o) => jsonForScript(o);
  const site = cfg.siteUrl;
  const items = entries.map((e, i) => `      ${j({ '@type': 'ListItem', position: i + 1, url: pageUrl(cfg, e.slug), name: e.ldTitle })}`).join(',\n');
  const collection = { '@type': 'CollectionPage', name: '원장 컬럼', description: LIST_DESC, inLanguage: 'ko-KR', url: `${site}/columns/`, isPartOf: { '@type': 'WebSite', name: cfg.siteName, url: `${site}/` } };
  return [
    '<script type="application/ld+json">',
    '{',
    '  "@context":"https://schema.org",',
    '  "@graph":[',
    `    ${j(collection)},`,
    '    {"@type":"ItemList","itemListElement":[',
    items,
    '    ]},',
    '    {"@type":"BreadcrumbList","itemListElement":[',
    `      ${j({ '@type': 'ListItem', position: 1, name: '홈', item: `${site}/` })},`,
    `      ${j({ '@type': 'ListItem', position: 2, name: '컬럼' })}`,
    '    ]}',
    '  ]',
    '}',
    '</script>'
  ].join('\n');
}

export function renderSitemapColumns(entries, cfg) {
  const latest = entries.length ? entries[0].lastmod : cfg.intlLastmod;
  const maxMod = entries.reduce((m, e) => (e.lastmod > m ? e.lastmod : m), latest);
  const lines = [`  <url><loc>${cfg.siteUrl}/columns/</loc><lastmod>${maxMod}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`];
  for (const e of entries) lines.push(`  <url><loc>${pageUrl(cfg, e.slug)}</loc><lastmod>${e.lastmod}</lastmod><priority>0.8</priority></url>`);
  return lines.join('\n');
}

export function renderFeedItems(entries, cfg) {
  return entries.slice(0, cfg.maxFeedItems).map((e) => [
    '  <item>',
    `    <title>${escText(e.title)}</title>`,
    `    <link>${pageUrl(cfg, e.slug)}</link>`,
    `    <guid>${pageUrl(cfg, e.slug)}</guid>`,
    `    <pubDate>${rfc822(e.date)}</pubDate>`,
    `    <description>${escText(e.feedDesc)}</description>`,
    '  </item>'
  ].join('\n')).join('\n');
}

export function renderLlmsColumns(entries, cfg) {
  return entries.map((e) => `- [${e.llmsTitle}](${pageUrl(cfg, e.slug)}): ${e.llmsDesc}`).join('\n');
}

/* ---------- 아티클 상세 페이지 ---------- */
const LANG_MENU = '<div class="navr"><details class="lang"><summary aria-label="언어 선택 / Language"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="cur">KO</span></summary><ul><li><a href="../" hreflang="ko" lang="ko" aria-current="true">한국어</a></li><li><a href="../en/" hreflang="en" lang="en">English</a></li><li><a href="../zh/" hreflang="zh" lang="zh">中文（简体）</a></li><li><a href="../ja/" hreflang="ja" lang="ja">日本語</a></li><li><a href="../vi/" hreflang="vi" lang="vi">Tiếng Việt</a></li><li><a href="../fr/" hreflang="fr" lang="fr">Français</a></li></ul></details><a class="cta" href="/#contact">설계 상담</a></div>';

export function pickRelated(article, entries, count) {
  const others = entries.filter((e) => e.slug !== article.slug);
  const same = others.filter((e) => e.category === article.category);
  const rest = others.filter((e) => e.category !== article.category);
  return [...same, ...rest].slice(0, count);
}

export function renderArticlePage(a, entries, cfg) {
  const url = pageUrl(cfg, a.slug);
  const modified = a.updated || a.date;
  const imgAbs = a.image ? absUrl(cfg, a.image) : '';
  const j = (o) => jsonForScript(o);

  const articleLd = {
    '@type': 'Article', headline: a.title, description: a.description, inLanguage: 'ko-KR',
    datePublished: a.date, dateModified: modified,
    author: a.authorType === 'person' ? { '@type': 'Person', name: a.author } : { '@type': 'Organization', name: a.author, url: `${cfg.siteUrl}/` },
    publisher: { '@type': 'Organization', name: cfg.publisherName },
    mainEntityOfPage: url,
    articleSection: catKo(cfg, a.category)
  };
  if (imgAbs) articleLd.image = [imgAbs];
  if (a.tags.length) { articleLd.about = a.tags; articleLd.keywords = a.tags.join(', '); }
  const faqLd = { '@type': 'FAQPage', mainEntity: a.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const crumbLd = {
    '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '홈', item: `${cfg.siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: '컬럼', item: `${cfg.siteUrl}/columns/` },
      { '@type': 'ListItem', position: 3, name: a.breadcrumbTitle }
    ]
  };

  const { tldr, rest } = extractTldr(a.body);
  const firstTag = a.tags[0] ? ` · ${escText(a.tags[0])}` : '';
  const related = pickRelated(a, entries, cfg.relatedCount)
    .map((e) => `        <li><a href="${pagePath(cfg, e.slug)}"><time datetime="${e.date}">${ymdDots(e.date)}</time><div><h3>${escText(e.title)}</h3></div></a></li>`).join('\n');
  const disclaimer = a.disclaimer || cfg.defaultDisclaimer.replace('{date}', a.date);

  const metaParts = [`<span>${escText(a.author)}</span>`, `<time datetime="${a.date}">${ymdDots(a.date)}</time>`];
  if (a.updated && a.updated !== a.date) metaParts.push(`<span>수정 <time datetime="${a.updated}">${ymdDots(a.updated)}</time></span>`);
  if (a.reviewer) metaParts.push(`<span>감수 ${escText(a.reviewer)}</span>`);
  metaParts.push(`<span>읽는 시간 약 ${a.readTime}분</span>`);

  const heroImg = a.image ? `\n  <figure class="hero-img"><img src="${escAttr(a.image)}" alt="${escAttr(a.imageAlt)}" loading="eager" decoding="async"></figure>\n` : '';
  const ogImage = imgAbs ? `\n<meta property="og:image" content="${escAttr(imgAbs)}">\n<meta property="og:image:alt" content="${escAttr(a.imageAlt)}">` : '';
  const tagMetas = a.tags.map((t) => `\n<meta property="article:tag" content="${escAttr(t)}">`).join('');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escText(a.title)} | 아이디어퍼스트 컬럼</title>
<meta name="description" content="${escAttr(a.description)}">
<link rel="canonical" href="${url}">
<meta name="author" content="${escAttr(a.author)}">
<meta property="og:type" content="article">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="${escAttr(cfg.siteName)}">
<meta property="og:title" content="${escAttr(a.title)}">
<meta property="og:description" content="${escAttr(a.summary)}">
<meta property="og:url" content="${url}">${ogImage}
<meta property="article:published_time" content="${a.date}">
<meta property="article:modified_time" content="${modified}">
<meta property="article:section" content="${escAttr(catKo(cfg, a.category))}">${tagMetas}
<meta name="twitter:card" content="${imgAbs ? 'summary_large_image' : 'summary'}">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1">
<link rel="alternate" type="application/rss+xml" title="아이디어퍼스트 컬럼" href="/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../css/columns.css">
<link rel="stylesheet" href="../css/lang.css">
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
${j(articleLd)},
${j(faqLd)},
${j(crumbLd)}
]}
</script>
</head>
<body>
<header class="nav"><div class="wrap">
  <a class="brand" href="/">IDEAFIRST</a>
  <nav class="menu" aria-label="주요 메뉴"><a href="/">홈</a><a href="/columns/" aria-current="page">컬럼</a><a href="/#diagnosis">성장 진단</a></nav>
  ${LANG_MENU}
</div></header>

<main>
<div class="read">
  <nav class="crumb" aria-label="현재 위치"><a href="/">홈</a> › <a href="/columns/">컬럼</a> › ${escText(catKo(cfg, a.category))}</nav>
  <header class="art-head">
    <div class="tag">${escText(catEn(cfg, a.category))}${firstTag}</div>
    <h1>${escText(a.title)}</h1>
    <div class="meta">${metaParts.join('')}</div>
  </header>
${heroImg}
  ${tldr}

  <article>
${rest}

    <p class="disclaimer">${escText(disclaimer)}</p>

    <div class="endcta">
      <h2>${escText(a.cta.title)}</h2>
      <p>${escText(a.cta.text)}</p>
      <a class="cta" href="${escAttr(a.cta.href)}">${escText(a.cta.button)}</a>
    </div>

    <aside class="related">
      <h2>다음에 읽을 컬럼</h2>
      <ul class="posts cards">
${related}
      </ul>
    </aside>
  </article>
</div>
</main>
<footer><div class="wrap"><div>㈜아이디어퍼스트 IDEAFIRST · 서울 강남구 영동대로 602, 6층<br>01@ideafirst.co.kr · 02-3445-3333</div><div><a href="/columns/">컬럼 전체</a> · <a href="/feed.xml">RSS</a> · <a href="/llms.txt">llms.txt</a></div></div></footer>
<script src="../js/lang.js"></script>
</body>
</html>
`;
}
