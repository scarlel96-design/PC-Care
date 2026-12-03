# 독립 개발 로드맵·범위 및 역할
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
기존 WO30 대기열과 독립적인 연구 제안이며 구현 승인 아님. 현재 다음 기존 작업 COD-WO30-B 유지. 신규 IDPS 연구 큐는 [RESEARCH-STATUS](../RESEARCH-STATUS.md).

| 단계 | 진입 | 종료 근거 | 담당 |
|---|---|---|---|
| Phase 0 연구/선정 | 원본·요구·출처 기준 고정 | R02 후보 gate, R03 실제 소스 경계, R04 통합 독립 판정, R05 시험 계약 | GPT/DOT 독립 문서·소스 분석 |
| Phase 1 Observation | 별도 구현 승인, 환경 복구 검증 | metadata-only read-only inventory, 센서 손실·권한·복구 시험 | 적격 Windows 담당, GPT oracle/검수 |
| Phase 2 Audit/Limited Block | 라이선스·서명·공급망·승인 범위 확보 | 합성 파일·테스트 계정의 좁은 효과·원복·무영향 | 적격 Windows/Codex 실제 구현·시험 |
| Phase 3 확장·호환 | 실제 필요 gap, 선택 엔진 별도 승인 | 게임/개발/AI/AV/VPN/업데이트·성능·오탐·변조 검증 | Windows 담당·GPT 독립 검수 |
| Phase 4 통합/출시 | 전체 증거·독립 감사·회귀 | 제품 승인권자의 별도 GO, 기존 release gate 보존 | GPT 검수·사용자 승인 |

중단: 프로필/세션 손상, 비밀 노출, 정상 업무 실패, 데이터 유실, 외부 정책 변경, rollback 실패, 공급망/라이선스 미해결. 코드를 먼저 만들지 않는다. GPT: 조사·원본·정적 감사·계약·fixture·oracle·증거 대조·문서. Codex: 승인된 로컬 구현·Windows 관리자/GUI/드라이버/하드웨어·실제 벤치마크. DOT: 배정된 독립 문서/검수; 소유권 확대 금지. Codex 절감 수치는 미측정. 전체 테스트 생략 금지.
