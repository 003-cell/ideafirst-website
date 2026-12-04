// 아티클(.md = front matter + HTML 본문) 검증 및 정규화 — 순수 함수
import { parseFrontMatter } from './frontmatter.mjs';
import { stripTags, isValidDate, normTitle } from './util.mjs';

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const STATUSES = ['published', 'draft'];

/** 본문 <details><summary>질문</summary>답변</details> 에서 FAQ 추출 */
export function extractFaq(html) {
  const out = [];
  const re = /<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m;
  while ((m = re.exec(html))) {
    const q = stripTags(m[1]);
    const a = stripTags(m[2]);
    if (q && a) out.push({ q, a });
  }
  return out;
}

/** KEY TAKEAWAYS 영역(<aside class="tldr">)을 본문에서 분리 */
export function extractTldr(html) {
  const re = /<aside\b[^>]*class="[^"]*\btldr\b[^"]*"[^>]*>[\s\S]*?<\/aside>/i;
  const m = re.exec(html);
  if (!m) return { tldr: '', rest: html };
  return { tldr: m[0], rest: html.replace(m[0], '').trim() };
}

export const readMinutes = (html) => Math.max(1, Math.round(stripTags(html).length / 500));

const NEGATIONS = ['않', '없', '금지', '불가', '안 됩', '마세요', '말 것', '말아', '지 마'];
const QUOTES = ['"', "'", '“', '‘', '「', '『'];

/** 의료광고 금지 표현 후보 탐지. 따옴표 안 인용·부정문("보장하지 않습니다")은 제외 */
export function findBannedTerms(text, terms, allow = []) {
  const found = [];
  for (const term of terms) {
    if (allow.includes(term)) continue;
    let i = text.indexOf(term);
    while (i !== -1) {
      const before = i > 0 ? text[i - 1] : '';
      const after = text.slice(i + term.length, i + term.length + 8);
      const quoted = before !== '' && QUOTES.includes(before);
      const negated = NEGATIONS.some((n) => after.includes(n));
      if (!quoted && !negated) { found.push(term); break; }
      i = text.indexOf(term, i + 1);
    }
  }
  return found;
}

const asList = (v) => {
  if (Array.isArray(v)) return v.map(String).map((s) => s.trim()).filter(Boolean);
  if (typeof v === 'string' && v.trim()) return v.split(',').map((s) => s.trim()).filter(Boolean);
  return [];
};
const asBool = (v, dflt) => (v === undefined || v === '' ? dflt : !['false', 'no', '0', 'off'].includes(String(v).toLowerCase()));

/**
 * 파일 하나를 검증하고 정규화한다.
 * @returns {{article: object|null, errors: string[], warnings: string[]}}
 */
export function normalizeArticle(fileName, text, config) {
  const errors = [];
  const warnings = [];
  const where = `content/articles/${fileName}`;
  const err = (m) => errors.push(`${where}: ${m}`);
  const warn = (m) => warnings.push(`${where}: ${m}`);

  if (!/\.md$/.test(fileName)) { err('아티클 파일 확장자는 .md 여야 합니다.'); return { article: null, errors, warnings }; }
  const { data, body, error } = parseFrontMatter(text);
  if (!data) { err(error); return { article: null, errors, warnings }; }

  const fileSlug = fileName.replace(/\.md$/, '');
  const slug = String(data.slug || fileSlug);
  if (data.slug && data.slug !== fileSlug) err(`slug(${data.slug})와 파일명(${fileSlug}.md)이 다릅니다. 파일명 = slug.md 로 맞춰 주세요.`);
  if (!SLUG_RE.test(slug)) err(`slug "${slug}"는 영문 소문자·숫자·하이픈(-)만 쓸 수 있습니다. 예: hospital-geo-checklist`);
  if (slug === 'index') err('slug로 index는 쓸 수 없습니다.');

  for (const k of ['title', 'description', 'date', 'category']) {
    if (!data[k] || (Array.isArray(data[k]) && !data[k].length)) err(`front matter에 "${k}" 값이 없습니다.`);
  }
  if (data.date && !isValidDate(data.date)) err(`date "${data.date}"는 YYYY-MM-DD 형식의 실제 날짜여야 합니다.`);
  if (data.updated && !isValidDate(data.updated)) err(`updated "${data.updated}"는 YYYY-MM-DD 형식의 실제 날짜여야 합니다.`);
  if (data.date && data.updated && isValidDate(data.date) && isValidDate(data.updated) && data.updated < data.date) err('updated는 date보다 이전일 수 없습니다.');

  const cats = Object.keys(config.categories || {});
  if (data.category && !cats.includes(data.category)) err(`category "${data.category}"는 없는 분류입니다. 사용 가능: ${cats.join(', ')}`);

  const status = data.status || 'published';
  if (!STATUSES.includes(status)) err(`status는 published 또는 draft 여야 합니다. (현재: ${status})`);

  const title = String(data.title || '').trim();
  const description = String(data.description || '').trim();
  if (title.length > 70) warn(`제목이 ${title.length}자입니다. 검색 결과에서 잘릴 수 있어 60자 안팎을 권장합니다.`);
  if (title && title.length < 10) warn('제목이 너무 짧습니다(10자 미만).');
  if (description.length > 160) warn(`description이 ${description.length}자입니다. 160자 이내를 권장합니다.`);
  if (description && description.length < 40) warn(`description이 ${description.length}자로 짧습니다. 40자 이상을 권장합니다.`);

  const tags = asList(data.tags);
  if (!tags.length) warn('tags가 비어 있습니다. 핵심 키워드 2~5개를 넣어 주세요.');

  // 이미지
  const image = data.image ? String(data.image).trim() : '';
  const imageAlt = data.image_alt ? String(data.image_alt).trim() : '';
  if (image) {
    if (!/^(https:\/\/|\/)/.test(image)) err('image는 /images/파일명.jpg 형태의 사이트 내 경로이거나 https:// 주소여야 합니다.');
    if (!imageAlt) err('image를 쓰면 image_alt(대체 텍스트)도 반드시 필요합니다.');
  }

  // 본문 검증 (작성 안내용 HTML 주석 <!-- ... --> 은 검사·발행 대상에서 제외)
  const html = String(body || '').replace(/<!--[\s\S]*?-->/g, '').trim();
  if (!html) err('본문이 비어 있습니다.');
  if (/<h1\b/i.test(html)) err('본문에 <h1>을 쓰지 마세요. 제목은 front matter의 title이 자동으로 h1이 됩니다.');
  if (/<(script|iframe|object|embed|style|form)\b/i.test(html)) err('본문에 <script>, <iframe>, <style>, <form> 등은 쓸 수 없습니다.');
  if (/\son[a-z]+\s*=/i.test(html) || /javascript:/i.test(html)) err('본문에 이벤트 속성(onclick 등)이나 javascript: 링크는 쓸 수 없습니다.');
  if (/<img\b(?![^>]*\balt\s*=\s*"[^"]+")[^>]*>/i.test(html)) err('본문의 모든 <img>에는 alt="설명"이 필요합니다.');
  if (/<a\b[^>]*href="http:\/\//i.test(html)) warn('http:// 링크가 있습니다. https:// 를 사용하세요.');

  const { tldr } = extractTldr(html);
  if (!tldr) err('본문에 핵심 요약 영역이 없습니다. <aside class="tldr" aria-label="핵심 요약"> … </aside> 를 넣어 주세요.');
  const h2Count = (html.match(/<h2\b/gi) || []).length;
  if (h2Count < 3) err(`본문에 <h2> 소제목이 ${h2Count}개입니다. 최소 3개(질문형 권장)가 필요합니다.`);
  const faq = extractFaq(html);
  if (faq.length < 3) err(`FAQ(<details><summary>질문</summary><p>답변</p></details>)가 ${faq.length}개입니다. 최소 3개가 필요합니다.`);
  if (!/<table\b|<ol\b|<ul\b/i.test(html)) warn('표나 목록이 없습니다. AI 검색 인용을 위해 표/체크리스트를 권장합니다.');
  const plainLen = stripTags(html).length;
  if (plainLen < 1500) warn(`본문이 약 ${plainLen}자입니다. 1,500자 이상을 권장합니다.`);

  // 의료광고 금지 표현
  const allow = asList(data.allow_terms);
  const banned = findBannedTerms(`${title} ${description} ${stripTags(html)}`, config.bannedTerms || [], allow);
  if (banned.length) {
    err(`의료광고 주의 표현 발견: ${banned.map((b) => `"${b}"`).join(', ')}. 표현을 고치거나, 교육 목적 언급이라면 front matter에 allow_terms 로 명시하세요(담당자 검수 필수).`);
  }

  const article = {
    slug,
    title,
    description,
    summary: String(data.summary || description).trim(),
    date: String(data.date || ''),
    updated: data.updated ? String(data.updated) : '',
    category: String(data.category || ''),
    tags,
    author: String(data.author || config.defaultAuthor),
    authorType: data.author_type || (data.author && data.author !== config.defaultAuthor ? 'person' : 'organization'),
    reviewer: data.reviewer ? String(data.reviewer) : '',
    image,
    imageAlt,
    status,
    home: asBool(data.home, true),
    readTime: data.read_time ? Number(data.read_time) : readMinutes(html),
    breadcrumbTitle: data.breadcrumb_title ? String(data.breadcrumb_title) : title,
    cta: {
      title: data.cta_title || config.defaultCta.title,
      text: data.cta_text || config.defaultCta.text,
      button: data.cta_button || config.defaultCta.button,
      href: data.cta_href || config.defaultCta.href
    },
    disclaimer: data.disclaimer ? String(data.disclaimer) : '',
    body: html,
    faq,
    fileName
  };
  if (!['organization', 'person'].includes(article.authorType)) err('author_type은 organization 또는 person 이어야 합니다.');
  return { article, errors, warnings };
}

/** 여러 아티클 간 중복 검사 (slug, 제목) */
export function checkDuplicates(articles, legacy) {
  const errors = [];
  const slugs = new Map();
  const titles = new Map();
  for (const l of legacy) { slugs.set(l.slug, `기존 글(content/legacy.json)`); titles.set(normTitle(l.title), l.slug); }
  for (const a of articles) {
    if (slugs.has(a.slug)) errors.push(`중복 발행: slug "${a.slug}"는 이미 ${slugs.get(a.slug)}에 있습니다. (${a.fileName})`);
    else slugs.set(a.slug, `content/articles/${a.fileName}`);
    const nt = normTitle(a.title);
    if (titles.has(nt) && titles.get(nt) !== a.slug) errors.push(`중복 제목: "${a.title}"는 "${titles.get(nt)}" 글과 같은 제목입니다. (${a.fileName})`);
    else titles.set(nt, a.slug);
  }
  return errors;
}
