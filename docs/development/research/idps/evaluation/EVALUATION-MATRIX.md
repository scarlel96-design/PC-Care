# 평가 및 의존성 게이트
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
원본 R01의 점수와 8개 대안은 [CANDIDATES](../20261203/CANDIDATES.md)에 보존한다. DR의 정성 등급은 [보고서](../original-research/deep-research/REPORT.md)에 보존한다. 둘은 평가 방식과 비교 범위가 다르므로 합산 또는 100점 환산 금지.

| 항목 | 배점 | 합격 근거 |
|---|---:|---|
| 보안 |25| 제한별 실제 예방/차단/탐지·복구 |
| 신뢰 및 검증 |15| 공식·소스·독립 시험 및 실행 증거 |
| 자동화 및 편의 |15| 자동 발견·정책·업데이트, 승인 경계 |
| 호환성 |10| 필수 workload 실제 통과 |
| 신규 개발 절감 |10| 정확한 재사용 경계와 신규 책임 |
| 유지보수 |10| 릴리스·업데이트·EOL·대체 계획 |
| 성능 |5| 동일 환경 A/B |
| Codex 절감 |5| 실제 작업 분담 및 시간/사용량 기록 |
| 라이선스/공급망 |5| 원본·전이·서명·SBOM·CVE |

현재 모든 통합 총점 미확정. 미검증 항목은 —, 0점으로 치환하지 않는다. 필수 veto: 라이선스, 알려진 심각 결함, 서명/드라이버, 필수 호환성, 데이터 보존·승인·rollback 실패. 모든 veto가 해결되기 전 제품 채택 HOLD. [후보 원장](TECHNOLOGY-CATALOG.md)에서 보류/제외/조건부/대안 상태를 독립 갱신한다. 서로 다른 연구에서 발견한 버전은 덮어쓰지 않고 [상충 원장](../integrated-research/CROSS-VALIDATION.md)에 기록한다.

중복 방지: AV/EDR 하나를 대체로 강제하지 않는다. 기존 TraceEvent/Windows Event Log 우선; Sysmon 추가 필요성 시험; YARA 또는 YARA-X 한 가지; Hayabusa 또는 Chainsaw 한 가지; Windows Firewall/WFP 먼저; 외부 sandbox 선택; AstraVault/BitLocker 중복 vault 금지. [공급망](../security/SUPPLY-CHAIN-REGISTER.md) 참조.
