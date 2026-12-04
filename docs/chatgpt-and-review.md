# ChatGPT 발행 권한 설정 · 매일 쓰는 지시문 · 검수/승인

> ⚠️ ChatGPT와 GitHub 연결 화면은 ChatGPT가 수시로 바꾸기 때문에, 아래 메뉴 이름은 제가 직접 확인하지 못했습니다. 큰 흐름과 **권한의 원칙**을 기준으로 따라 하시고, 화면이 다르면 캡처를 보내 주세요.

## 1. 가장 안전한 권한 구조 (원칙)

| 주체 | 할 수 있는 일 | 할 수 없는 일 |
|------|---------------|---------------|
| **ChatGPT** | 새 브랜치 생성, 파일 추가, PR 열기 | `main` 직접 수정, 병합(Merge), 설정 변경, Secrets 열람 |
| **담당자(사람)** | 미리보기 확인, 병합(발행 승인) | — |

이 구조를 지키는 장치가 **`main` 브랜치 보호 규칙**입니다. 아래 2번을 반드시 설정하세요.

## 2. GitHub에서 `main` 보호하기 (필수)

전제: 저장소가 **Public** 이거나, Private + 유료 요금제(Pro/Team) 입니다. (무료 Private 에서는 이 기능이 동작하지 않습니다. [migration-guide.md](migration-guide.md) 2단계 참고)

1. GitHub 저장소 → **Settings** → 왼쪽 **Rules → Rulesets** → **New ruleset → New branch ruleset**
2. 설정
   - Ruleset name: `protect-main`
   - Enforcement status: **Active**
   - Target branches: **Add target → Include default branch** (= main)
   - 체크할 규칙
     - ✅ **Restrict deletions** (삭제 금지)
     - ✅ **Block force pushes** (강제 푸시 금지)
     - ✅ **Require a pull request before merging** → Required approvals: **0 또는 1** (아래 참고)
     - ✅ **Require status checks to pass** → **Add checks** 에서 `validate` 선택
       (목록에 `validate` 가 안 보이면, 먼저 PR을 한 번 열어서 검증이 한 번 실행된 뒤 다시 추가하세요.)
   - 우회(Bypass) 목록에는 **아무도 추가하지 않습니다.** (또는 담당자 본인만)
3. **Create** 클릭

참고: Required approvals 가 1이면 "ChatGPT가 쓰는 계정"과 **다른 사람 계정**이 승인해야 합니다. 같은 계정으로 ChatGPT와 사람이 모두 작업한다면 0으로 두고, 대신 **담당자가 Merge 버튼을 누르는 것 자체를 승인 절차**로 삼으세요. 이 경우 ChatGPT 연결에는 **병합 권한을 주지 않는 것**이 중요합니다.

## 3. ChatGPT에 주는 GitHub 권한

### 방법 A — ChatGPT의 GitHub 연결(커넥터)을 쓰는 경우
1. ChatGPT → 설정 → 앱/커넥터(Connectors) → **GitHub** 연결 (이미 완료하셨다고 했습니다)
2. GitHub 쪽 "Authorized GitHub Apps / OAuth Apps" 화면(GitHub → Settings → Applications)에서 ChatGPT 항목의 **접근 저장소를 `ideafirst-website` 하나로 제한**합니다. 다른 저장소가 포함되어 있으면 제거하세요.
3. 연결이 **글 읽기 + 브랜치/PR 생성**만 가능한지 확인합니다. 커넥터 종류에 따라 읽기 전용일 수도 있습니다. **읽기 전용이면 PR을 직접 만들 수 없습니다** — 그 경우 ChatGPT가 글 파일 내용을 대화로 주고, 담당자가 4번 "수동 발행"으로 올리세요.

### 방법 B — 토큰(Fine-grained PAT)을 쓰는 경우 (커스텀 GPT/자동화 도구용)
1. GitHub → Settings → **Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
2. 설정
   - Resource owner: 본인 계정
   - **Repository access: Only select repositories → `ideafirst-website`**
   - Permissions (Repository permissions):
     - **Contents: Read and write**
     - **Pull requests: Read and write**
     - **Metadata: Read-only** (자동 포함)
     - 그 외는 모두 **No access**
   - Expiration: **90일 이하** (만료 전에 재발급 일정을 달력에 등록)
3. 생성된 토큰은 **한 번만 보입니다.** 안전한 비밀번호 관리자에 보관하세요.
4. 🚫 **이 토큰을 채팅창, 이메일, 메신저, GitHub 저장소 파일에 붙여 넣지 마세요.** 도구의 "비밀 값/Secret/API 키 입력란"에만 넣습니다.
5. 토큰이 노출된 것 같으면 즉시 GitHub에서 **Delete(폐기)** 하고 새로 발급합니다.

> 2번의 `main` 보호 규칙이 켜져 있으면, 토큰에 Contents 쓰기 권한이 있어도 `main` 직접 푸시는 막히고 PR 경로만 열립니다. 그래서 규칙 설정이 필수입니다.

## 4. 수동 발행 (ChatGPT가 PR을 못 만들 때 — 언제든 쓸 수 있는 대안)
1. ChatGPT에게 "AGENTS.md 규칙대로 아티클 파일 1개(`<slug>.md`)를 작성해 줘"라고 요청하고, **파일 전체 내용**을 받습니다.
2. GitHub 저장소 → `content/articles/` 폴더 → **Add file → Create new file**
3. 파일 이름에 `slug.md` 입력 (예: `hospital-first-response-time.md`), 내용 붙여넣기
4. 아래 **Commit changes** 에서 **"Create a new branch for this commit and start a pull request"** 선택 → 브랜치 이름 `article/slug` → **Propose changes** → **Create pull request**
5. 이후는 5번(검수)과 동일합니다.

## 5. 매일 쓰는 ChatGPT 지시문 (복사해서 사용)

```
저장소 ideafirst-website 의 AGENTS.md 를 먼저 읽고 그 규칙을 그대로 따라 줘.
content/legacy.json 과 content/articles/ 를 확인해서 이미 다룬 주제와 겹치지 않는 새 주제로
오늘(한국 시간 기준 YYYY-MM-DD) 날짜의 아티클 1편을 작성해 줘.

- 병원 원장님이 독자이고, SEO·GEO(AI 검색 인용)에 맞는 구조로 쓴다.
- 의료광고법상 문제 소지가 있는 단정·최상급·전후사진·후기 유도 표현은 쓰지 않는다.
- 출처가 불분명한 통계·법조문은 쓰지 않고, 숫자 예시는 "가상 예시"로 표기한다.
- 브랜치 article/<slug> 를 만들어 content/articles/<slug>.md 한 개만 추가하고 PR을 열어 줘.
  (이미지를 쓰면 images/ 파일 외에는 다른 파일을 수정하지 마.)
- PR 본문에는 AGENTS.md 7장의 체크리스트를 채워 줘.
- 검증(Actions)이 실패하면 오류 메시지대로 고쳐서 같은 브랜치에 다시 커밋해 줘.
- 절대 main 에 직접 올리거나 PR을 병합하지 마.
```

주제를 직접 정하고 싶으면 "오늘 주제: ○○○" 를 한 줄 추가하세요.
**월요일에 한 주 치를 예약**하려면: "이번 주 월~금 5편을 각각 별도 PR로, `date` 를 각 요일 날짜로 작성해 줘"라고 요청하세요. 미래 날짜 글은 그 날짜가 되기 전에는 공개되지 않습니다. (날짜가 되었을 때 자동 공개되게 하려면 `daily-rebuild` 설정이 필요합니다 — 아래 7번.)

## 6. 검수 · 승인 (담당자가 매일 하는 일, 약 5분)

1. GitHub → **Pull requests** 탭 → 오늘의 PR 클릭
2. **검증 결과 확인** (PR 하단 Checks): 초록 ✓ 이어야 합니다. 빨강 ✗ 이면 병합하지 말고 ChatGPT에게 수정 요청(오류 문구 그대로 전달).
3. **미리보기 확인**: Cloudflare가 PR에 남긴 댓글(또는 Checks의 Cloudflare Pages 항목)의 **Preview URL** 을 엽니다. 글 주소는 미리보기 주소 뒤에 `/columns/글이름` 을 붙이면 됩니다.
   - 확인할 것: 제목·본문이 자연스러운가 / 표·FAQ가 깨지지 않았나 / 모바일 화면 / 컬럼 목록 맨 위에 올라왔나 / 메인 최신 글에 나오나
4. **내용 검수 체크리스트** (사람이 꼭 봐야 하는 것)
   - [ ] 사실과 다른 내용·출처 불명 통계·법 조문이 없다
   - [ ] 치료 효과를 단정하거나 다른 병원보다 낫다고 말하지 않는다
   - [ ] 환자 후기·전후사진·할인 유도가 없다
   - [ ] 숫자 예시에 "가상 예시"가 붙어 있다
   - [ ] **의료광고/재생의료/법령 관련 글은 법무·심의 담당자가 확인했다**
   - [ ] 우리 회사 입장과 맞는 표현이다(경쟁사 비방·과장 없음)
5. 문제가 없으면 PR 화면에서 **Merge pull request → Confirm merge** (이것이 **발행 승인**입니다)
6. 1~3분 뒤 `www.ideafirst.co.kr/columns/` 에서 새 글을 확인합니다. (Cloudflare 대시보드 → Deployments 에서 진행 상황 확인 가능)
7. 수정이 필요하면 PR에 댓글로 ChatGPT에게 요청하거나, GitHub 웹에서 파일을 직접 고칠 수 있습니다.
8. 발행하지 않기로 하면 **Close pull request** — 홈페이지에는 아무 영향이 없습니다.

### 발행 후 (선택)
- 서치어드바이저/서치콘솔의 **URL 검사 → 색인 요청**으로 새 글 색인을 앞당길 수 있습니다(사이트맵은 자동 갱신됨).

## 7. (선택) 예약 발행이 날짜에 맞춰 자동 공개되게 하기

`date` 가 미래인 글은 **그 날짜가 지난 뒤 다시 빌드될 때** 공개됩니다. 새 글 병합이 없는 날에도 빌드가 돌게 하려면:
1. Cloudflare Pages 프로젝트 → **Settings → Builds & deployments → Deploy hooks → Add deploy hook** (이름 `daily`, 브랜치 `main`) → 생성된 주소 복사
2. GitHub 저장소 → **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `CF_PAGES_DEPLOY_HOOK` / Secret: 복사한 주소
3. 이후 `.github/workflows/daily-rebuild.yml` 이 **매일 00:10(한국 시간)** 에 재빌드를 요청합니다. Actions 탭에서 `daily-rebuild` → **Run workflow** 로 시험해 볼 수 있습니다.
- Deploy hook 주소는 비밀번호와 같습니다. 채팅·문서에 붙여 넣지 마세요. 노출되면 Cloudflare에서 훅을 삭제하고 다시 만드세요.

## 8. 주의: 이 시스템이 하지 않는 것
- **의료광고 적법성을 자동으로 보증하지 않습니다.** 금지 표현 후보만 걸러 줍니다. 최종 책임은 사람의 검수에 있습니다.
- **글 품질·사실 여부를 자동 확인하지 못합니다.**
- **"매일 자동 발행"은 ChatGPT를 매일 실행시켜 주는 도구가 있어야 가능합니다.** 이 저장소는 올라온 글을 검증·배포하는 부분만 담당합니다. 매일 ChatGPT가 스스로 시작하도록 하는 방법(예약 작업 기능 등)은 ChatGPT 쪽 기능에 달려 있고, 제가 확인할 수 없습니다. 안 되면 담당자가 매일 5번 지시문을 한 번 보내는 방식으로 운영하세요.
- WordPress 는 사용하지 않습니다. 같은 글을 양쪽에 올리면 중복 콘텐츠가 됩니다.
