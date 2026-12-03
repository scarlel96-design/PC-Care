# TECH-WIN-023 — 파일 시스템 minifilter
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
DR 적합성: 후순위. DR 기술 관찰: 새 커널 드라이버가 필요한 구조. Microsoft는 legacy filter보다 minifilter를 권장하지만 이는 “드라이버 불필요”를 뜻하지 않음.
출처: W06 [R01 원장](../../20261203/SOURCES.md), [DR 보고서](../../original-research/deep-research/REPORT.md), [URL 원장](../../references/SOURCE-REGISTER.md).
판정: HOLD (제품 적용 HOLD). Windows 구성 요소 및 공식 API 연구. 버전·SKU·정책 소유권·권한·하드웨어·지원 수명·재배포 조건은 실제 환경별 미확정. 소스/커밋 공개 여부 미확인. OS 내장 기능 관찰/공식 adapter 우선, 신규 엔진/중복 의존성 금지. 기존 PC-Care 신원·승인·복구 계약 재사용 후보. 신규 작업: capability discovery, 필요한 경우 별도 승인된 audit 및 복구 시험. 개발량·Codex 절감·성능 실측 없음. 공급망·충돌·권한 경계·보호 범위는 [검증 계약](../../20261203/VALIDATION.md), [위협 모델](../../security/THREAT-MODEL.md), TEST-V07/V11/V12/V13 참조. 실제 실행 NOT RUN. 재검토: SKU/기능/API·정책 소유권·가역성·호환성·성능 확인 후 채택 심사.
