// CEO 컬럼: 발행된 대표 명의 글만 별도 분류하는 빌드 확장.
import { escText, escAttr, jsonForScript, ymdDots } from './util.mjs';
import { pagePath, catKo } from './render.mjs';

const CEO = '/ceo-column/';
const AUTHOR = '/author/noah-yun/';
const PHOTO = '/images/noah-yun.jpg';
const NAME = 'Noah Yun';
const KO = '윤제우';
const SERIES = '윤제우의 글로벌 웰니스 인사이트';
const JOURNAL = 'IDEAFIRST JOURNAL';
const JOURNAL_SUB = 'The Wellness Perspective';
const TAGLINE = '의료산업의 미래와 병원의 성장 전략';
const TOPICS = [
  ['Global Wellness', '글로벌 웰니스 시장과 미래 산업'],
  ['Hospital Strategy', '병원 경영, MSO, 수익 구조'],
  ['Global Patient', '해외환자 유치 및 의료관광'],
  ['AI & GEO', 'AI, 검색 마케팅, 의료 플랫폼'],
  ['Brand Leadership', '병원 브랜딩 및 리더십']
];
const BIO = '아이디어퍼스트 창업자 겸 대표. 브랜드 전략, 병원 경영과 성장, 해외환자 유치, AI 기반 의료 마케팅을 연결하는 비즈니스 전략에 집중합니다.';
const isAuthor = (html) => /<meta name="author" content="(?:윤제우(?: 대표| 대표이사)?|Noah Yun)">/.test(html);

function profile(cfg) {
  const authorUrl = cfg.siteUrl + AUTHOR;
  return {
    '@type': 'Person', '@id': authorUrl + '#person', name: NAME, alternateName: KO,
    url: authorUrl, image: cfg.siteUrl + PHOTO, jobTitle: 'Founder & CEO',
    worksFor: { '@type': 'Organization', name: cfg.publisherName, url: cfg.siteUrl + '/' },
    description: BIO,
    knowsAbout: ['병원 성장전략', '글로벌 웰니스 비즈니스', '병원 브랜딩', '해외환자 유치', 'AI 의료 마케팅']
  };
}

const style = `
.ceo-site .nav .wrap{height:auto;min-height:68px;gap:20px;flex-wrap:wrap;padding-top:15px;padding-bottom:15px}
.ceo-site .nav .menu{display:flex;flex-wrap:wrap;gap:16px;font-size:14px}
.ceo-hero{margin:0;padding:clamp(48px,8vw,110px) 0;background:#151e1c;color:#fff}
.ceo-hero .eyebrow{font:500 14px/1.4 var(--disp);letter-spacing:.18em;color:#d2c1a2;margin-bottom:22px}
.ceo-hero h1{font-size:clamp(32px,5.4vw,64px);line-height:1.2;letter-spacing:-.05em;word-break:keep-all;max-width:18em}
.ceo-hero p{max-width:40em;margin-top:20px;font-size:17px;line-height:1.85;color:#e1e4de;word-break:keep-all}
.ceo-hero .by{margin-top:38px;display:flex;flex-wrap:wrap;align-items:center;gap:16px}
.ceo-hero .by a{border:1px solid #d2c1a2;padding:12px 19px;text-decoration:none;font-size:15px}
.ceo-hero .by a:hover{background:#d2c1a2;color:#151e1c}
.ceo-hero .tagline{font-size:clamp(18px,2.2vw,24px);color:#fff;margin-top:16px;letter-spacing:-.02em}
.ceo-topics{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);margin:0 0 clamp(36px,5vw,56px);padding:0;list-style:none}
.ceo-topics li{background:#fff;padding:20px 18px}
.ceo-topics b{display:block;font:500 13px/1.4 var(--disp);letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px}
.ceo-topics span{font-size:14px;line-height:1.6;color:var(--graphite);word-break:keep-all}
@media(max-width:900px){.ceo-topics{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.ceo-topics{grid-template-columns:1fr}}
.ceo-main{padding-top:clamp(42px,6vw,72px)}
.ceo-main>h2{font-size:clamp(24px,3vw,36px);line-height:1.3;margin-bottom:18px;letter-spacing:-.025em}
.ceo-main .sub{color:var(--graphite);margin-bottom:26px;font-size:16px}
.ceo-main .posts{margin-top:24px}
.ceo-profile-grid{display:grid;grid-template-columns:minmax(180px,.8fr) minmax(0,1.4fr);gap:clamp(24px,5vw,72px);margin-bottom:54px}
.ceo-namecard{padding:35px;background:var(--mist);border-top:8px solid var(--ink)}
.ceo-namecard img{display:block;width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;margin-bottom:26px}
.ceo-namecard h2{font-size:clamp(30px,5vw,52px);line-height:1.2;letter-spacing:-.04em}
.ceo-namecard p{margin-top:12px;color:var(--graphite);font-size:17px}
.ceo-profile-grid h3{font-size:21px;margin:0 0 14px}
.ceo-profile-grid p{margin-bottom:18px;color:var(--graphite);word-break:keep-all}
.ceo-profile-grid ul{padding-left:1.2em;color:var(--graphite)}
.ceo-profile-grid li{margin:6px 0}
.ceo-link{display:inline-block;margin:12px 0;font-weight:500;text-underline-offset:4px}
.ceo-mobile-link{display:none}
@media(max-width:760px){.ceo-site .nav .wrap{gap:8px}.ceo-site .nav .menu{gap:12px}.ceo-profile-grid{grid-template-columns:1fr}.ceo-hero p{font-size:16px}}
`;

function shell(cfg, {path,title,description,ld,body}) {
  const url=cfg.siteUrl+path;
  return `<!doctype html><html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escText(title)} | IDEAFIRST</title><meta name="description" content="${escAttr(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${escAttr(title)}"><meta property="og:description" content="${escAttr(description)}"><meta property="og:url" content="${url}">
<meta property="og:site_name" content="${escAttr(cfg.siteName)}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/css/columns.css">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet">
<style>${style}</style><script type="application/ld+json">${jsonForScript({'@context':'https://schema.org','@graph':ld})}</script>
</head><body class="ceo-site">
<header class="nav"><div class="wrap"><a href="/" class="brand">IDEAFIRST</a><nav class="menu" aria-label="주요 메뉴"><a href="/">홈</a><a href="/columns/">전문 컬럼</a><a href="${CEO}"${path===CEO?' aria-current="page"':''}>CEO 컬럼</a><a href="${AUTHOR}"${path===AUTHOR?' aria-current="page"':''}>윤제우 소개</a></nav></div></header>
<main>${body}</main>
<footer><div class="wrap"><div>㈜아이디어퍼스트 IDEAFIRST · 서울 강남구<br>01@ideafirst.co.kr · 02-3445-3333</div><div><a href="/columns/">전문 컬럼</a> · <a href="${CEO}">CEO 컬럼</a> · <a href="${AUTHOR}">윤제우 소개</a></div></div></footer>
</body></html>`;
}

function posts(entries,cfg) {
  if(!entries.length) return '<p class="sub">새 CEO 컬럼은 검토 및 발행 후 이곳에 공개됩니다.</p>';
  return '<ul class="posts">'+entries.map(e=>`<li><a href="${pagePath(cfg,e.slug)}"><time datetime="${e.date}">${ymdDots(e.date)}</time><div><span class="cat">${escText(catKo(cfg,e.category))} · Noah Yun</span><h2>${escText(e.title)}</h2><p>${escText(e.description)}</p></div></a></li>`).join('')+'</ul>';
}

/** 기존 plan의 공개 상세 페이지만 활용. 초안·예약·편집팀 글은 제외. */
export function addCeoPages(plan,cfg) {
  const entries=plan.entries.filter(e=>isAuthor(plan.pages['columns/'+e.slug+'.html']||''));
  const p=profile(cfg);
  const listLd={'@type':'ItemList',itemListElement:entries.map((e,i)=>({'@type':'ListItem',position:i+1,name:e.title,url:cfg.siteUrl+pagePath(cfg,e.slug)}))};
  const collection={'@type':'CollectionPage','@id':cfg.siteUrl+CEO+'#collection',name:JOURNAL+' — '+SERIES,alternateName:JOURNAL_SUB,url:cfg.siteUrl+CEO,inLanguage:'ko',description:'글로벌 의료시장과 웰니스 산업의 변화를 읽는 윤제우의 경영 인사이트',author:{'@id':p['@id']},mainEntity:listLd};
  plan.pages['ceo-column/index.html']=shell(cfg,{path:CEO,title:SERIES,description:'아이디어퍼스트 윤제우 창업자의 글로벌 웰니스, 병원 성장전략, 해외환자 유치, AI와 GEO에 관한 CEO 컬럼.',ld:[p,collection],body:`
<section class="ceo-hero"><div class="wrap"><div class="eyebrow">${JOURNAL} · ${JOURNAL_SUB.toUpperCase()}</div><h1>${SERIES}</h1><p class="tagline">${TAGLINE}</p><p>의료의 미래를 읽고, 병원의 성장 전략을 설계합니다. 글로벌 의료시장의 변화와 병원 경영자가 고민해야 할 질문을 매일 한 편씩 탐구합니다.</p><div class="by"><strong>By Noah Yun · Founder, IDEAFIRST</strong><a href="${AUTHOR}">필자 소개</a></div></div></section>
<section class="wrap ceo-main" aria-label="CEO 컬럼 목록"><ul class="ceo-topics" aria-label="다루는 주제">${TOPICS.map(([en,ko])=>`<li><b>${escText(en)}</b><span>${escText(ko)}</span></li>`).join('')}</ul><h2>최신 CEO 컬럼</h2><p class="sub">매일 한 편 · 월 병원 경영전략 · 화 해외환자 · 수 AI와 GEO · 목 글로벌 웰니스 · 금 병원 브랜딩 · 토 글로벌 사례 · 일 경영철학</p>${posts(entries,cfg)}</section>`});
  const page={'@type':'ProfilePage','@id':cfg.siteUrl+AUTHOR+'#profile',name:'윤제우 Noah Yun | 아이디어퍼스트',url:cfg.siteUrl+AUTHOR,mainEntity:{'@id':p['@id']},inLanguage:'ko'};
  plan.pages['author/noah-yun/index.html']=shell(cfg,{path:AUTHOR,title:'윤제우 Noah Yun | 글로벌 웰니스 비즈니스 전략',description:BIO,ld:[p,page],body:`
<section class="ceo-hero"><div class="wrap"><div class="eyebrow">FOUNDER &amp; CEO · IDEAFIRST</div><h1>윤제우 Noah Yun</h1><p>글로벌 웰니스 비즈니스 전략과 병원의 지속 가능한 성장 구조를 연구하고 설계합니다.</p><div class="by"><a href="${CEO}">CEO 컬럼 읽기</a></div></div></section>
<section class="wrap ceo-main"><div class="ceo-profile-grid"><div class="ceo-namecard"><img src="${PHOTO}" width="560" height="700" alt="윤제우 Noah Yun 아이디어퍼스트 대표" loading="lazy"><h2>윤제우</h2><p>Noah Yun</p><p>대표 · Founder &amp; CEO<br>IDEAFIRST</p></div><div><h3>전문 분야</h3><p>${BIO}</p><ul><li>병원 경영 및 성장전략</li><li>브랜드 전략과 의료기관의 환자 경험</li><li>글로벌 의료관광 및 해외환자 유치</li><li>AI 검색·GEO와 의료 마케팅</li></ul><p lang="en">Noah Yun is the founder and CEO of IDEAFIRST, focusing on healthcare business strategy, clinic branding, international patient acquisition and AI-enabled marketing.</p><a class="ceo-link" href="/#contact">아이디어퍼스트에 문의하기</a></div></div><h2>윤제우의 컬럼</h2>${posts(entries,cfg)}</section>`});
  const sitemap=plan.outputs['sitemap.xml'];
  const latest=entries.reduce((v,e)=>e.lastmod>v?e.lastmod:v,'');
  const date=latest?`<lastmod>${latest}</lastmod>`:'';
  plan.outputs['sitemap.xml']=sitemap.replace('</urlset>',`  <url><loc>${cfg.siteUrl+CEO}</loc>${date}<priority>0.9</priority></url>\n  <url><loc>${cfg.siteUrl+AUTHOR}</loc><priority>0.8</priority></url>\n</urlset>`);
  plan.outputs['llms.txt']=plan.outputs['llms.txt'].replace('## International pages',`- [CEO 컬럼: ${SERIES}](${cfg.siteUrl+CEO}): 윤제우의 공개 기고문\n- [윤제우 (Noah Yun) 필자 소개](${cfg.siteUrl+AUTHOR}): IDEAFIRST 창업자 겸 대표\n\n## International pages`);
  return plan;
}

/** 본문에 새 페이지의 링크를 추가하고, 대표 명의 글의 Person을 동일 인물 ID로 연결한다. */
export function withCeoNavigation(path,html,cfg) {
  if(!path.endsWith('.html')||!html.includes('property="og:url"')||html.includes('class="ceo-site"')) return html;
  if(!/<html[^>]*lang="ko"/.test(html)) {
    return html.replace('</footer>', '<div class="wrap" style="margin-top:18px"><a href="'+CEO+'">CEO Column (Korean)</a> · <a href="'+AUTHOR+'">Noah Yun</a></div></footer>');
  }
  let out=html;
  out=out.replace(/(<nav class="menu"[^>]*>[\s\S]*?)(<\/nav>)/, '$1<a href="'+CEO+'">CEO 컬럼</a>$2');
  if(path==='index.html') {
    out=out.replace('<div class="more"><a class="ghost" href="/columns/">컬럼 전체 보기</a></div>','<div class="more" style="display:flex;flex-wrap:wrap;gap:12px"><a class="ghost" href="/columns/">컬럼 전체 보기</a><a class="ghost" href="'+CEO+'">CEO 컬럼 · 윤제우</a></div>');
    out=out.replace('</head>','<style>@media(min-width:1101px){.nav .menu{gap:clamp(12px,1.5vw,22px)}}@media(max-width:1100px){.nav .menu{display:none}.ceo-direct{display:flex;justify-content:center;border-top:1px solid var(--line);font-size:14px;padding:7px 0}.ceo-direct a{font-weight:500}}@media(min-width:1101px){.ceo-direct{display:none}}</style></head>');
    out=out.replace('</header>','<div class="ceo-direct"><a href="'+CEO+'">CEO 컬럼 · 윤제우</a></div></header>');
  }
  if(isAuthor(out)&&path.startsWith('columns/')){
    const p=profile(cfg);
    out=out.replace(/"author":\{"@type":"Person","name":"(?:윤제우(?: 대표| 대표이사)?|Noah Yun)"\}/, '"author":'+jsonForScript(p));
    out=out.replace(/<span>((?:윤제우(?: 대표| 대표이사)?|Noah Yun))<\/span>/,'<span><a href="'+AUTHOR+'">Noah Yun</a> · <a href="'+CEO+'">CEO 컬럼</a></span>');
  }
  return out.replace('</footer>', '<div class="wrap" style="margin-top:18px"><a href="'+CEO+'">CEO 컬럼</a> · <a href="'+AUTHOR+'">윤제우 소개</a></div></footer>');
}
