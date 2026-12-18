#!/usr/bin/env node
// 빌드 스크립트: content/articles/*.md  →  dist/ (Cloudflare Pages가 배포하는 폴더)
//   node scripts/build.mjs           검증 + dist/ 생성
//   node scripts/build.mjs --check   검증만 (파일 생성 없음)
// 외부 패키지가 없어 `npm install` 이 필요 없습니다. Node 20 이상.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planSite } from './pipeline.mjs';
import { stripMarkers } from './lib/render.mjs';
import { findBrokenLinks } from './lib/links.mjs';
import { todayKst, isValidDate } from './lib/util.mjs';
import { addCeoPages, withCeoNavigation } from './lib/ceo.mjs';
import { withDailyWord } from './lib/word.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const CHECK_ONLY = process.argv.includes('--check');

// dist(실제 홈페이지)에 넣지 않는 것들: 개발용 파일, 문서, 원본 글
const EXCLUDE_TOP = new Set([
  'scripts', 'tests', 'content', 'docs', 'dist', 'node_modules', '.git', '.github',
  'AGENTS.md', 'README.md', 'package.json', 'package-lock.json', 'site.config.json', 'wrangler.toml',
  'worker', 'schema.sql'
]);
const TEXT_EXT = /\.(html|xml|txt)$/;

const read = (p) => readFileSync(join(ROOT, p), 'utf8');

function walk(dir, base = '') {
  const out = [];
  for (const name of readdirSync(join(dir, base))) {
    if (name.startsWith('.')) continue; // 숨김 파일 제외
    const rel = base ? `${base}/${name}` : name;
    if (!base && EXCLUDE_TOP.has(name)) continue;
    const st = statSync(join(dir, rel));
    if (st.isDirectory()) out.push(...walk(dir, rel));
    else out.push(rel);
  }
  return out;
}

function fail(errors) {
  console.error('\n❌ 검증 실패 — 아래 문제를 고친 뒤 다시 올려 주세요.\n');
  errors.forEach((e, i) => console.error(`  ${i + 1}. ${e}`));
  console.error('');
  process.exit(1);
}

const config = JSON.parse(read('site.config.json'));
const legacy = JSON.parse(read('content/legacy.json'));
const today = process.env.BUILD_DATE || todayKst();
if (!isValidDate(today)) fail([`BUILD_DATE "${today}" 형식이 올바르지 않습니다 (YYYY-MM-DD).`]);

const artDir = join(ROOT, 'content/articles');
const articleFiles = [];
const preErrors = [];
if (existsSync(artDir)) {
  for (const name of readdirSync(artDir)) {
    if (name.startsWith('.') || name.startsWith('_') || name.toLowerCase() === 'readme.md') continue;
    if (!name.endsWith('.md')) { preErrors.push(`content/articles/${name}: 아티클은 .md 파일이어야 합니다.`); continue; }
    articleFiles.push({ name, text: readFileSync(join(artDir, name), 'utf8') });
  }
}

const publicFiles = walk(ROOT);
const siteFiles = new Set(publicFiles);

const plan = planSite({
  config, legacy, articleFiles, today, siteFiles,
  sources: { home: read('index.html'), list: read('columns/index.html'), sitemap: read('sitemap.xml'), feed: read('feed.xml'), llms: read('llms.txt') }
});
plan.errors.unshift(...preErrors);

console.log(`\n📅 기준일(KST): ${today}`);
console.log(`📰 전체 컬럼 ${plan.entries.length}편 (기존 ${legacy.length}편 + 신규 발행 ${plan.published.length}편)`);
if (plan.published.length) console.log(`   신규 발행: ${plan.published.join(', ')}`);
if (plan.scheduled.length) console.log(`   예약(아직 비공개): ${plan.scheduled.join(', ')}`);
if (plan.drafts.length) console.log(`   초안(비공개): ${plan.drafts.join(', ')}`);
if (plan.warnings.length) { console.log('\n⚠️  권장 사항(배포는 가능):'); plan.warnings.forEach((w) => console.log(`  - ${w}`)); }
if (plan.errors.length) fail(plan.errors);
addCeoPages(plan, config);

// ---- dist 생성 ----
const dist = new Map(); // 경로 -> 내용(문자열) 또는 null(그대로 복사)
for (const f of publicFiles) dist.set(f, null);
for (const [p, c] of Object.entries(plan.outputs)) dist.set(p, c);
for (const [p, c] of Object.entries(plan.pages)) dist.set(p, c);

const stripExt = config.stripHtmlExtension
  ? (s) => s.replace(/(\/columns\/(?!index\.html)[a-z0-9-]+)\.html\b/g, '$1') // Cloudflare Pages는 .html 주소를 확장자 없는 주소로 보내므로 정본 주소도 맞춘다
  : (s) => s;

// 대표 이미지가 없는 페이지에 기본 공유 이미지(og:image)를 넣는다.
// 카카오톡·네이버·슬랙·SNS 공유 미리보기와 검색 결과 썸네일에 쓰인다.
const OG_DEFAULT = config.defaultOgImage ? `${config.siteUrl}${config.defaultOgImage}` : '';
function withDefaultOgImage(path, html) {
  if (!OG_DEFAULT || !path.endsWith('.html') || html.includes('property="og:image"') || !html.includes('property="og:url"')) return html;
  const tags = `<meta property="og:image" content="${OG_DEFAULT}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:image" content="${OG_DEFAULT}">\n`;
  return html
    .replace(/<meta name="twitter:card" content="summary">/, '<meta name="twitter:card" content="summary_large_image">')
    .replace(/(<meta property="og:url"[^>]*>\n?)/, `$1${tags}`);
}

// 공식 채널(카카오톡 상담·인스타그램·블로그)을 모든 공개 페이지에 넣는다.
//  - 푸터에 채널 링크 한 줄
//  - 화면 오른쪽 아래에 떠 있는 카카오톡 상담 버튼
// 주소는 site.config.json 의 "channels" 에서 관리한다.
const CH = config.channels || {};
// 오늘의 말씀(사명 + 하루 한 절). 파일이 없으면 넣지 않는다.
const WORD = existsSync(join(ROOT, 'content/daily-word.json')) ? JSON.parse(read('content/daily-word.json')) : null;
function withChannels(path, html) {
  if (!path.endsWith('.html') || !html.includes('property="og:url"') || html.includes('id="if-channels"')) return html;
  const ko = /<html[^>]*lang="ko"/.test(html);
  const ext = 'target="_blank" rel="noopener"';
  const links = [];
  if (CH.kakao) links.push(`<a href="${CH.kakao}" ${ext}>${ko ? '카카오톡 상담' : 'KakaoTalk'}</a>`);
  if (CH.instagram) links.push(`<a href="${CH.instagram}" ${ext}>Instagram</a>`);
  if (CH.blog) links.push(`<a href="${CH.blog}" ${ext}>${ko ? '블로그' : 'Blog'}</a>`);
  if (!links.length) return html;
  const row = `<div class="wrap" id="if-channels" style="display:block;margin-top:18px;padding-bottom:44px;font-size:13px;line-height:1.8;color:#8a8a8a">${ko ? '공식 채널' : 'Channels'} · ${links.join(' · ')}</div>\n`;
  const FAM = Array.isArray(config.family) ? config.family : [];
  const famRow = FAM.length
    ? `<div class="wrap" id="if-family" style="display:block;margin-top:18px;font-size:13px;line-height:1.8;color:#8a8a8a">${ko ? '사업부' : 'Our businesses'} · ${FAM.map((f) => `<a href="${f.url}" ${ext}>${ko ? `${f.ko} ${f.name}` : f.name}</a>`).join(' · ')}</div>\n`
    : '';
  let out = html.replace(/<\/footer>/, `${famRow}${row}</footer>`);
  if (CH.kakao) {
    const fab = `<a id="if-kakao" href="${CH.kakao}" ${ext} aria-label="${ko ? '카카오톡으로 상담하기' : 'Chat on KakaoTalk'}" style="position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:90;display:inline-flex;align-items:center;gap:8px;padding:12px 18px;background:#FEE500;color:#191919;font:500 14px/1 'Noto Sans KR',sans-serif;text-decoration:none;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.18)"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#191919" d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.84 5.31 4.6 6.73l-.98 3.6a.4.4 0 0 0 .6.44l4.2-2.8c.52.06 1.04.1 1.58.1 5.52 0 10-3.58 10-8.07C22 6.58 17.52 3 12 3z"/></svg>${ko ? '카카오톡 상담' : 'KakaoTalk'}</a>\n`;
    out = out.replace(/<\/body>/, `${fab}</body>`);
  }
  return out;
}

const finalText = new Map();
for (const [p, c] of dist) {
  if (!TEXT_EXT.test(p)) continue;
  if (p.startsWith('naver') && p.endsWith('.html')) continue; // 검색엔진 인증 파일은 원본 그대로
  const src = c === null ? read(p) : c;
  finalText.set(p, withChannels(p, withDailyWord(p, withDefaultOgImage(p, withCeoNavigation(p, stripExt(stripMarkers(src)), config)), WORD)));
}

// 전체 사이트 링크 검사(최종 결과물 기준)
const linkErrors = [];
const finalSet = new Set(dist.keys());
for (const [p, t] of finalText) {
  if (!p.endsWith('.html')) continue;
  for (const b of findBrokenLinks(p, t, finalSet, config.siteUrl)) linkErrors.push(`깨진 링크: ${p} 안의 "${b}"`);
}
if (linkErrors.length) fail(linkErrors);

if (CHECK_ONLY) { console.log('\n✅ 검증 통과 (--check: 파일은 만들지 않았습니다)\n'); process.exit(0); }

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
for (const [p, c] of dist) {
  const to = join(DIST, p);
  mkdirSync(dirname(to), { recursive: true });
  if (finalText.has(p)) writeFileSync(to, finalText.get(p), 'utf8');
  else if (c === null) writeFileSync(to, readFileSync(join(ROOT, p)));
  else writeFileSync(to, c, 'utf8');
}
console.log(`\n✅ 빌드 완료: dist/ 에 ${dist.size}개 파일 생성\n`);
