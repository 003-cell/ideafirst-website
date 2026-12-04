# 문제 해결 · 복구(롤백)

## A. 빌드/배포가 실패했을 때
**기존 홈페이지는 그대로 유지됩니다.** Cloudflare Pages는 새 빌드가 성공해야만 교체하기 때문에, 실패해도 이전 버전이 계속 서비스됩니다. 서두르지 않아도 됩니다.

| 증상 | 원인 | 해결 |
|------|------|------|
| PR에 빨간 ✗ (validate) | 글 형식·금지 표현·중복·링크·이미지 문제 | Actions 탭 → 실패한 항목 클릭 → **번호가 매겨진 오류 문구**대로 수정. 문구를 그대로 ChatGPT에게 전달하면 됩니다. |
| `중복 발행: slug …` | 같은 slug 의 글이 이미 있음 | 다른 slug 로 변경 |
| `깨진 링크 … 대상 파일이 없습니다` | 존재하지 않는 글로 링크 | 링크 제거 또는 올바른 주소로 수정 |
| `대표 이미지 없음` | `image:` 경로의 파일이 `images/` 에 없음 | 이미지 업로드 또는 image 줄 삭제 |
| `의료광고 주의 표현 발견` | 단정·최상급 표현 | 문장 수정 (오탐이면 담당자 판단하에 `allow_terms`) |
| Cloudflare 빌드 실패인데 validate 는 ✓ | 드묾 | Cloudflare → Deployments → 실패 항목 → **View build log** 의 빨간 줄을 캡처해서 문의 |
| 글이 공개되지 않음 | `status: draft` 이거나 `date` 가 미래 | front matter 확인 |
| 글이 목록에는 있는데 열면 404 | 빌드 중이거나 캐시 | 3분 뒤 새로고침, Deployments 가 Success 인지 확인 |

## B. 이미 발행한 글을 되돌리기 (잘못 발행했을 때)
**가장 빠른 방법 — Cloudflare 이전 배포로 롤백 (약 1분)**
1. Cloudflare → Workers & Pages → `ideafirst-website` → **Deployments**
2. 문제 없던 **이전 배포 항목** 오른쪽 `⋯` → **Rollback to this deployment** (또는 Promote)
3. 홈페이지가 즉시 그 시점으로 돌아갑니다.
4. 이어서 GitHub에서 원인 PR 을 되돌립니다(아래). **이걸 하지 않으면 다음 배포 때 문제가 다시 나타납니다.**

**GitHub에서 되돌리기 (Revert)**
1. GitHub → **Pull requests → Closed** → 문제 PR 클릭
2. 화면에 **Revert** 버튼 → 클릭 → "Create revert pull request" → 검증 통과 확인 후 **Merge**
3. 되돌리기 병합이 끝나면 홈페이지에 자동 반영됩니다.

**글만 잠시 숨기기**: 해당 글 파일(`content/articles/<slug>.md`)에서 `status: published` 를 `status: draft` 로 바꾸고 Merge. 글이 목록·사이트맵·피드에서 모두 빠집니다. (이미 검색에 노출된 경우 사라지기까지 시간이 걸립니다.)

## C. 도메인 전환 후 사이트가 안 열릴 때
1. **먼저 당황하지 않고** `https://ideafirst-website.pages.dev` (Cloudflare 주소)가 열리는지 확인합니다.
   - 열린다 → 사이트는 정상, 도메인 연결 문제. 아래 2번.
   - 안 열린다 → A번 참고.
2. Cloudflare → Custom domains 에서 `www.ideafirst.co.kr` 상태가 **Active** 인지 확인. "Pending/Verifying" 이면 DNS 반영을 기다립니다(최대 24시간).
3. 가비아 `www` 레코드가 Cloudflare가 안내한 값과 **정확히 같은지**, 같은 이름의 레코드가 **중복**되어 있지 않은지 확인합니다.
4. 급하면 **즉시 복구**: 가비아에서 `www` 값을 **전환 전에 메모해 둔 예전 값으로 되돌리고 저장**합니다. TTL을 낮춰 두었다면 수 분 안에 복구됩니다. (예전 호스팅을 삭제하지 않았다면 바로 이전 상태로 돌아갑니다.)
5. 인증서 경고(보안 경고)는 연결 직후 몇 분~몇 시간 동안 나타날 수 있습니다. 24시간이 지나도 계속되면 Custom domains 화면을 캡처해서 문의하세요.

## D. 검색엔진 관련
- 전환 후 순위가 잠시 흔들릴 수 있습니다. 주소(도메인)가 같고 내용도 같기 때문에 보통 곧 회복됩니다.
- 글 주소가 `….html` 에서 `…` (확장자 없음)로 정리되는 점이 유일한 차이입니다. 옛 `….html` 주소는 새 주소로 자동 이동(영구 이동)하므로 기존 링크와 검색 결과는 유지됩니다. 전환 후 서치콘솔/서치어드바이저에 사이트맵을 다시 제출하세요.
- 네이버 소유확인이 풀리면 서치어드바이저에서 [소유확인] 다시 클릭. (`naver…html` 파일은 새 사이트에도 포함)

## E. 토큰·키가 노출되었을 때 (최우선)
1. GitHub → Settings → Developer settings → 해당 **토큰 즉시 Delete**
2. Cloudflare Deploy hook 이 노출되었다면 해당 hook 삭제 후 재생성, GitHub Secret 갱신
3. 저장소 파일에 키가 올라갔다면 **파일에서 지우는 것만으로는 부족**합니다(기록에 남음). 키를 먼저 폐기한 뒤 문의하세요.
4. GitHub 저장소 → Security → Audit log / Cloudflare Audit log 에서 비정상 접근이 없었는지 확인합니다.

## F. 문의할 때 함께 보내면 좋은 것
- 어느 단계였는지 / 화면 캡처(비밀번호·토큰은 가리기) / Actions 또는 Cloudflare build log 의 빨간 오류 줄
