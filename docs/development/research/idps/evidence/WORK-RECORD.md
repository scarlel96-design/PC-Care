# 작업 기록 — GPT-IDPS-DOC-01
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
담당 GPT. 사용자 명시 승인: 연구 문서만 보존. 기준 aa28d60b4967f5b5e0e37c851120edaccafd3a81 (docs/gpt-idps-research-20261203). 허용 경로 docs/development/research/idps/** 신규 파일만. 원본 20261203/** 불변. main 5e0875e06e617841d0f8854a2151d169cbbffb65, 제품 f1d4e7a4872aca8d1114183840441d687a8b5c5e, QA e61db33834770e42940f39ccb6c1714944925c0c, 문서 aba4a06e6cf328b159b1ebca867e2b732aacc0e9, PR #1~5 draft. AGENTS 및 필수 개발 문서 조회. WORK_QUEUE COD-WO30-B 유지.

목표: 원본 확보 범위 보존, 독립 TECH 문서, 요구/ADR/RISK/ISSUE/EVID/TEST/SRC 색인, 변경 범위·민감정보 검사. Python UTF-8 파일 읽기 및 hashlib.sha256/Git blob SHA-1 대조, GitHub create_blob 2건 일치. 정규식 점검: 실제 key 형식·private-key header·email (알려진 패턴만). 원문 외부 자료 재배포 금지. 코드/CI/OS/의존성/제품 게이트 변경 없음. Codex 사용 없음. 실제 Windows 시험 0. 제출 결과 및 원격 대조는 후속 불변 검증 기록에서 확인한다. 최종 PARTIAL: ISSUE-01~10. [증거](EVIDENCE-INDEX.md).

게시 후 실제 검증: [REMOTE-VERIFICATION](REMOTE-VERIFICATION.md).

## IDPS-W0-ENV — 2026-12-07 KST

[착수 기록](W0-ENVIRONMENT-PREFLIGHT-20261207.md) 및 [실행 보고서](W0-ENVIRONMENT-REPORT-20261207.md).
Codex는 자동 검증을 수행했다. 운영자 지정, 라이선스 선택, 파일 소유권 승인 및 W1 착수는 하지 않았다.

## IDPS-W0-GUEST — 2026-12-07 KST

[착수](W0-GUEST-PREFLIGHT-20261207.md) · [실행 보고서](W0-GUEST-REPORT-20261207.md) · [명령·결과](W0-GUEST-RESULT-20261207.json).
호스트 읽기 전용 조회 및 합성 시험 입력 준비를 완료했다. 게스트와 운영 승인이 미확정이므로 Q1·Q2는 BLOCKED다.

## IDPS-W0-VM-PREP P0 — 2026-12-07 KST

[착수](W0-VM-PREP-PREFLIGHT-20261207.md)와 [실행 보고서](W0-VM-PREP-REPORT-20261207.md).
읽기 전용 확인과 승인안 작성 완료. 운영자와 실제 변경 승인은 미확정이다.
