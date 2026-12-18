IDEAFIRST — CEO COLUMN / 윤제우의 글로벌 웰니스 인사이트 · Noah Yun
기존 저장소: 003-cell/ideafirst-website (main 기준 9396c94b6c88ff9b7bc25f1c19e8428911e352ff)
기존 공식 도메인: https://www.ideafirst.co.kr/

변경 파일
- scripts/build.mjs: 기존 빌드의 출력 생성 단계에 CEO 컬럼 기능 연결
- scripts/lib/ceo.mjs: 공개된 Noah Yun 및 기존 윤제우 명의 글 자동 목록, 두 페이지, 메뉴 및 SEO 메타데이터
- content/articles/clinic-market-competition-no-borders.md: 첫 기고문 (대표 검수용, 한국어 본문 + 영어 요약)

예정 페이지
/ceo-column/
/author/noah-yun/
/columns/clinic-market-competition-no-borders

배포 절차
1. 최신 main을 확인한 뒤 기존 build.mjs 변경과 충돌이 없는지 검토.
2. feature/ceo-column-noah-yun 브랜치를 만들어 scripts/ 두 파일을 올리고 PR 생성.
3. article/clinic-market-competition-no-borders 브랜치로 별도 아티클 PR 생성.
   대표자 명의 원고를 검수하고 date는 실제 공개일과 일치하도록 수정.
4. npm test, npm run check, npm run build 성공 및 Cloudflare 미리보기 확인 후 담당자가 병합.
5. 공식 도메인 배포 및 실제 URL 접근 여부를 최종 검증.

검증: 직접 읽은 현재 main 소스/글로 구성한 로컬 테스트 환경에서 기존 테스트 37/37 통과,
새 페이지/메뉴/필자 링크/Person 및 ProfilePage 구조화 데이터/sitemap/llms.txt/링크 검사 통과.
GitHub 연결의 브랜치 생성이 403으로 거부되어 원격 CI·실 배포는 미실행.
대표자 실제 프로필 사진 미제공으로 초상 이미지는 넣지 않음.
