# IDPS-W0 — 실행 전 작업 범위

- 작업 ID: IDPS-W0-ENV. 작업 담당: Codex (증거 수집과 기록). 제품 소유권 이전 없음.
- 연구 기준: docs/gpt-idps-w0-scope-20261207, 15d375e4b38cf3ec2a81837d9607bc74120c606a.
- 제품 참조: codex/pccare-wo30-product-qualification, c9b84397f0dee2a3dc5f68888a7fa93304913aed.
- QA: e61db33834770e42940f39ccb6c1714944925c0c. main: 220ce20cd43f4e2541f19345821dfc6bddfbc18b.
- 원격 점검: 열린 PR 28개. #28은 연구 기준, #27은 선행 W0 기록이다. 별도 실행 브랜치에는 제품 코드가 없다.
- 변경 허용: docs/development/research/idps/ 내 실행 증거와 연구 상태·색인; 제품 큐 소유권은 유지한다.
- 작업 브랜치: codex/pccare-idps-w0-environment-readiness. 제품 빌드는 별도 detached checkout에 국한한다.
- 기존 운영체제에서 읽기 전용 환경 상태를 조회한다. 제품 의존성을 복원하고 빌드한다. 앱이나 IDPS 후보를 실행하지 않는다.
- VM/복구 실행은 폐기 가능한 게스트, 복구 지점, 격리 증거 및 지정 운영자가 확보된 경우에만 진행한다.
- 확인 근거: AGENTS.md, W0-READINESS, W0-OWNER-ACCEPTANCE, W1-SCOPE-PROPOSAL, R05A/R05B.
- 원복 범위: 작업용 증거 복사본만 다룬다. 기존 설치본이나 Windows 설정을 변경하지 않는다.
