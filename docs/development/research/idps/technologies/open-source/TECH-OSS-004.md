# TECH-OSS-004 — Sandboxie Plus
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
## 식별 및 관찰
- 공식 저장소: https://github.com/sandboxie-plus/Sandboxie
- 공식 홈페이지: 별도 검증되지 않은 경우 저장소 링크 사용.
- R01 pushed_at: 2026-12-02 (마지막 코드 커밋 또는 릴리스와 다름).
- R01 릴리스: 1.19.1 2026-11-21; commit: 미고정.
- 라이선스 관찰: GPL-3.0 metadata + custom Plus/Business certificate. 상업 이용/재배포/전이 의존성/규칙 데이터 조건 최종 미확인.
- 증거 수준: D,M; 실제 실행 NOT RUN.
- DR 관찰: 2026년에도 활발한 릴리스. 커널·서비스 기반. 커뮤니티 fork임을 프로젝트가 명시 / 강한 프로세스 격리. 브라우저·Electron 호환성 변경이 릴리스마다 발생 / **기본 내장 제외.** 고보안 선택 프로필·설계 참고 (원본의 주장, 새 검증 아님).
## 기능·보호 한계·위험
sandboxed processes only; Privacy Mode blocks host reads, not unboxed apps; existing driver. 공격자 권한별 실제 보호는 [위협 모델](../../security/THREAT-MODEL.md) 및 TEST-V03/V04/V06/V08에서 확인한다.
## 통합 및 절감 가설
optional containment of untrusted code; not default. 기존 제품 우선. 신규 범위는 승인 시 필요한 adapter/계약/fixture 및 실제 적격성 시험만 산정한다. 개발량·Codex 절감·성능 수치는 미측정. 권한·driver·의존성·호환성은 아래 gate를 충족한다.
## 판정 — HOLD
R01 판정: 보류. 근거: sandboxed processes only; Privacy Mode blocks host reads, not unboxed apps; existing driver; optional containment of untrusted code; not default. 100점 총점 미확정. 이 판정은 채택 승인이 아니다.
재검토: certificate terms, CVE fix, driver signature/HVCI/game, actual audit. 공통 필수 gate는 [평가](../../evaluation/EVALUATION-MATRIX.md)와 [공급망](../../security/SUPPLY-CHAIN-REGISTER.md) 참조.
## 근거
R01 출처 O04: [원본 출처](../../20261203/SOURCES.md) / [원본 후보](../../20261203/CANDIDATES.md). [DR 원본](../../original-research/deep-research/REPORT.md). [출처 색인](../../references/SOURCE-REGISTER.md).
- O04 [Sandboxie Privacy Mode](https://sandboxie-plus.github.io/sandboxie-docs/PlusContent/privacy-mode/), [certificate](https://sandboxie-plus.com/supporter-certificate/), [feature comparison](https://sandboxie-plus.github.io/sandboxie-docs/Content/FeatureComparison/), [custom Plus license](https://github.com/sandboxie-plus/Sandboxie/blob/master/LICENSE.Plus), [security](https://github.com/sandboxie-plus/Sandboxie/blob/master/SECURITY.md) (CVE-2026-34458 listed; affected/fixed versions and independent NVD record unverified), [releases](https://github.com/sandboxie-plus/Sandboxie/releases) API v1.19.1 2026-11-21. GPL metadata does not cover all Plus terms.
관련 요구: REQ-S01~11, REQ-D01~08; 관련 위험 RISK-01~06; TEST-V11/V12/V13 공통.
