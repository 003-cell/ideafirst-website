// 링크 검사용 순수 함수

/** HTML에서 href/src 값을 모두 꺼낸다 */
export function extractLinks(html) {
  const out = [];
  const re = /\b(?:href|src)\s*=\s*"([^"]*)"/gi;
  let m;
  while ((m = re.exec(html))) out.push(m[1]);
  return out;
}

function normalize(p) {
  const parts = [];
  for (const seg of p.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  const joined = '/' + parts.join('/');
  return p.endsWith('/') && parts.length ? joined + '/' : joined;
}

/**
 * 링크를 사이트 내부 절대 경로(/columns/x.html)로 바꾼다.
 * 외부 주소·앵커·mailto 등 검사 대상이 아니면 null.
 * @param {string} fromFile 링크가 들어 있는 파일의 사이트 상대 경로 (예: 'columns/x.html')
 */
export function resolveLink(fromFile, link, siteUrl = '') {
  if (!link) return null;
  let l = link.trim();
  if (siteUrl && l.startsWith(siteUrl)) l = l.slice(siteUrl.length) || '/';
  if (l.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(l)) return null;
  l = l.split('#')[0].split('?')[0];
  if (!l) return null;
  // Cloudflare가 라이브 사이트에서 자동으로 붙이는 경로는 소스에 없으므로 검사하지 않는다
  if (l.startsWith('/cdn-cgi/')) return null;
  if (l.startsWith('/')) return normalize(l);
  const base = '/' + fromFile.replace(/[^/]*$/, '');
  return normalize(base + l);
}

/** 사이트 파일 집합(앞 슬래시 없는 경로)에 대상이 있는지 */
export function linkExists(sitePath, files) {
  const p = sitePath.replace(/^\//, '');
  if (p === '' || p.endsWith('/')) return files.has(p + 'index.html');
  return files.has(p) || files.has(p + '.html') || files.has(p + '/index.html');
}

/** 한 페이지의 깨진 링크 목록 */
export function findBrokenLinks(fromFile, html, files, siteUrl = '') {
  const broken = [];
  for (const link of new Set(extractLinks(html))) {
    const target = resolveLink(fromFile, link, siteUrl);
    if (target && !linkExists(target, files)) broken.push(link);
  }
  return broken;
}
