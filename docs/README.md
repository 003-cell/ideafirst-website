# 운영자 매뉴얼 (비개발자용)

아이디어퍼스트 홈페이지를 **GitHub + Cloudflare Pages** 로 옮기고, ChatGPT가 만든 아티클을 **검수 후 자동 발행**하는 방법입니다.

## 전체 그림 (이것만 이해하면 됩니다)

```
ChatGPT가 글 작성
   ↓  (새 브랜치 article/글이름 + Pull Request)
GitHub  ── 자동 검증(Actions): 형식·FAQ·금지표현·중복·링크·이미지
   ↓
Cloudflare Pages ── "미리보기 주소" 자동 생성 (실제 홈페이지에는 아직 안 나감)
   ↓
담당자가 미리보기 확인 → GitHub에서 [Merge] 버튼 클릭   ← 이 클릭이 "발행 승인"
   ↓
Cloudflare Pages 자동 배포 → www.ideafirst.co.kr 에 반영
```

- **담당자가 Merge 를 누르기 전에는 실제 홈페이지가 절대 바뀌지 않습니다.**
- 검증이 실패하면 Merge 해서는 안 됩니다(빨간 ✗). 빌드가 실패해도 기존 홈페이지는 그대로입니다.

## 문서 순서

| 순서 | 문서 | 언제 보나요 |
|------|------|-------------|
| 1 | [migration-guide.md](migration-guide.md) | **처음 한 번.** GitHub 저장소 만들기 → 파일 올리기 → Cloudflare Pages 연결 → 가비아 DNS 전환 |
| 2 | [chatgpt-and-review.md](chatgpt-and-review.md) | ChatGPT 권한 설정, 매일 쓰는 지시문, 검수·승인 방법 |
| 3 | [troubleshooting-rollback.md](troubleshooting-rollback.md) | 문제가 생겼을 때, 이전 상태로 되돌리기 |
| 참고 | [file-inventory.md](file-inventory.md) | 파일 목록, 내보내기 방법, 보안 점검 결과 |
| 참고 | [../AGENTS.md](../AGENTS.md) | ChatGPT가 따를 작성 규칙 (사람도 읽어 두면 검수에 도움) |

## 반드시 지킬 약속
1. **새 호스팅(Cloudflare Pages)에서 정상 작동을 확인하기 전에는 가비아 DNS를 바꾸지 않습니다.** 지금 운영 중인 홈페이지가 그대로 유지됩니다.
2. 비밀번호·토큰·API 키는 **GitHub 저장소 파일에 절대 적지 않습니다.** (GitHub/Cloudflare 설정 화면의 "Secrets"에만)
3. 의료광고·재생의료 관련 글은 **법무/의료광고 심의 담당자 확인 후** Merge 합니다.
4. 같은 글을 **WordPress 와 이 홈페이지에 동시에 올리지 않습니다.** 같은 내용이 두 곳에 있으면 검색엔진이 중복 콘텐츠로 보고 순위가 떨어질 수 있습니다. (이 시스템은 WordPress 를 사용하지 않습니다.)
