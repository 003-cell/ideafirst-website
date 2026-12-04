# 아이디어퍼스트 IDEAFIRST — Wellness Builder

병원 전문 웰니스 빌더 기업 사이트 + 원장 대상 SEO/GEO 컬럼. 운영 도메인: **https://www.ideafirst.co.kr**

## 현재 상태 (2026-11-30)
- **현재 라이브**: Genspark Hosted Deploy(`*.vip.gensparksite.com`)를 `www.ideafirst.co.kr` 이 가리키는 구조. 컬럼 12편, 5개 언어 페이지, 네이버 인증 파일 반영 완료.
- **준비 완료(미이전)**: GitHub + Cloudflare Pages 이전용 파일, 아티클 자동 발행 시스템, 운영자 매뉴얼. **GitHub 저장소 생성, 파일 업로드, Cloudflare 연결, 가비아 DNS 전환은 담당자가 직접 해야 합니다** → `docs/migration-guide.md`
- ⚠️ 이 상태에서 Genspark 쪽에 다시 "배포"하면 `scripts/`, `docs/`, `AGENTS.md`, `content/` 등 **개발용 파일이 현재 라이브 사이트에 그대로 공개**됩니다(민감정보는 없지만 불필요). 또 `index.html` 등에 들어간 자동 갱신 표시(주석)도 그대로 나갑니다. Cloudflare Pages 이전 전까지는 Genspark 재배포를 피하세요.

## A안 진행표: Cloudflare 이전 후 공개 (Genspark 재배포 없음)
- [x] 사이트 소스 정리, 자동 발행 스크립트·검증·문서 작성 (에이전트)
- [x] 신규 아티클 `ai-answer-check-for-clinics` 작성 및 로직 검증 (에이전트)
- [ ] **윤제우 대표 본인이 칼럼 내용 확인** (대표 명의 글, 첫 빌드에서 PR 없이 바로 공개되므로 업로드 전에 확인. 공개를 미루려면 파일 맨 위 `status: published` 가 아니라 front matter 에 `status: draft` 한 줄 추가)
- [ ] 프로젝트 화면에서 소스 내보내기(ZIP/GitHub 메뉴) 찾기: 담당자
- [ ] GitHub 저장소 `ideafirst-website` 생성 + 파일 업로드 (`.github` 숨김 폴더 포함 확인): 담당자
- [ ] GitHub Actions `validate` 통과(✓) 확인
- [ ] Cloudflare Pages 연결 + `*.pages.dev` 주소에서 검수 체크리스트 통과
- [ ] 위가 모두 통과한 뒤에만 가비아 `www` 값 변경 (변경 전 현재 값 메모)
- [ ] 전환 후 `www.ideafirst.co.kr/columns/` 에서 신규 칼럼 공개 확인 + 서치콘솔/서치어드바이저 사이트맵 재제출
- 신규 칼럼의 `date`(2026-12-04)는 실제 공개일과 다르면 안 됩니다. 이전이 늦어지면 공개 직전에 날짜를 실제 공개일로 바꿔야 합니다.

## 구조
```
index.html, columns/, en|zh|ja|vi|fr/   사이트 본체(기존 디자인·콘텐츠 그대로)
content/articles/<slug>.md              ← 새 아티클은 여기에 파일 1개만 추가
content/legacy.json                     기존 12편 메타데이터
site.config.json                        주소·카테고리·금지 표현·기본 문구
scripts/                                빌드·검증 (Node 20, 외부 패키지 없음)
tests/selftest-core.mjs                 자동화 로직 자체 테스트 37개
.github/workflows/                      validate(PR 검증), daily-rebuild(선택)
AGENTS.md                               ChatGPT 작성 규칙
docs/                                   운영자 매뉴얼
_headers, .node-version, package.json   Cloudflare Pages 설정
```

## 발행된 컬럼 (기존 12편, 그대로 보존)
2026-11-28: geo-chatgpt-hospital-citation, medical-ad-law-checklist, cac-ltv-for-directors, review-flywheel-for-clinics, foreign-patient-5-steps
2026-11-30: consultation-conversion-rate, local-search-naver-google-place, director-personal-branding-shortform, regenerative-medicine-ad-caution, treatment-page-template-for-ai, marketing-agency-selection-checklist, weekly-kpi-dashboard-for-directors

## 신규 아티클 (content/articles/, 자동 빌드 대상)
- `ai-answer-check-for-clinics` — 2026-12-04, 저자 윤제우 대표(person), GEO. **현재 라이브에는 없음.** `.md` 원본은 빌드를 거쳐야 페이지가 되므로 Cloudflare Pages 이전 후 첫 빌드부터 공개됩니다. 빌드 로직(planSite)을 브라우저에서 같은 코드로 돌려 오류 0, 경고 0, 목록·메인·사이트맵·피드·llms.txt 반영, Article/FAQPage/BreadcrumbList 구조화 데이터 생성을 확인했습니다.
- 윤제우 대표 명의 글은 front matter에 `author: 윤제우 대표` + `author_type: person` 으로 작성합니다. 명의 글이므로 게시 전 본인 검토 필요.

## 아티클 자동 발행 흐름
1. ChatGPT가 `AGENTS.md` 규칙대로 `article/<slug>` 브랜치에 `content/articles/<slug>.md` 1개를 추가하고 PR 생성
2. GitHub Actions(`validate`) 자동 검증: front matter, 핵심 요약·질문형 h2·FAQ 3개, 금지 표현, 중복 slug/제목, 깨진 링크, 이미지 파일·alt, 허용 파일 외 수정 여부, 비밀키 패턴
3. Cloudflare Pages 미리보기 주소 자동 생성
4. 담당자 검수 후 **Merge = 발행 승인** → `main` 반영 시 `www.ideafirst.co.kr` 자동 배포
5. 빌드가 실패하면 기존 사이트는 그대로 유지, 롤백 방법은 `docs/troubleshooting-rollback.md`

빌드가 자동으로 만드는 것: 아티클 상세 페이지(Article·FAQPage·BreadcrumbList JSON-LD, OG, canonical, 대표 이미지/카테고리/태그/작성자/발행일/수정일/감수자 반영), 컬럼 목록(+ItemList), 메인 최신 5편, sitemap.xml, feed.xml, llms.txt, 관련 글.
`status: draft`는 비공개, 미래 `date`는 예약(날짜가 지난 뒤 재빌드 시 공개).

## 명령어 (Node 20 필요, Cloudflare/GitHub Actions가 자동 실행)
- `npm test` 자동화 로직 자체 테스트
- `npm run check` 아티클 검증만
- `npm run build` 검증 + `dist/` 생성 (Cloudflare Pages 빌드 출력 폴더)

## 검증 현황 (정직한 기록)
- **브라우저에서 확인함**: 자체 테스트 37/37 통과, 신규 글 0편일 때 목록·메인·사이트맵·피드·llms.txt 생성 결과가 기존 파일과 **동일**(회귀 없음), 기존 19개 페이지 링크 깨짐 0건, 템플릿 글의 생성 페이지가 데스크톱·모바일에서 정상 렌더링.
- **확인하지 못함**: 이 작업 환경에는 Node 셸이 없어 `scripts/build.mjs`(파일 읽기/쓰기, dist 복사, 확장자 제거 단계)와 `npm test` 를 **실제로 실행해 보지 못했습니다.** 핵심 로직(`scripts/lib`, `pipeline.mjs`)은 브라우저에서 같은 코드로 검증했지만, 파일 입출력 부분은 첫 GitHub Actions 실행(`validate`)에서 처음 검증됩니다. 실패하면 Actions 로그를 전달해 주세요.
- 테스트 37개 중 마지막으로 추가한 1개(본문 안내 주석 제외)는 추가 후 통과를 확인했습니다. 다만 그 뒤에 `build.mjs` 의 확장자 제거 정규식을 한 번 수정했고, 이 수정은 실행해 보지 못했습니다.
- 미확인: Cloudflare Pages 실제 빌드, 미리보기 주소 댓글 동작, ChatGPT 커넥터의 PR 생성 권한.

## 알아 둘 점
- Cloudflare Pages는 `.html` 주소를 확장자 없는 주소로 영구 이동시킵니다. 컬럼 글의 canonical·sitemap·RSS 주소는 빌드에서 확장자 없는 형태로 변환됩니다(`site.config.json` 의 `stripHtmlExtension`). 옛 주소는 자동 이동합니다.
- 구글 서치콘솔 인증 코드는 소스에 없음(DNS 방식이면 유지됨). 네이버 인증 파일은 원본 그대로 포함.
- 자동 일일 발행은 "ChatGPT가 매일 PR을 열어 주는 것"에 달려 있습니다. 이 저장소는 검증·배포를 담당하며, ChatGPT를 매일 실행시키는 기능은 포함하지 않습니다.
- 컬럼은 일반 정보 제공용입니다. 의료법·재생의료 관련 글은 게시 전 법무/심의 확인 필요. 금지 표현 검사는 후보만 걸러 줄 뿐 적법성을 보증하지 않습니다.
- 번역(en/zh/ja/vi/fr)은 초안이며 원어민 검수 권장. 컬럼 본문은 한국어만 있음.
- 연락 방식은 mailto/전화(01@ideafirst.co.kr, 02-3445-3333). 문의 폼/DB 없음.

## 운영자 문서
`docs/README.md`(전체 그림) → `docs/migration-guide.md`(GitHub·Cloudflare·가비아) → `docs/chatgpt-and-review.md`(권한·지시문·검수) → `docs/troubleshooting-rollback.md`(복구) / `docs/file-inventory.md`(파일 목록·보안)
