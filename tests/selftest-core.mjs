// 자동화 로직 자체 테스트 — Node 내장 모듈을 쓰지 않는 순수 코드.
// Node: `npm test` (scripts/selftest.mjs가 실행) / 브라우저: 임시 HTML에서 import 해서도 실행 가능
import { parseFrontMatter } from '../scripts/lib/frontmatter.mjs';
import { normalizeArticle, checkDuplicates, extractFaq, findBannedTerms } from '../scripts/lib/articles.mjs';
import { planSite } from '../scripts/pipeline.mjs';
import { replaceBetween } from '../scripts/lib/render.mjs';
import { resolveLink, findBrokenLinks } from '../scripts/lib/links.mjs';
import { rfc822, isValidDate, todayKst } from '../scripts/lib/util.mjs';

const CONFIG = {
  siteUrl: 'https://www.ideafirst.co.kr', siteName: '아이디어퍼스트 IDEAFIRST', publisherName: '㈜아이디어퍼스트 IDEAFIRST',
  defaultAuthor: '아이디어퍼스트 컬럼 편집팀', urlStyle: 'html', homeLatestCount: 5, relatedCount: 2, maxFeedItems: 50, intlLastmod: '2026-11-28',
  categories: { management: { ko: '병원 경영', en: 'MANAGEMENT' }, geo: { ko: 'AI 검색 · GEO', en: 'AI SEARCH' } },
  defaultDisclaimer: '일반 정보입니다. 작성일 {date} 기준.',
  defaultCta: { title: 'CTA 제목', text: 'CTA 문구', button: '버튼', href: '/#diagnosis' },
  bannedTerms: ['최고', '완치', '100%', '보장', '부작용 없']
};
const LEGACY = [
  { order: 1, slug: 'old-one', date: '2026-11-30', category: 'management', title: '기존 글 하나', description: '기존 글 설명입니다.' },
  { order: 2, slug: 'old-two', date: '2026-11-28', category: 'geo', title: '기존 글 둘', description: '기존 글 둘 설명입니다.' }
];

const para = '이 문장은 테스트 본문을 충분한 길이로 만들기 위한 설명이며 병원 운영 지표를 매주 같은 기준으로 기록하는 습관을 다룹니다. ';
const BODY = `<aside class="tldr" aria-label="핵심 요약"><h2>KEY TAKEAWAYS</h2><p>요약입니다.</p></aside>
<h2>첫 번째 질문은 무엇인가요?</h2><p>${para.repeat(8)}</p>
<ul><li>항목 하나</li><li>항목 둘</li></ul>
<h2>두 번째 질문은 무엇인가요?</h2><p>${para.repeat(8)}</p>
<h2>세 번째 질문은 무엇인가요?</h2><p>${para.repeat(8)}</p>
<section class="faq"><h2>자주 묻는 질문</h2>
<details><summary>질문 하나?</summary><p>답변 하나입니다.</p></details>
<details><summary>질문 둘?</summary><p>답변 둘입니다.</p></details>
<details><summary>질문 셋?</summary><p>답변 셋입니다. 내부 링크는 <a href="/columns/old-one.html">기존 글</a>입니다.</p></details></section>`;

const fm = (o = {}) => {
  const d = { title: '테스트 아티클 제목입니다 열두 글자 이상', description: '이 설명은 검색 결과에 보일 요약문으로 사십 자 이상이 되도록 충분히 길게 작성한 테스트용 문장입니다.', date: '2026-12-01', category: 'management', ...o };
  delete d.__body; // 본문 지정용 값이므로 front matter에는 넣지 않는다
  const lines = Object.entries(d).filter(([, v]) => v !== null).map(([k, v]) => (Array.isArray(v) ? `${k}:\n${v.map((x) => `  - ${x}`).join('\n')}` : `${k}: ${v}`));
  return `---\n${lines.join('\n')}\ntags:\n  - 병원 경영\n  - KPI\n---\n${o.__body ?? BODY}`;
};
const SOURCES = () => ({
  home: '<ul class="latest">\n<!-- AUTO:HOME-LATEST:START -->\nold\n<!-- AUTO:HOME-LATEST:END -->\n</ul>',
  list: '<ul>\n<!-- AUTO:LIST:START -->\nold\n<!-- AUTO:LIST:END -->\n</ul>\n<!-- AUTO:LIST-JSONLD:START -->\nold\n<!-- AUTO:LIST-JSONLD:END -->',
  sitemap: '<urlset>\n  <url>\n    <loc>https://www.ideafirst.co.kr/</loc><lastmod>2026-11-30</lastmod><priority>1.0</priority>\n  </url>\n<!-- AUTO:COLUMN-URLS:START -->\nold\n<!-- AUTO:COLUMN-URLS:END -->\n</urlset>',
  feed: '<channel>\n  <lastBuildDate>Mon, 30 Nov 2026 00:00:00 +0900</lastBuildDate>\n<!-- AUTO:FEED-ITEMS:START -->\nold\n<!-- AUTO:FEED-ITEMS:END -->\n</channel>',
  llms: '## 컬럼\n<!-- AUTO:LLMS-COLUMNS:START -->\nold\n<!-- AUTO:LLMS-COLUMNS:END -->\n'
});
const SITE_FILES = new Set(['index.html', 'columns/index.html', 'columns/old-one.html', 'columns/old-two.html', 'feed.xml', 'llms.txt', 'sitemap.xml', 'images/ok.jpg',
  'css/columns.css', 'css/lang.css', 'js/lang.js', 'en/index.html', 'zh/index.html', 'ja/index.html', 'vi/index.html', 'fr/index.html']);
const plan = (articleFiles, today = '2026-12-01') => planSite({ config: CONFIG, legacy: LEGACY, articleFiles, sources: SOURCES(), siteFiles: SITE_FILES, today });

export function runSelfTests() {
  const results = [];
  const t = (name, fn) => {
    try { const r = fn(); results.push({ name, ok: r === undefined || r === true, detail: r === undefined || r === true ? '' : String(r) }); }
    catch (e) { results.push({ name, ok: false, detail: String(e && e.stack ? e.stack : e) }); }
  };
  const eq = (a, b) => (JSON.stringify(a) === JSON.stringify(b) ? true : `기대 ${JSON.stringify(b)} / 실제 ${JSON.stringify(a)}`);

  t('front matter: 값·목록·따옴표', () => {
    const r = parseFrontMatter('---\ntitle: "제목: 콜론 포함"\ntags:\n  - a\n  - b\n---\n본문');
    return eq([r.data.title, r.data.tags, r.body], ['제목: 콜론 포함', ['a', 'b'], '본문']);
  });
  t('front matter: 블록 없으면 오류', () => (parseFrontMatter('그냥 글').data === null ? true : '오류가 나야 함'));
  t('날짜 검증', () => eq([isValidDate('2026-02-29'), isValidDate('2026-12-01'), isValidDate('2026-1-1')], [false, true, false]));
  t('RFC822 날짜(2026-11-30 = 월요일)', () => eq(rfc822('2026-11-30'), 'Mon, 30 Nov 2026 00:00:00 +0900'));
  t('KST 날짜 변환', () => eq(todayKst(new Date('2026-11-30T16:00:00Z')), '2026-12-01'));

  t('정상 아티클은 오류 0', () => {
    const r = normalizeArticle('good-article.md', fm(), CONFIG);
    return r.errors.length === 0 ? true : r.errors.join(' | ');
  });
  t('FAQ 추출', () => eq(extractFaq(BODY).length, 3));
  t('본문 안내 주석(<!-- <h1> 완치 -->)은 검사·출력에서 제외', () => {
    const body = '<!-- 안내: <h1> 금지, <script>, 완치 보장 100% <details><summary>q</summary><p>a</p></details> -->\n' + BODY;
    const r = normalizeArticle('a-b.md', fm({ __body: body }), CONFIG);
    return r.errors.length === 0 && r.article && !r.article.body.includes('<!--') && r.article.faq.length === 3 ? true : r.errors.join('|') || '주석이 남아 있음';
  });
  t('필수값 누락 감지', () => {
    const r = normalizeArticle('x.md', fm({ title: null }), CONFIG);
    return r.errors.some((e) => e.includes('"title"')) ? true : '누락 감지 실패';
  });
  t('slug/파일명 불일치 감지', () => (normalizeArticle('a-b.md', fm({ slug: 'other' }), CONFIG).errors.some((e) => e.includes('파일명')) ? true : '실패'));
  t('slug 형식 오류(대문자/한글) 감지', () => (normalizeArticle('Bad_Slug.md', fm(), CONFIG).errors.some((e) => e.includes('영문 소문자')) ? true : '실패'));
  t('h1 금지', () => (normalizeArticle('a-b.md', fm({ __body: BODY + '<h1>x</h1>' }), CONFIG).errors.some((e) => e.includes('<h1>')) ? true : '실패'));
  t('script 금지', () => (normalizeArticle('a-b.md', fm({ __body: BODY + '<script>alert(1)</script>' }), CONFIG).errors.some((e) => e.includes('<script>')) ? true : '실패'));
  t('이미지 alt 필수', () => (normalizeArticle('a-b.md', fm({ __body: BODY + '<img src="/images/a.jpg">' }), CONFIG).errors.some((e) => e.includes('alt')) ? true : '실패'));
  t('FAQ 3개 미만 감지', () => (normalizeArticle('a-b.md', fm({ __body: BODY.replace(/<details>[\s\S]*<\/details>/, '') }), CONFIG).errors.some((e) => e.includes('FAQ')) ? true : '실패'));
  t('금지 표현: 단정 표현 잡기', () => eq(findBannedTerms('이 시술은 완치가 가능합니다', CONFIG.bannedTerms), ['완치']));
  t('금지 표현: 부정문/따옴표 인용은 허용', () => eq(findBannedTerms('효과를 보장하지 않습니다. "최고"라는 표현은 쓰지 마세요', CONFIG.bannedTerms), []));
  t('금지 표현 포함 글은 오류', () => (normalizeArticle('a-b.md', fm({ __body: BODY.replace('요약입니다.', '요약입니다. 부작용 없는 최고의 방법') }), CONFIG).errors.some((e) => e.includes('의료광고')) ? true : '실패'));
  t('allow_terms로 예외 허용', () => (normalizeArticle('a-b.md', fm({ allow_terms: '최고', __body: BODY.replace('요약입니다.', '최고 사례') }), CONFIG).errors.some((e) => e.includes('의료광고')) ? '예외가 안 먹힘' : true));

  t('중복 slug: 기존 글과 충돌', () => {
    const p = plan([{ name: 'old-one.md', text: fm() }]);
    return p.errors.some((e) => e.includes('중복 발행')) ? true : '감지 실패: ' + p.errors.join('|');
  });
  t('중복 제목 감지', () => {
    const p = plan([{ name: 'new-one.md', text: fm({ title: '기존 글 하나' }) }]);
    return p.errors.some((e) => e.includes('중복 제목')) ? true : '감지 실패';
  });
  t('신규 글: 목록·메인·사이트맵·피드·llms 모두 반영', () => {
    const p = plan([{ name: 'new-article.md', text: fm() }]);
    if (p.errors.length) return p.errors.join('|');
    const o = p.outputs;
    const checks = [
      o['columns/index.html'].includes('/columns/new-article.html'),
      o['index.html'].includes('/columns/new-article.html'),
      o['sitemap.xml'].includes('/columns/new-article.html'),
      o['feed.xml'].includes('/columns/new-article.html'),
      o['llms.txt'].includes('/columns/new-article.html'),
      o['columns/index.html'].includes('"position":1,"url":"https://www.ideafirst.co.kr/columns/new-article.html"'),
      !!p.pages['columns/new-article.html']
    ];
    return checks.every(Boolean) ? true : '반영 누락: ' + JSON.stringify(checks);
  });
  t('신규 글이 목록 맨 위(최신순)', () => {
    const p = plan([{ name: 'new-article.md', text: fm() }]);
    return eq(p.entries.map((e) => e.slug), ['new-article', 'old-one', 'old-two']);
  });
  t('생성 페이지: canonical·Article·FAQ·BreadcrumbList·h1 1개', () => {
    const p = plan([{ name: 'new-article.md', text: fm({ image: '/images/ok.jpg', image_alt: '대표 이미지 설명' }) }]);
    if (p.errors.length) return p.errors.join('|');
    const h = p.pages['columns/new-article.html'];
    const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const types = ld[0]['@graph'].map((x) => x['@type']);
    return eq([
      h.includes('<link rel="canonical" href="https://www.ideafirst.co.kr/columns/new-article.html">'),
      types, (h.match(/<h1>/g) || []).length,
      h.includes('og:image'), ld[0]['@graph'][1].mainEntity.length
    ], [true, ['Article', 'FAQPage', 'BreadcrumbList'], 1, true, 3]);
  });
  t('JSON-LD 안전: 제목의 < 가 스크립트를 깨지 않음', () => {
    const p = plan([{ name: 'new-article.md', text: fm({ title: '제목에 </script> 가 있어도 안전해야 합니다 열두 글자' }) }]);
    const h = p.pages['columns/new-article.html'] || '';
    return (h.match(/<script type="application\/ld\+json">/g) || []).length === 1 && !/<\/script>\s*<\/script>/.test(h) ? true : '구조 깨짐';
  });
  t('깨진 내부 링크 감지', () => {
    const p = plan([{ name: 'new-article.md', text: fm({ __body: BODY.replace('/columns/old-one.html', '/columns/없는글.html') }) }]);
    return p.errors.some((e) => e.includes('깨진 링크')) ? true : '감지 실패';
  });
  t('없는 대표 이미지 감지', () => {
    const p = plan([{ name: 'new-article.md', text: fm({ image: '/images/missing.jpg', image_alt: '설명' }) }]);
    return p.errors.some((e) => e.includes('대표 이미지 없음')) ? true : '감지 실패';
  });
  t('초안(draft)은 공개·목록에서 제외, 오류도 배포를 막지 않음', () => {
    const p = plan([{ name: 'draft-one.md', text: fm({ status: 'draft', __body: '짧은 초안' }) }]);
    return eq([p.errors.length, p.entries.length, p.drafts], [0, 2, ['draft-one']]);
  });
  t('예약 발행: 미래 날짜는 아직 비공개', () => {
    const p = plan([{ name: 'future-one.md', text: fm({ date: '2026-12-25' }) }], '2026-12-01');
    return eq([p.errors.length, p.entries.length, p.scheduled], [0, 2, ['future-one']]);
  });
  t('예약 발행: 날짜가 되면 공개', () => {
    const p = plan([{ name: 'future-one.md', text: fm({ date: '2026-12-25' }) }], '2026-12-25');
    return eq(p.entries.length, 3);
  });
  t('메인 최신 글은 home 개수 제한(5) 준수', () => {
    const files = Array.from({ length: 7 }, (_, i) => ({ name: `bulk-${i + 1}.md`, text: fm({ title: `대량 테스트 글 번호 ${i + 1}번째 제목입니다`, date: `2026-12-0${i + 1}` }) }));
    const p = plan(files, '2026-12-31');
    return eq((p.outputs['index.html'].match(/<li>/g) || []).length, 5);
  });
  t('마커 없으면 명확한 오류', () => {
    try { replaceBetween('아무것도 없음', 'LIST', 'x'); return '예외가 나야 함'; } catch (e) { return e.message.includes('AUTO:LIST') ? true : e.message; }
  });
  t('사이트맵 홈 lastmod가 최신 발행일로 갱신', () => {
    const p = plan([{ name: 'new-article.md', text: fm() }]);
    return p.outputs['sitemap.xml'].includes('<loc>https://www.ideafirst.co.kr/</loc><lastmod>2026-12-01</lastmod>') ? true : '갱신 실패';
  });
  t('피드 lastBuildDate 갱신', () => {
    const p = plan([{ name: 'new-article.md', text: fm() }]);
    return p.outputs['feed.xml'].includes('<lastBuildDate>' + rfc822('2026-12-01') + '</lastBuildDate>') ? true : '갱신 실패';
  });
  t('링크 해석: 상대/절대/외부/앵커', () => eq([
    resolveLink('columns/a.html', '../css/x.css'), resolveLink('columns/a.html', '/#top'),
    resolveLink('columns/a.html', 'https://example.com/x'), resolveLink('columns/a.html', 'mailto:a@b.c'),
    resolveLink('columns/a.html', 'https://www.ideafirst.co.kr/columns/b.html', 'https://www.ideafirst.co.kr')
  ], ['/css/x.css', '/', null, null, '/columns/b.html']));
  t('깨진 링크 탐지 함수', () => eq(findBrokenLinks('columns/a.html', '<a href="/columns/old-one.html">a</a><a href="/nope.html">b</a>', SITE_FILES), ['/nope.html']));
  t('checkDuplicates: 같은 slug 두 파일', () => eq(checkDuplicates([{ slug: 'a', title: 'x1', fileName: '1.md' }, { slug: 'a', title: 'x2', fileName: '2.md' }], []).length, 1));
  return results;
}
