# TECH-OSS-001 — Fibratus
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
## 식별 및 관찰
- 공식 저장소: https://github.com/rabbitstack/fibratus
- 공식 홈페이지: 별도 검증되지 않은 경우 저장소 링크 사용.
- R01 pushed_at: 2026-12-01 (마지막 코드 커밋 또는 릴리스와 다름).
- R01 릴리스: v3.1.1 2026-08-19; commit: 11884ec54aa22a801b69de5aa5f17f6011ddae47.
- 라이선스 관찰: Apache-2.0 file / API NOASSERTION. 상업 이용/재배포/전이 의존성/규칙 데이터 조건 최종 미확인.
- 증거 수준: S,D,M; 실제 실행 NOT RUN.
- DR 동일 명칭 직접 행 미확인 또는 R01 추가 후보.
## 기능·보호 한계·위험
ETW+rules/YARA; admin/SYSTEM; MSI; detector response not synchronous access control. 공격자 권한별 실제 보호는 [위협 모델](../../security/THREAT-MODEL.md) 및 TEST-V03/V04/V06/V08에서 확인한다.
## 통합 및 절감 가설
rules/interface reference; separate sensor only if existing TraceEvent gap measured. 기존 제품 우선. 신규 범위는 승인 시 필요한 adapter/계약/fixture 및 실제 적격성 시험만 산정한다. 개발량·Codex 절감·성능 수치는 미측정. 권한·driver·의존성·호환성은 아래 gate를 충족한다.
## 판정 — CONDITIONAL
R01 판정: 조건부 연구. 근거: ETW+rules/YARA; admin/SYSTEM; MSI; detector response not synchronous access control; rules/interface reference; separate sensor only if existing TraceEvent gap measured. 100점 총점 미확정. 이 판정은 채택 승인이 아니다.
재검토: upstream license/dependency/advisory/signature/latency audit; secret collection disabled. 공통 필수 gate는 [평가](../../evaluation/EVALUATION-MATRIX.md)와 [공급망](../../security/SUPPLY-CHAIN-REGISTER.md) 참조.
## 근거
R01 출처 O01: [원본 출처](../../20261203/SOURCES.md) / [원본 후보](../../20261203/CANDIDATES.md). [DR 원본](../../original-research/deep-research/REPORT.md). [출처 색인](../../references/SOURCE-REGISTER.md).
- O01 [Fibratus source](https://github.com/rabbitstack/fibratus/blob/11884ec54aa22a801b69de5aa5f17f6011ddae47/internal/etw/source.go) edc919fe5fd2cb87d6955f169fa3e53700cbb767, [license](https://github.com/rabbitstack/fibratus/blob/master/LICENSE.MD) Apache-2.0 file, API NOASSERTION, [releases](https://github.com/rabbitstack/fibratus/releases) v3.1.1, 2026-08-19, MSI hashes; dependency vulnerability hotfix described, independent audit not verified.
관련 요구: REQ-S01~11, REQ-D01~08; 관련 위험 RISK-01~06; TEST-V11/V12/V13 공통.
