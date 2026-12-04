# 이전 가이드: GitHub → Cloudflare Pages → 가비아 DNS

> 화면의 버튼·메뉴 이름은 GitHub·Cloudflare가 개편하면 조금 달라질 수 있습니다. 비슷한 이름의 메뉴를 찾으세요.
> 막히면 **화면 캡처**를 보내 주세요. 비밀번호·토큰이 보이지 않게 가리고 보내세요.

## 0. 시작 전 준비물
- [ ] GitHub 계정 (이미 ChatGPT와 연결한 계정)
- [ ] Cloudflare 계정 (무료 가입: dash.cloudflare.com)
- [ ] 가비아 로그인 정보
- [ ] **현재 사이트의 소스 파일 전체** (아래 1단계)
- [ ] **현재 가비아 `www` 레코드 값 메모** — 가비아 DNS 설정에서 `www` 의 현재 타입(CNAME)과 값을 **캡처 또는 복사해서 저장**해 두세요. 문제가 생기면 이 값으로 되돌립니다. (가장 중요한 안전장치)

---

## 1. 소스 파일 확보 (내보내기)

필요한 파일 목록은 [file-inventory.md](file-inventory.md) 에 있습니다. 파일은 총 50여 개이며 폴더 구조를 그대로 유지해야 합니다.

**방법 A (권장) — 현재 작업 환경(Genspark)에서 내보내기**
1. 이 프로젝트 화면에 **코드 다운로드 / ZIP 내보내기 / GitHub 연결** 같은 메뉴가 있는지 찾아봅니다. (메뉴 이름은 제가 확인할 수 없습니다.)
2. 있으면 그 기능으로 전체 파일을 내려받습니다. ZIP이면 압축을 풀어 폴더 구조를 확인합니다. 풀었을 때 `index.html`, `columns/`, `scripts/`, `content/`, `.github/` 등이 보여야 합니다.

**방법 B — 메뉴가 없다면**
- 저에게 "내보내기 메뉴가 없다"고 알려 주세요. 다른 방법을 같이 찾겠습니다.
- ⚠️ `index.html` 은 로고 이미지가 코드 안에 들어 있어 약 130KB로 큽니다. 직접 복사·붙여넣기는 위험하니 가급적 파일 단위로 내려받으세요.

⚠️ **숨김 파일 주의**: 이름이 점(`.`)으로 시작하는 `.github`, `.gitignore`, `.node-version` 은 윈도우/맥에서 숨겨져 있을 수 있습니다. 반드시 포함되어야 합니다.
- 윈도우 탐색기: 보기 → 표시 → **숨긴 항목** 체크
- 맥 Finder: `Command + Shift + .` (점) 로 숨김 파일 표시

---

## 2. GitHub 저장소 만들기 + 파일 올리기

1. github.com 로그인 → 우측 상단 **`+` → New repository**
2. 설정
   - Repository name: **`ideafirst-website`**
   - **Public / Private 선택 기준** (중요):
     - **Public(공개) 권장**: 이 저장소에는 비밀 정보가 없고, 홈페이지 내용은 어차피 누구나 볼 수 있습니다. 공개 저장소는 **무료로 `main` 보호 규칙(담당자 승인 없이는 발행 불가)** 을 쓸 수 있습니다.
     - **Private(비공개)**: 가능하지만 GitHub **무료 요금제에서는 `main` 보호 규칙을 쓸 수 없습니다.** 비공개로 하려면 GitHub Pro/Team(유료) 가입이 필요합니다. 보호 규칙 없이 운영하면 ChatGPT 연결 권한이 잘못 설정되었을 때 승인 없이 곧바로 발행될 수 있습니다.
   - "Add a README file" 등 **아무것도 체크하지 않습니다.**
3. **Create repository** 클릭
4. 파일 올리기 — 둘 중 편한 방법:

**방법 ① 웹에서 업로드 (가장 쉬움)**
1. 생성된 빈 저장소 화면의 **"uploading an existing file"** 링크 클릭
2. 압축 푼 폴더 **안의 내용물 전체**(폴더째가 아니라 `index.html`, `columns` … 가 보이는 상태에서 전부 선택)를 끌어다 놓습니다.
3. 업로드 완료까지 기다린 뒤 아래 **Commit changes** 클릭 (메시지: `사이트 최초 업로드`)
4. 업로드 후 저장소 화면에서 `.github/workflows/validate.yml` 이 보이는지 확인합니다. **안 보이면 숨김 폴더가 빠진 것**이니 `Add file → Upload files` 로 `.github` 폴더를 다시 올립니다.
- 한 번에 올릴 수 있는 파일은 약 100개까지입니다. 이 사이트는 50여 개라 한 번에 가능합니다.

**방법 ② GitHub Desktop 앱 (숨김 파일이 확실히 포함됨)**
1. desktop.github.com 에서 앱 설치·로그인
2. File → **Add local repository** 에서 압축 푼 폴더 선택 (저장소가 아니라고 나오면 "create a repository" 클릭)
3. 저장소 이름 `ideafirst-website`, **Publish repository** (공개/비공개 선택은 위 설명 참고. 비공개로 하려면 "Keep this code private" 체크)

5. **확인**: 저장소 첫 화면에 `AGENTS.md`, `package.json`, `columns`, `content`, `scripts`, `.github` 가 보이면 성공입니다.
6. 상단 **Actions** 탭 → `validate` 가 ✓(초록)로 끝나는지 확인합니다. ✗(빨강)이면 클릭해서 오류 문구를 저에게 보내 주세요. 이 단계가 통과해야 다음으로 갑니다.

---

## 3. Cloudflare Pages 연결

1. dash.cloudflare.com 로그인 → 왼쪽 **Workers & Pages** → **Create** → **Pages** 탭 → **Connect to Git**
2. **GitHub 연결**을 허용합니다. 접근 범위는 **Only select repositories → `ideafirst-website` 하나만** 선택하세요.
3. 저장소 `ideafirst-website` 선택 → **Begin setup**
4. 설정값 (정확히 입력):

| 항목 | 값 |
|------|----|
| Project name | `ideafirst-website` (주소가 `ideafirst-website.pages.dev` 가 됩니다) |
| Production branch | `main` |
| Framework preset | **None** |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | (비워 둠) |
| Environment variables | 없어도 됨 (Node 20은 `.node-version` 파일이 지정) |

5. **Save and Deploy** → 빌드가 끝날 때까지 1~3분 기다립니다. 성공하면 `https://ideafirst-website.pages.dev` 같은 주소가 나옵니다.
   - 프로젝트 이름이 이미 있으면 Cloudflare가 뒤에 문자를 붙일 수 있습니다. 그 경우 실제 주소를 사용하세요.
6. **새 호스팅 검수 체크리스트** — `…pages.dev` 주소로 접속해서 모두 확인합니다.

| 확인 | 방법 |
|------|------|
| 메인 화면이 지금 홈페이지와 똑같다 | 두 창을 나란히 놓고 비교 (로고·글씨·색·메뉴) |
| 컬럼 목록에 기존 12편이 있다 | `/columns/` |
| 컬럼 글 아무거나 3개 열림 | 목록에서 클릭 |
| 언어 선택(English/中文/日本語/Tiếng Việt/Français) 작동 | 우측 상단 🌐 |
| 모바일 화면 정상 | 폰에서 접속 |
| `/sitemap.xml`, `/feed.xml`, `/llms.txt`, `/robots.txt` 열림 | 주소 끝에 붙여서 접속 |
| 네이버 인증 파일 열림 | `/naver8e58c95cd9d82872fbc41776e60a23ef.html` |

   - 참고 1: Cloudflare Pages는 `…/columns/글이름.html` 로 접속하면 자동으로 `…/columns/글이름` 으로 연결(이동)합니다. 정상 동작이며, 정본(canonical) 주소와 sitemap 도 이 형태로 맞춰 두었습니다. 기존 주소로 들어오는 방문자·검색엔진도 새 주소로 자동 이동합니다.
   - 참고 2: `pages.dev` 주소는 검색에 노출되지 않도록 설정해 두었습니다(`_headers`). 실제 도메인(www.ideafirst.co.kr)에는 영향이 없습니다.

⛔ **여기까지 하나라도 이상하면 가비아 DNS는 절대 바꾸지 마세요.** 지금 홈페이지는 계속 정상 운영됩니다.

---

## 4. 도메인 전환 (가비아 DNS) — 위 검수가 모두 통과한 뒤에만

> 전환 시 몇 분~수 시간 동안 일부 방문자가 예전/새 사이트 중 어느 쪽으로 갈지 달라질 수 있습니다. 한가한 시간대(새벽·주말)에 하세요. 두 사이트의 내용이 같기 때문에 방문자는 거의 차이를 못 느낍니다.

**4-1. 전환 하루 전: TTL 줄이기 (권장)**
- 가비아 DNS 설정에서 `www` 레코드의 **TTL 을 가장 작은 값(예: 300~600)** 으로 낮춥니다. 문제가 생겼을 때 되돌리는 속도가 빨라집니다.

**4-2. Cloudflare에서 도메인 추가**
1. Cloudflare → Workers & Pages → `ideafirst-website` 프로젝트 → **Custom domains** 탭 → **Set up a custom domain**
2. `www.ideafirst.co.kr` 입력 → Continue
3. Cloudflare가 **연결할 CNAME 값**을 안내합니다(보통 `ideafirst-website.pages.dev`). 이 값을 복사합니다.
   - 도메인의 네임서버가 가비아인 경우, Cloudflare가 "DNS를 직접 추가하세요"라고 안내하는 화면이 나옵니다. 그 안내를 따르세요.

**4-3. 가비아에서 `www` 레코드 변경**
1. My가비아 → 서비스 관리 → 도메인 → `ideafirst.co.kr` 관리 → **DNS 정보 → DNS 설정(레코드 수정)**
2. `www` CNAME 레코드의 **값**을 4-2에서 복사한 값(예: `ideafirst-website.pages.dev`)으로 **수정**하고 저장합니다.
   - 새 레코드를 추가하지 말고 **기존 `www` 레코드를 수정**하세요(같은 이름의 CNAME 이 두 개 있으면 충돌).
   - `MX` 등 메일 관련 레코드는 **절대 건드리지 마세요.**
3. 저장합니다.

**4-4. 확인**
1. Cloudflare Custom domains 에서 상태가 **Active** 로 바뀔 때까지 기다립니다(수 분~수 시간, 길면 24시간). HTTPS 인증서는 자동 발급됩니다.
2. `https://www.ideafirst.co.kr` 에 접속해 3단계 검수 체크리스트를 **한 번 더** 확인합니다.
3. 접속 환경별 확인: 폰(와이파이 끄고 LTE), 시크릿 창. (예전 DNS 정보가 남아 있어서 사람마다 먼저/나중에 바뀝니다.)

**4-5. 이상이 생기면 즉시 되돌리기**
- 가비아에서 `www` 값을 **0단계에서 메모해 둔 예전 값으로 되돌리고 저장**하면 됩니다. TTL 을 낮춰 두었으면 수 분 안에 복구됩니다. 자세한 내용은 [troubleshooting-rollback.md](troubleshooting-rollback.md).

**4-6. 전환 후 (검색 인증 유지)**
- 네이버 서치어드바이저: 인증 파일(`naver…html`)은 새 사이트에도 그대로 들어 있습니다. 서치어드바이저에서 사이트가 계속 "소유 확인됨"인지 확인하세요. 인증이 풀렸다고 나오면 다시 [소유확인]을 누릅니다.
- **구글 서치콘솔**: 이 소스에는 구글 인증 파일/메타태그가 **없습니다.** (코드 전체를 검색해 확인했습니다.) 구글 인증을 **DNS TXT 레코드**(가비아)로 했다면 DNS 전환 후에도 그대로 유지됩니다. 파일이나 태그 방식으로 인증했다면 인증 파일을 저에게 보내 주세요. 같은 방식으로 추가해 드립니다.
- 서치어드바이저·서치콘솔에서 `https://www.ideafirst.co.kr/sitemap.xml` 을 **다시 제출**합니다.

**4-7. 예전 호스팅(Genspark)은 당분간 그대로 둡니다**
- 문제가 없다고 충분히 확인(최소 1~2주)하기 전까지는 예전 사이트를 삭제하지 마세요. 되돌릴 때 필요합니다.
