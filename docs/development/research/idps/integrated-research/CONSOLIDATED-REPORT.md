# 통합 연구 종합 보고서 — 초기 보존판
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
판정 PARTIAL. 두 원본의 공통 방향은 OS 및 기존 PC-Care의 재사용, 메타데이터 중심 보호, 신규 kernel/AV/TLS MITM/상시 클라우드 최소화다. A+와 H 모두 최종 채택이 아니라 설계 후보. DR의 선택적 YARA-X/Sigma 우선과 R01의 기존 ETW 우선은 검증 순서가 다르다. 이를 별도 후보로 보존한다.

권장 검증 순서: 기존 ETW/Windows 상태 관찰 → Windows audit 및 브라우저/서비스 자체 보호 확인 → 합성 데이터 제한 차단 → 필요한 경우에만 외부 선택 탐지/격리. 신뢰·권한·동의·복구·공급망 gate 선행. 보안 효과를 실측 없이 보장하지 않는다. [비교](CROSS-VALIDATION.md), [요구](../REQUIREMENTS.md), [후보](../evaluation/TECHNOLOGY-CATALOG.md), [구조](../architecture/RECOMMENDED-ARCHITECTURE.md), [로드맵](../planning/DEVELOPMENT-ROADMAP.md), [원본](../MASTER-INDEX.md). 최초 두 원본 지시서와 별도 통합 연구의 최종 보고서는 미확보. 이번 문서는 전체 최신 재검증 완료 보고서가 아니다.
