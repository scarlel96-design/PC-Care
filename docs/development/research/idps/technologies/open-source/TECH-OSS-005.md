# TECH-OSS-005 — Manara
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
## 식별 및 관찰
- 공식 저장소: https://github.com/PritrakSecurity/manara
- 공식 홈페이지: 별도 검증되지 않은 경우 저장소 링크 사용.
- R01 pushed_at: 2026-08-19 (마지막 코드 커밋 또는 릴리스와 다름).
- R01 릴리스: latest release not checked; commit: 5e4fdf6936e3352b3be37249f0464f7fcfd5919a.
- 라이선스 관찰: MIT file / open-core. 상업 이용/재배포/전이 의존성/규칙 데이터 조건 최종 미확인.
- 증거 수준: S,D,M; 실제 실행 NOT RUN.
- DR 동일 명칭 직접 행 미확인 또는 R01 추가 후보.
## 기능·보호 한계·위험
community agent MONITOR_ONLY; kernel source not proof of deployment; clipboard detect only; backend. 공격자 권한별 실제 보호는 [위협 모델](../../security/THREAT-MODEL.md) 및 TEST-V03/V04/V06/V08에서 확인한다.
## 통합 및 절감 가설
classification architecture reference only. 기존 제품 우선. 신규 범위는 승인 시 필요한 adapter/계약/fixture 및 실제 적격성 시험만 산정한다. 개발량·Codex 절감·성능 수치는 미측정. 권한·driver·의존성·호환성은 아래 gate를 충족한다.
## 판정 — HOLD
R01 판정: 보류. 근거: community agent MONITOR_ONLY; kernel source not proof of deployment; clipboard detect only; backend; classification architecture reference only. 100점 총점 미확정. 이 판정은 채택 승인이 아니다.
재검토: young project created 2026-08-13; driver signing, TLS hardening, privacy, runtime tests. 공통 필수 gate는 [평가](../../evaluation/EVALUATION-MATRIX.md)와 [공급망](../../security/SUPPLY-CHAIN-REGISTER.md) 참조.
## 근거
R01 출처 O05: [원본 출처](../../20261203/SOURCES.md) / [원본 후보](../../20261203/CANDIDATES.md). [DR 원본](../../original-research/deep-research/REPORT.md). [출처 색인](../../references/SOURCE-REGISTER.md).
- O05 [Manara pinned README](https://github.com/PritrakSecurity/manara/blob/5e4fdf6936e3352b3be37249f0464f7fcfd5919a/README.md) 15b7f5c2020474212be71c07b06565f5e5f181b8; [license](https://github.com/PritrakSecurity/manara/blob/5e4fdf6936e3352b3be37249f0464f7fcfd5919a/LICENSE) f389b263e85c2f8a36d9f0d75886a619c98d0073; [minifilter](https://github.com/PritrakSecurity/manara/blob/5e4fdf6936e3352b3be37249f0464f7fcfd5919a/agent/kernel/minifilter/dlp_driver_core.c) f4ff6af1b3f251603e2cb1c568f20a880e780e85; [clipboard](https://github.com/PritrakSecurity/manara/blob/5e4fdf6936e3352b3be37249f0464f7fcfd5919a/agent/usermode/telemetry/ClipboardMonitor.cpp) 8a03445ff7ef121ec30d26eef12372663f4594bf; [CI](https://github.com/PritrakSecurity/manara/blob/5e4fdf6936e3352b3be37249f0464f7fcfd5919a/.github/workflows/agent-ci.yml) 21aa57fe34601ccc075d993a1478b1fa29bfd4c8. Community agent MONITOR_ONLY and clipboard detection-only. Driver source exists; signed production driver not verified; server TLS hardening roadmap per README.
관련 요구: REQ-S01~11, REQ-D01~08; 관련 위험 RISK-01~06; TEST-V11/V12/V13 공통.
