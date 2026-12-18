// 오늘의 말씀: 회사 사명(항상 기뻐하라)과 하루 한 절을 한국어 페이지 하단(푸터 바로 위)에 넣는다.
// 구절 목록은 content/daily-word.json 에서 관리한다. 날짜(한국 시간)에 따라 방문자 브라우저에서 한 절을 고른다.
import { escText, jsonForScript } from './util.mjs';

export function withDailyWord(path, html, word) {
  if (!word || !Array.isArray(word.verses) || !word.verses.length) return html;
  if (!path.endsWith('.html') || !html.includes('property="og:url"') || html.includes('id="if-word"')) return html;
  if (!/<html[^>]*lang="ko"/.test(html) || !html.includes('<footer')) return html;
  const m = word.mission || {};
  const first = word.verses[0];
  const block = `<section id="if-word" aria-label="오늘의 말씀" style="background:#f6f6f4;border-top:1px solid #e4e4df;padding:clamp(36px,6vw,64px) 24px;text-align:center;color:#151515">
<p style="margin:0 0 10px;font-size:12px;letter-spacing:.18em;color:#8a8a8a">${escText(m.label || '')}</p>
<p style="margin:0;font-size:clamp(24px,3.4vw,36px);font-weight:500;letter-spacing:-.03em">${escText(m.text || '')}</p>
<p style="margin:8px 0 0;font-size:13px;color:#8a8a8a">${escText(m.ref || '')}</p>
<div style="width:36px;height:1px;background:#c8532b;margin:26px auto"></div>
<p style="margin:0 0 10px;font-size:12px;letter-spacing:.18em;color:#8a8a8a">오늘의 말씀</p>
<blockquote style="margin:0 auto;max-width:34em;font-size:clamp(16px,1.9vw,19px);line-height:1.8;word-break:keep-all"><span id="if-word-t">${escText(first.t)}</span><cite style="display:block;margin-top:8px;font-style:normal;font-size:13px;color:#8a8a8a"><span id="if-word-r">${escText(first.r)}</span> · 개역한글</cite></blockquote>
<script>(function(){try{var v=${jsonForScript(word.verses)};var k=new Date(Date.now()+324e5);var d=Math.floor((Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate())-Date.UTC(k.getUTCFullYear(),0,1))/864e5);var x=v[d%v.length];document.getElementById('if-word-t').textContent=x.t;document.getElementById('if-word-r').textContent=x.r}catch(e){}})();</script>
</section>
`;
  return html.replace(/<footer/, `${block}<footer`);
}
