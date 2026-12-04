// 순수 유틸 (Node 내장 모듈을 쓰지 않아 브라우저에서도 테스트 가능)

export const escText = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const escAttr = (s) => escText(s).replace(/"/g, '&quot;');
export const escXml = (s) => escAttr(s).replace(/'/g, '&apos;');

/** 제목/요약처럼 짧은 문장에서 <strong>, <em>, <b>만 허용하고 나머지는 이스케이프 */
export const inlineHtml = (s) => escText(s).replace(/&lt;(\/?)(strong|em|b)&gt;/g, '<$1$2>');

export function stripTags(html) {
  return String(html ?? '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export const ymdDots = (d) => String(d).replace(/-/g, '.');

export function isValidDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? ''));
  if (!m) return false;
  const y = +m[1], mo = +m[2], d = +m[3];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-11-30' -> 'Mon, 30 Nov 2026 00:00:00 +0900' */
export function rfc822(ymd) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return `${DAYS[dt.getUTCDay()]}, ${String(d).padStart(2, '0')} ${MONTHS[m - 1]} ${y} 00:00:00 +0900`;
}

/** 한국 시간(KST) 기준 오늘 날짜 YYYY-MM-DD */
export function todayKst(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

/** <script type=application/ld+json> 안에 안전하게 넣기 위한 JSON 직렬화 */
export function jsonForScript(obj, indent) {
  return JSON.stringify(obj, null, indent).replace(/</g, '\\u003c');
}

/** 제목 중복 비교용 정규화 */
export const normTitle = (t) => String(t ?? '').toLowerCase().replace(/[\s"'“”‘’.,:;!?·\-—]/g, '');
