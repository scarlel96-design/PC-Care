# TECH-OSS-030 — PerfView/TraceEvent
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
## 식별 및 관찰
- 공식 저장소: https://github.com/microsoft/perfview
- 공식 홈페이지: 별도 검증되지 않은 경우 저장소 링크 사용.
- R01 pushed_at: 2026-12-02 (마지막 코드 커밋 또는 릴리스와 다름).
- R01 릴리스: existing 3.2.8 dependency pinned in product; commit: PC-Care product f1d4e7a4872aca8d1114183840441d687a8b5c5e; dependency 3.2.8.
- 라이선스 관찰: MIT metadata. 상업 이용/재배포/전이 의존성/규칙 데이터 조건 최종 미확인.
- 증거 수준: M,S (P04); 실제 실행 NOT RUN.
- DR 동일 명칭 직접 행 미확인 또는 R01 추가 후보.
## 기능·보호 한계·위험
ETW collection; telemetry not enforcement. 공격자 권한별 실제 보호는 [위협 모델](../../security/THREAT-MODEL.md) 및 TEST-V03/V04/V06/V08에서 확인한다.
## 통합 및 절감 가설
reuse existing dependency, no add. 기존 제품 우선. 신규 범위는 승인 시 필요한 adapter/계약/fixture 및 실제 적격성 시험만 산정한다. 개발량·Codex 절감·성능 수치는 미측정. 권한·driver·의존성·호환성은 아래 gate를 충족한다.
## 판정 — CONDITIONAL
R01 판정: 조건부 연구. 근거: ETW collection; telemetry not enforcement; reuse existing dependency, no add. 100점 총점 미확정. 이 판정은 채택 승인이 아니다.
재검토: current dependency CVE/restore and Windows runtime. 공통 필수 gate는 [평가](../../evaluation/EVALUATION-MATRIX.md)와 [공급망](../../security/SUPPLY-CHAIN-REGISTER.md) 참조.
## 근거
R01 출처 O17/P04: [원본 출처](../../20261203/SOURCES.md) / [원본 후보](../../20261203/CANDIDATES.md). [DR 원본](../../original-research/deep-research/REPORT.md). [출처 색인](../../references/SOURCE-REGISTER.md).
- P04 [EtwCollector](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/src/SmartPerformanceDoctor.Diagnostics/EtwCollector.cs) 89f4e31477fa7fb3d0395532a90c359600b458c6; [Package props](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/Directory.Packages.props) eccd5351141d2702a146f2811b4027fc115fb91b; [Core](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/src/SmartPerformanceDoctor.Core/Cargo.toml) dc97628a275a5485ee6df4aa54593b1598b1e045; [Helper](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/src/SmartPerformanceDoctor.RepairHelper/Cargo.toml) 4d28db87ceaaadfbb62df8ac5a857cc9b4cedec2.
- O17 GitHub API metadata only for [YARA-X](https://api.github.com/repos/VirusTotal/yara-x), [YARA](https://api.github.com/repos/VirusTotal/yara), [Sigma](https://api.github.com/repos/SigmaHQ/sigma), [System Informer](https://api.github.com/repos/winsiderss/systeminformer), [KeePassXC](https://api.github.com/repos/keepassxreboot/keepassxc), [VeraCrypt](https://api.github.com/repos/veracrypt/VeraCrypt), [Cryptomator](https://api.github.com/repos/cryptomator/cryptomator), [krabsetw](https://api.github.com/repos/microsoft/krabsetw), [PerfView](https://api.github.com/repos/microsoft/perfview). Detailed license/security/release/code review not complete.
관련 요구: REQ-S01~11, REQ-D01~08; 관련 위험 RISK-01~06; TEST-V11/V12/V13 공통.
