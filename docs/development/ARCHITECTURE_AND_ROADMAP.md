# 제품 설계 기준 및 발전 로드맵

## 목표 및 기존 구조

PC-Care의 목표는 포맷 없이 문제를 진단하고 안전하게 성능과 안정성을 회복하는 Windows 로컬 관리·복구 플랫폼이다. 주요 범위는 시스템 진단·최적화, 드라이버·오디오 복구, 저장 공간 검사, AstraVault, 보안 삭제, Aegis 및 업데이트 복구다.

기존 WinUI 3 / .NET 10 / Windows App SDK 2.2, Rust Core·Repair Helper, SQLite, JSON Lines 엔진 계약과 ProductCatalog 기반 모듈을 유지한다. 현 제품 문서: [51 아키텍처](https://github.com/scarlel96-design/PC-Care/blob/dbc374a69829fe6d3fd5fc78394d9a9763a4b407/docs/architecture/51-modernization.md). 개발 기준: [구현 로드맵](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/rework/03_IMPLEMENTATION_ROADMAP.md), [성능·복구 아키텍처](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/rework/PERFORMANCE_RECOVERY_ARCHITECTURE.md). 최신 의존성 및 실제 플랫폼 버전은 빌드 시 재확인한다.

## 목표 구조 (제안)

- Shell: Home, Care, Security, History & recovery, Settings. 기존 디자인 토큰과 일관된 탐색 흐름을 유지한다.
- 도메인 모듈: Performance Intelligence, Recovery, Storage Intelligence, AstraVault, Secure Delete, Aegis/Update.
- 공통 안전 정책: 구조화된 증거, 권한, 대상, 승인, 취소, 시간 제한. 기본 차단. 단일 모듈의 판단이 다른 모듈의 실행 권한을 자동 부여하지 않는다.
- 공통 트랜잭션: 준비, 사전 상태 보존, 실행, 검증, 커밋, 복구/수동 검토. 기능별 위험 경계와 저장 형식은 유지한다. 거대한 통합 엔진을 일괄 도입하지 않는다.
- 시스템 어댑터: Windows API와 기존 .NET/Rust 프로세스 경계. 임의 외부 DLL 및 불필요한 커널 드라이버를 도입하지 않는다.
- 독립 검증: 제품 실행과 분리된 QA, CI, 공급망, Windows 실제 환경 검증.

## 설계 후보 원장

다음 항목은 11-30 재조사의 제안이다. 현재 구현 전체와의 실제 차이를 확인한 뒤 작업을 승인한다. 기존 기능을 다시 만들지 않는다.

| ID | 우선 | 후보 및 목표 | 검증 기준 |
|---|---|---|---|
| A01 | P0 | 공통 복구 트랜잭션 계약 | 기존 상태/대상/동의/저널/실행 후 확인/원복. 중단·부분 실패에서 원본 보존. 복구 불가 조치 분리. |
| A02 | P1 | 근본 원인 진단 및 Flight Recorder | ETW/PDH/참조 측정, 시간 정렬, 손실·미관측 구분. 제한된 순환 버퍼. WPA 독립 비교와 판정 불가 포함. |
| A03 | P0 | 구조화된 진단 증거·실행 권한 | MeasurementStatus, EvidenceCoverage, EvidenceExpiry, AuthorizedScope, TargetIdentity, RollbackCapability, ExecutionAuthorization. 자연어 문구를 안전 판정 근거로 사용하지 않음. |
| A04 | P0 | 업데이트 공급망 | 기존 패키지 인증 유지. TUF 설계 원리, 버전 역행/만료/키 회전, lockfiles, SBOM, provenance·attestation 검토. 발행자 인증 실패 시 차단. |
| A05 | P1 | 금고 독립 복구 도구 | 기존 VaultRecovery 확장 후보. 복제본 읽기/무결성/인증 추출, 복구 자격 증명 분리, 백업 세대 검증. AV3 생산 미활성. |
| A06 | P1 | 증분 저장 공간 검사 | NTFS USN Change Journal 지원 시 변경 인덱스. 저널 유실·재생성·권한 제한 시 전체 검사. 실행 시 현재 파일 ID 및 경계 재검증. |
| A07 | P1 | 제품 자원 예산·이력 성능 | 4,096 거래 실험 기준, 버퍼 재사용, 핸들 안전성, UI 가상화, 취소. 동일 입력 반복 시험. 실제 속도 미입증 상태 보존. |
| A08 | P1 | 드라이버·오디오 원인 분석 | PnP·DPC/ISR·오디오 버퍼·GPU/CPU/I/O 상관. 조치 전후 측정. 무조건 드라이버 설치 금지. |
| A09 | P1 | 보안 삭제 증거 | 논리 삭제와 장치 보증 구분. 백업, 스냅샷, SSD 매체 불확실성 표시. NIST 인증 주장 금지. |
| A10 | P2 | 선택적 로컬 AI 설명 | 결정론적 진단 및 안전 정책과 분리. LLM 부재·오류·불신 데이터에도 기존 기능 정상. 모델 의견으로 변경 금지. |
| A11 | P1 | 모듈 수명주기·격리 | Capability, Lifecycle, ResourceBudget, Cancellation, HealthStatus, IsolationPolicy. 반복 시작·취소·종료 및 자원 해제 검증. |
| A12 | P1 | UI/UX 경험 연속성 | macOS·One UI·Windows 기존 디자인 언어 유지. 상태/오류/복구 흐름 통일, 실제 DPI·키보드·모션 감소·스크린리더 검증. |

## 구체적 소스 검토 후보

[CareFindingQualityGate.cs](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/src/SmartPerformanceDoctor.App/Services/SystemCare/CareFindingQualityGate.cs): 한국어 불완전 측정 문구 검색과 DNS 분기의 CanAutoApply 및 신뢰도 재설정이 확인된다. 전체 호출자와 실제 실행 경로를 추적한다. 우회가 실제 가능한지는 미확인이다. 정상·불완전·고위험·오래된 증거·대상 변경 fixture로 독립 검토한다.

[RecoveryPlanner.cs](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/src/SmartPerformanceDoctor.Diagnostics/RecoveryPlanner.cs): 계획 생성과 실행을 분리하는 기존 계약을 유지한다.
[WO-10 참조 정확도](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/rework/WO10_INDEPENDENT_ACCURACY.md), [WO-08 ETW 손실](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/rework/WO08_ETW_LOSS_ANALYSIS.md), [WO-17 저장 공간 검사](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/rework/WO17_STORAGE_INVENTORY.md), [WO-19 패키지 신뢰](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/rework/WO19_PACKAGE_TRUST.md), [AV3 상태](https://github.com/scarlel96-design/PC-Care/blob/dbc374a69829fe6d3fd5fc78394d9a9763a4b407/docs/security/ASTRA_VAULT_PHASE_STATUS.md)를 먼저 읽는다.

## 경쟁 분석과 기술 근거

[WO-29 비교 원문](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/benchmark/BENCHMARK_WO29_FINDINGS.md)과 [PR #4](https://github.com/scarlel96-design/PC-Care/pull/4)는 역사적 참고 자료다. Cryptomator, VeraCrypt, SDelete, BleachBit, PowerToys, WinUtil, Blancco/ShredOS를 비교하되 실제 기능, 버전, 라이선스, 소스와 바이너리 관찰을 분리한다. 추가 후보: CCleaner, PC Manager, Process Lasso, Sysinternals, WPR/WPA, WizTree, Veeam Agent. REA는 개발 분석 도구로 유지한다. 타사 코드 복제 없이 설계 원리를 독립 구현한다.

기술 원문: [WPR](https://learn.microsoft.com/en-us/windows-hardware/test/wpt/windows-performance-recorder), [USN change journals](https://learn.microsoft.com/en-us/windows/win32/fileio/change-journals), [TUF](https://theupdateframework.io/), [SLSA](https://slsa.dev/), [NIST SP 800-88 Rev.2](https://csrc.nist.gov/pubs/sp/800/88/r2/final), [GitHub artifact attestations](https://docs.github.com/en/actions/security-for-github-actions/using-artifact-attestations). 기술 버전과 실제 적용 가능성을 착수 시 검증한다.

## 순서

현재 차단 게이트와 WO-30 QA 통합을 먼저 처리한다. 구조화된 증거와 복구 계약·공급망을 우선 설계한다. 이후 진단 정확도, 금고 복구, 증분 검사, 자체 성능, 드라이버·오디오, 보안 삭제 검증, 모듈·UI를 진행한다. 선택적 AI는 후순위다. 신규 기능 수보다 근본 원인 정확도, 실행 안전성, 사후 개선 증명을 우선한다.
