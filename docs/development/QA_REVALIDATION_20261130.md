# 2026-11-30 독립 QA 재검증

## 실제 수행

사용 가능한 이전 QA ZIP 패키지를 격리 디렉터리에 풀었다. 원격 개선 커밋 `e61db33834770e42940f39ccb6c1714944925c0c`의 비절단 Git tree와 패키지 내 60개 파일의 Git blob SHA-1을 대조했다. 60/60 일치. 원격에 있는 별도 과거 최종 검증 문서 2개는 이 패키지에 포함되지 않아 비교 대상에서 제외했다. 전체 제품 checkout은 아니다.

Node.js v22.16.0:

- `node --test tests/chatgpt-qa/*.test.mjs` — 344 tests, 344 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo. 종료 코드 0.
- `node tools/chatgpt-qa/integrated-runner.mjs --root . --profile offline` — PARTIAL, 종료 0.
- `node tools/chatgpt-qa/integrated-runner.mjs --root . --profile offline --strict` — PARTIAL, 종료 1.

통합 실행 13개: PASS 4, WARN 1, SKIPPED 8, BLOCKED 0, ERROR 0. WARN은 SDK 설치 버전 차이의 인과 미확정이다. SKIP은 제품 checkout, 원본 증거, 변경 경로, UI 및 승인 입력 등이 부족하다. 상세 분류는 기존 통합 실행기 계약을 따른다.

새 로컬 로그 SHA-256: 884e0b620a4a8bce4d01ceb78bc043db1fc9d5affe77c558d60e82c8d68671ff. 일반/엄격 JSON SHA-256: 6c3d6cf1c1884d4836912b00d18bbbe3efb6aa10ef6762a4bfc5845bd409959b. 원시 로그 본문은 이번 문서 커밋에 포함하지 않았다. 이 해시만으로 독립 재현을 보장하지 않는다. 명령으로 새 증거를 생성한다.

기존 [QA 개선 증거](https://github.com/scarlel96-design/PC-Care/blob/e61db33834770e42940f39ccb6c1714944925c0c/docs/qa/WO30_QA_HARDENING_VERIFICATION.json)와 일치하는 시험 결과다. 새 hosted CI나 Windows 제품 시험은 실행하지 않았다. Phase 1 NO-GO / 통합 HOLD.
