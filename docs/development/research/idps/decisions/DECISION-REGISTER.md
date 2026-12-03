# 결정·위험·사용자 결정 원장
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
사용자가 명시한 범위: 검증된 기존/OSS 재사용, 복잡도·신규 코드·Codex 절감, 자동 보호와 일상 호환, 연구 독립성, 원본 영구 보존, 제품 코드/CI/출시 게이트 변경 금지, main 미병합. [지시서](../instructions/03-INTEGRATED-RESEARCH.md), [보존 지시](../instructions/04-DOCUMENTATION.md). 별도 과거 원문 미확보. 아래 ADR는 GPT 제안이며 사용자 채택 승인 아님.

| ID / 일자 | 배경/대안·판정 | 근거 및 영향 | 재검토 |
|---|---|---|---|
| ADR-01 2026-12-03 | A+/H 공통 기반 우선; 신규 엔진 vs OS 활용 | EVID-01/02; REQ-D01~08; 의존성 최소화, 보호 범위 제한 | R02~R05 및 TEST-V03~13 |
| ADR-02 2026-12-03 | 비밀값 대신 metadata; 직접 DB 파싱/재암호화 제외 | REQ-G01/G02; privacy, 호환 | TEST-V01/V05/V14 |
| ADR-03 2026-12-03 | 관찰→승인→좁은 조치·복구; 전역 강제 제어 보류 | REQ-G02/G04, R01 V07~10 | 실제 권한·복구·충돌 검증 |
| ADR-04 2026-12-03 | 기존 연구 경로 유지; 새 색인·후보 문서; 빈 파일·원본 중복 금지 | DEVELOPMENT_RULES docs/development 소유권, EVID-03 | 사용자 승인 후 START_HERE 링크 제안 |
| ADR-05 2026-12-03 | 독립 출처 dedup, 점수 총합 금지 | CV-01~12; REQ-G05 | 독립 근거 및 모든 필수 gate |

| 위험 | 설명 | 상태 및 대응 |
|---|---|---|
| RISK-01 | 동일 SID plaintext, 허용 앱·첫 유출 | 구조적 한계; TEST-V03~06 |
| RISK-02 | 관리자/SYSTEM/커널 침해 | 완전 저항 불가; TEST-V08 |
| RISK-03 | policy ownership/AV/anti-cheat 충돌 | HOLD; TEST-V07/V11 |
| RISK-04 | 제3자 라이선스·서명·CVE | HOLD; TEST-V09/V13 |
| RISK-05 | 데이터/세션 손상·비밀 로그 | HOLD; TEST-V05/V10/V14 |
| RISK-06 | CPU/RAM/I/O·GPU·network 영향 | 실측 없음; TEST-V12 |
| RISK-P01~03 | R01 Aegis trust/ACL/watchdog 정적 관찰 | 실제 취약점 확정 아님; call graph·실환경 검사 전 신뢰 확장 금지 |

이전 기록은 삭제하지 않는다. 결정 변경 시 새로운 ADR 리비전, 이전 ID, 변경 이유, 근거, 승인 상태, 영향 및 재검토 조건을 추가한다.
