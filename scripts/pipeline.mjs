// 사이트 생성 "계획" 단계 — 파일 시스템을 쓰지 않는 순수 함수.
// build.mjs(Node)가 파일을 읽어 넘기고, 결과를 dist/ 에 기록한다. 브라우저 자체 테스트에서도 같은 코드를 쓴다.
import { normalizeArticle, checkDuplicates } from './lib/articles.mjs';
import {
  legacyToEntry, articleToEntry, sortEntries, replaceBetween,
  renderHomeLatest, renderListItems, renderListJsonLd, renderSitemapColumns,
  renderFeedItems, renderLlmsColumns, renderArticlePage, pagePath
} from './lib/render.mjs';
import { findBrokenLinks } from './lib/links.mjs';
import { rfc822 } from './lib/util.mjs';

/**
 * @param {object} p
 * @param {object} p.config        site.config.json
 * @param {object[]} p.legacy      content/legacy.json (기존 12편)
 * @param {{name:string,text:string}[]} p.articleFiles  content/articles/*.md
 * @param {{home:string,list:string,sitemap:string,feed:string,llms:string}} p.sources  마커가 들어 있는 원본 파일 내용
 * @param {Set<string>} p.siteFiles 사이트에 포함될 파일 경로(앞 슬래시 없음) — 링크 검사용
 * @param {string} p.today         KST 기준 오늘 YYYY-MM-DD
 */
export function planSite({ config, legacy, articleFiles, sources, siteFiles, today }) {
  const errors = [];
  const warnings = [];
  const parsed = [];

  for (const f of articleFiles) {
    const r = normalizeArticle(f.name, f.text, config);
    const isDraft = r.article && r.article.status === 'draft';
    // 초안의 오류는 배포를 막지 않고 경고로만 알린다 (발행 전에 고치면 됨)
    if (isDraft) warnings.push(...r.errors.map((e) => `[초안] ${e}`), ...r.warnings.map((w) => `[초안] ${w}`));
    else { errors.push(...r.errors); warnings.push(...r.warnings); }
    if (r.article) parsed.push(r.article);
  }

  const drafts = parsed.filter((a) => a.status === 'draft');
  const candidates = parsed.filter((a) => a.status === 'published');
  errors.push(...checkDuplicates(candidates, legacy));

  const scheduled = candidates.filter((a) => a.date > today);
  const live = candidates.filter((a) => a.date <= today);
  for (const a of scheduled) warnings.push(`[예약] ${a.slug}: 발행일(${a.date})이 오늘(${today})보다 뒤라서 아직 공개하지 않습니다.`);

  const entries = sortEntries([...legacy.map(legacyToEntry), ...live.map(articleToEntry)]);

  // 마커가 있는 원본 파일에 자동 생성 영역 채우기
  const outputs = {};
  try {
    outputs['index.html'] = replaceBetween(sources.home, 'HOME-LATEST', renderHomeLatest(entries, config));

    let list = replaceBetween(sources.list, 'LIST', renderListItems(entries, config));
    list = replaceBetween(list, 'LIST-JSONLD', renderListJsonLd(entries, config));
    outputs['columns/index.html'] = list;

    let sm = replaceBetween(sources.sitemap, 'COLUMN-URLS', renderSitemapColumns(entries, config));
    const latest = entries.reduce((m, e) => (e.lastmod > m ? e.lastmod : m), '0000-00-00');
    const homeRe = new RegExp(`(<loc>${config.siteUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/</loc><lastmod>)(\\d{4}-\\d{2}-\\d{2})(</lastmod>)`);
    sm = sm.replace(homeRe, (m0, a, d, b) => `${a}${latest > d ? latest : d}${b}`);
    outputs['sitemap.xml'] = sm;

    let feed = replaceBetween(sources.feed, 'FEED-ITEMS', renderFeedItems(entries, config));
    feed = feed.replace(/<lastBuildDate>[^<]*<\/lastBuildDate>/, `<lastBuildDate>${rfc822(latest)}</lastBuildDate>`);
    outputs['feed.xml'] = feed;

    outputs['llms.txt'] = replaceBetween(sources.llms, 'LLMS-COLUMNS', renderLlmsColumns(entries, config));
  } catch (e) {
    errors.push(String(e.message || e));
  }

  // 신규 아티클 상세 페이지
  const pages = {};
  // 내부적으로는 항상 columns/<slug>.html 로 생성한다. (Cloudflare Pages용 .html 제거는 build.mjs 마지막 단계에서 처리)
  for (const a of live) pages[`columns/${a.slug}.html`] = renderArticlePage(a, entries, config);

  // 링크·이미지 검사 (생성되는 페이지와 생성 영역만)
  const all = new Set(siteFiles);
  for (const p of Object.keys(pages)) all.add(p);
  const checks = [...Object.entries(pages)];
  if (outputs['columns/index.html']) checks.push(['columns/index.html', outputs['columns/index.html']]);
  if (outputs['index.html']) checks.push(['index.html', renderHomeLatest(entries, config)]);
  for (const [file, html] of checks) {
    for (const b of findBrokenLinks(file, html, all, config.siteUrl)) errors.push(`깨진 링크: ${file} 안의 "${b}" 대상 파일이 없습니다.`);
  }
  for (const a of live) {
    if (a.image && a.image.startsWith('/') && !all.has(a.image.replace(/^\//, ''))) errors.push(`대표 이미지 없음: ${a.slug}의 image "${a.image}" 파일을 images/ 폴더에 올려 주세요.`);
  }
  // 본문에 쓴 내부 링크가 실제 컬럼 페이지를 가리키는지(이미 위 검사에 포함) + 자기 자신 링크 방지
  for (const a of live) {
    if (new RegExp(`href="(?:${config.siteUrl})?${pagePath(config, a.slug)}"`).test(a.body)) warnings.push(`${a.slug}: 본문에 자기 자신을 가리키는 링크가 있습니다.`);
  }

  return {
    errors, warnings, entries, outputs, pages,
    published: live.map((a) => a.slug),
    scheduled: scheduled.map((a) => a.slug),
    drafts: drafts.map((a) => a.slug)
  };
}
