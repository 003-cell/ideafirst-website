// 아주 단순한 front matter 파서 (외부 패키지 없음)
// 지원: key: value / key: (빈 값) 아래에 "- 항목" 목록 / # 주석 줄 / 따옴표로 감싼 값

const unquote = (v) => {
  const m = /^(["'])([\s\S]*)\1$/.exec(v);
  return m ? m[2] : v;
};

/**
 * @returns {{data: object|null, body: string, error?: string}}
 */
export function parseFrontMatter(text) {
  const src = String(text ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/.exec(src);
  if (!m) return { data: null, body: src, error: '파일 맨 위에 --- 로 감싼 front matter 블록이 없습니다.' };

  const data = {};
  let curKey = null;
  for (const raw of m[1].split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const item = /^\s*-\s+([\s\S]*)$/.exec(raw);
    if (item && curKey && Array.isArray(data[curKey])) {
      data[curKey].push(unquote(item[1].trim()));
      continue;
    }
    const kv = /^([A-Za-z_][\w-]*)\s*:\s*([\s\S]*)$/.exec(raw);
    if (!kv) return { data: null, body: m[2], error: `front matter에서 이해할 수 없는 줄: "${raw.trim()}"` };
    curKey = kv[1];
    const v = kv[2].trim();
    data[curKey] = v === '' ? [] : unquote(v);
  }
  return { data, body: m[2] };
}
