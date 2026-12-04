# 파일 목록 · 내보내기 · 보안 점검 결과

## 1. 저장소에 들어가는 파일 (GitHub에 올릴 전체)

### 사이트 본체 — 방문자에게 그대로 공개되는 파일
| 경로 | 설명 |
|------|------|
| `index.html` | 메인 한국어 페이지 (로고 이미지가 코드 안에 들어 있어 약 130KB) |
| `columns/index.html` | 컬럼 목록 (**자동 갱신 구간**이 있음) |
| `columns/<slug>.html` × 12 | 기존 컬럼 12편 (그대로 보존, 수정 금지) |
| `en/ zh/ ja/ vi/ fr/ index.html` | 해외용 5개 언어 페이지 |
| `css/columns.css · lang.css · intl.css` | 스타일 |
| `js/lang.js` | 언어 선택 드롭다운 동작 |
| `sitemap.xml · feed.xml · llms.txt` | 검색엔진·AI용 (**자동 갱신 구간**이 있음) |
| `robots.txt` | AI 크롤러 허용 설정 |
| `naver8e58c95cd9d82872fbc41776e60a23ef.html` | 네이버 서치어드바이저 인증 파일 (**삭제 금지**, 내용 수정 금지) |
| `_headers` | Cloudflare Pages 보안 헤더·`pages.dev` 주소 검색 제외 설정 |
| `images/` | (아직 없음) 새 글의 대표 이미지를 올리면 생기는 폴더 |

### 자동화·운영용 — 홈페이지에는 공개되지 않는 파일 (빌드 시 제외됨)
| 경로 | 설명 |
|------|------|
| `AGENTS.md` | ChatGPT 작성 규칙 |
| `content/articles/` | **새 아티클 투입 폴더** (`_TEMPLATE.md`, `README.md` 포함) |
| `content/legacy.json` | 기존 12편의 목록·요약 정보 |
| `site.config.json` | 사이트 주소, 카테고리, 금지 표현 목록 등 설정 |
| `scripts/` | 빌드·검증 스크립트 (`build.mjs`, `pipeline.mjs`, `selftest.mjs`, `lib/*.mjs`) |
| `tests/selftest-core.mjs` | 자동화 로직 자체 테스트 37개 |
| `package.json · .node-version` | 빌드 환경 설정(Node 20, 외부 패키지 없음) |
| `.github/workflows/validate.yml` | PR 자동 검증 |
| `.github/workflows/daily-rebuild.yml` | (선택) 예약 발행용 매일 재빌드 |
| `.gitignore` | 비밀 파일·빌드 결과물이 저장소에 올라가지 않게 막음 |
| `docs/` | 이 매뉴얼들 |
| `README.md` | 프로젝트 개요 |

> 점(.)으로 시작하는 파일(`.github`, `.gitignore`, `.node-version`)은 숨김 파일입니다. 업로드할 때 빠지지 않게 주의하세요. ([migration-guide.md](migration-guide.md) 1·2단계)

## 2. 내보내기(다운로드) 방법
- 현재 작업 환경에서 파일을 외부로 내보내는 기능(ZIP 다운로드, GitHub 연결 등)은 **담당자 화면의 메뉴를 통해서만** 가능하며, 어떤 메뉴가 있는지는 확인하지 못했습니다. 프로젝트 화면의 **다운로드/내보내기/GitHub** 관련 메뉴를 찾아 주세요. 없으면 알려 주세요.
- 내려받은 뒤 위 목록의 파일이 **모두 있는지** 대조합니다. 특히 `.github`, `scripts`, `content`, `AGENTS.md`, `package.json` 이 있어야 자동 발행이 작동합니다.

## 3. 자동 갱신 구간 (사람이 손대면 안 되는 곳)
다음 파일 안의 `<!-- AUTO:이름:START -->` ~ `<!-- AUTO:이름:END -->` 사이는 빌드 때마다 새로 만들어집니다. 직접 고쳐도 다음 빌드에서 덮어씌워집니다.

| 파일 | 구간 이름 | 만들어지는 내용 |
|------|-----------|------------------|
| `index.html` | `HOME-LATEST` | 메인 "최신 컬럼" 5편 |
| `columns/index.html` | `LIST`, `LIST-JSONLD` | 컬럼 목록, ItemList 구조화 데이터 |
| `sitemap.xml` | `COLUMN-URLS` | 컬럼 URL 목록과 최종 수정일 |
| `feed.xml` | `FEED-ITEMS` | RSS 항목 |
| `llms.txt` | `LLMS-COLUMNS` | AI용 컬럼 요약 목록 |

이 표시(주석)는 빌드 결과물(dist)에서는 제거되어 방문자에게 보이지 않습니다.

## 4. 보안 재점검 결과 (2026-11-30, 코드 전체 검색)
| 점검 | 결과 |
|------|------|
| API 키·토큰 패턴 (`ghp_`, `github_pat_`, `sk-`, `AKIA`, 개인키, `xox*`, `AIza*`) | 발견 0건 |
| `password / secret / api_key / bearer` 값 할당 | 발견 0건 |
| 환경변수 파일(`.env` 등) | 없음, `.gitignore` 로 차단 |
| 공개되는 개인정보 | 회사 대표 연락처(01@ideafirst.co.kr, 02-3445-3333)와 주소뿐. 이미 홈페이지에 공개된 정보 |
| 외부 스크립트 | 구글 폰트(CSS)만 사용. 광고·추적 스크립트 없음 |
| 보안 헤더 | `_headers` 로 nosniff, Referrer-Policy, X-Frame-Options 등 추가 |
| 저장소 내 비밀 노출 자동 감시 | `validate.yml` 5번 단계가 PR마다 검사 |

**⚠️ 이 점검이 보장하지 않는 것**
- GitHub·Cloudflare·ChatGPT **계정 자체의 보안**(2단계 인증, 토큰 관리)은 이 코드로 보장되지 않습니다. 세 계정 모두 **2단계 인증(2FA)** 을 켜세요.
- `daily-rebuild` 를 쓸 때 만드는 Deploy hook 주소는 **GitHub Secrets 에만** 저장하세요.

## 5. 검색 인증 유지 현황
| 항목 | 상태 |
|------|------|
| 네이버 서치어드바이저 | 인증 파일이 소스에 포함되어 있고, 빌드에서 **원본 그대로** 복사됩니다 |
| 구글 서치콘솔 | **소스 안에 구글 인증 파일·메타태그가 없습니다.** DNS(TXT) 방식이면 전환 후에도 유지됩니다. 파일/태그 방식이었다면 해당 값을 알려 주세요 |
| sitemap / canonical / hreflang / JSON-LD / robots / llms.txt / RSS | 모두 유지. 새 글은 자동 반영 |

## 6. 알아 둘 변경점 (URL)
- 새 호스팅(Cloudflare Pages)은 `…/columns/글이름.html` 로 접속하면 `…/columns/글이름` 으로 **자동 이동(영구 이동)** 시킵니다. 이 동작은 끌 수 없습니다.
- 이에 맞춰 컬럼 글의 canonical·sitemap·RSS·구조화 데이터 주소를 **확장자 없는 형태**로 빌드 때 변환합니다. (예전 `.html` 주소로 들어와도 자동으로 새 주소로 이동하므로 링크가 깨지지 않습니다.)
- 메인(`/`), 컬럼 목록(`/columns/`), 해외 언어 페이지(`/en/` 등)의 주소는 **그대로**입니다.
