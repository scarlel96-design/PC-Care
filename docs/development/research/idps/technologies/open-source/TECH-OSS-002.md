# TECH-OSS-002 — Kestrel EDR
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
## 식별 및 관찰
- 공식 저장소: https://github.com/lawbyte/kestrel-edr
- 공식 홈페이지: 별도 검증되지 않은 경우 저장소 링크 사용.
- R01 pushed_at: 2026-10-25 (마지막 코드 커밋 또는 릴리스와 다름).
- R01 릴리스: README 1.1.7 RC; latest API 404; commit: 2dedc96aea774f643f8c10c5be5aef8b0e08e805.
- 라이선스 관찰: Apache-2.0 metadata. 상업 이용/재배포/전이 의존성/규칙 데이터 조건 최종 미확인.
- 증거 수준: S,D,M,R; 실제 실행 NOT RUN.
- DR 관찰: 여기서는 `lawbyte/kestrel-edr`. Apache-2.0. 사용자 모드 Rust EDR, YARA-X·ETW·Sigma 활용 / PC-Care 목표와 매우 유사하지만 프로젝트 성숙도와 실제 대규모 운영 근거는 아직 제한적 / **실험 후보.** 엔진 전체 채택 전 독립 검증 필요 (원본의 주장, 새 검증 아님).
## 기능·보호 한계·위험
Rust SYSTEM ETW/WFP/persistent rules; server/remote control; release candidate; admin disable out of scope. 공격자 권한별 실제 보호는 [위협 모델](../../security/THREAT-MODEL.md) 및 TEST-V03/V04/V06/V08에서 확인한다.
## 통합 및 절감 가설
review narrow planner only, no full service or evidence copies. 기존 제품 우선. 신규 범위는 승인 시 필요한 adapter/계약/fixture 및 실제 적격성 시험만 산정한다. 개발량·Codex 절감·성능 수치는 미측정. 권한·driver·의존성·호환성은 아래 gate를 충족한다.
## 판정 — HOLD
R01 판정: 보류. 근거: Rust SYSTEM ETW/WFP/persistent rules; server/remote control; release candidate; admin disable out of scope; review narrow planner only, no full service or evidence copies. 100점 총점 미확정. 이 판정은 채택 승인이 아니다.
재검토: independent review reports not checked; strict privacy, stable release, rollback, rule licenses. 공통 필수 gate는 [평가](../../evaluation/EVALUATION-MATRIX.md)와 [공급망](../../security/SUPPLY-CHAIN-REGISTER.md) 참조.
## 근거
R01 출처 O02: [원본 출처](../../20261203/SOURCES.md) / [원본 후보](../../20261203/CANDIDATES.md). [DR 원본](../../original-research/deep-research/REPORT.md). [출처 색인](../../references/SOURCE-REGISTER.md).
- O02 [Kestrel pinned README](https://github.com/lawbyte/kestrel-edr/blob/2dedc96aea774f643f8c10c5be5aef8b0e08e805/README.md) 37147f838290f119bf9ce3f19c3714f01400f7c3, [SECURITY](https://github.com/lawbyte/kestrel-edr/blob/2dedc96aea774f643f8c10c5be5aef8b0e08e805/SECURITY.md) 349c84a527197c7e617fede3eae4d4cfe73c4e36; [WFP plan](https://github.com/lawbyte/kestrel-edr/blob/2dedc96aea774f643f8c10c5be5aef8b0e08e805/crates/kestrel-win/src/wfp_plan.rs) 56ff86dbf4ddf9974946016d1d394a4783b34521; [privacy](https://github.com/lawbyte/kestrel-edr/blob/2dedc96aea774f643f8c10c5be5aef8b0e08e805/crates/kestrel-agent/src/privacy.rs) e71aef266b9d9682def35a849b54ac26b50b092f. v1.1.7 RC per README, latest-release API 404, lab 26100 test claim and independent review references not reverified. Evidence bundle copies secrets and captures packets per README; excluded from proposed design.
관련 요구: REQ-S01~11, REQ-D01~08; 관련 위험 RISK-01~06; TEST-V11/V12/V13 공통.
