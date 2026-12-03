# 아키텍처·재사용·데이터 흐름 (제안)
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
ADR-01. DR A/A+/B/C 및 R01 A~H 비교 원본: [DR](../original-research/deep-research/REPORT.md), [R01](../20261203/README.md), [점수](../20261203/CANDIDATES.md). 기존 승인 전에는 H/A+ 공통 기반만 우선 검증한다.

```mermaid
flowchart TD
  A[App and OS metadata] --> B[Existing ETW and event log]
  A --> C[Capability and asset inventory]
  B --> D[Bounded correlation]
  C --> D
  D --> E[Evidence and proposal]
  E --> F[Existing authorization gate]
  F --> G[Scoped native policy adapter]
  G --> H[Verify and owned rollback]
  H --> I[Local security state]
  D --> I
```

| 구성/통합 지점 | 재사용 후보 | 신규 책임·경계 |
|---|---|---|
| 상태 수집 | TraceEvent 3.2.8, Event Log, CsWin32/Rust Windows API | SKU/소유권/손실 capability; 보안 관측과 진단 분리 |
| 인벤토리 | 기존 설치/신원/파일 검증 원리 | browser/AI/개발 앱 경로 메타데이터; secret 비수집 |
| 상관 | ProcessIdentityRegistry, 구조화 evidence | 시간/boot/PID birth/coverage/expiry 및 bounded buffer |
| 정책 | 기존 승인/대상 재검증/rollback 계약 | 외부 정책 읽기 전용, own rule ID/generation, 좁은 가역적 조치 |
| 서비스 | Aegis 복구 및 ACL 개념 | RISK-P01~03 호출·실패 감사 전 신규 신뢰 루트 금지 |
| 저장 보호 | 기존 AstraVault 지원 경로, BitLocker | AV3 gate 6 false; 자동 파일 이동·키·DB 변환 금지 |
| 삭제 | Secure Delete의 경로/identity 원리 | 삭제 자체나 배타 RW 열기 금지 |
| 선택 탐지 | YARA-X/Sigma/osquery 등 후보 | gap 측정, license/SBOM·privacy·성능 확인 후 격리 호출 |
| 네트워크 | Windows Firewall/WFP | 목적지/프로세스만; TLS payload 해석 금지 |
| 원격 세션 | 브라우저/서비스 ABE, DBSC, DPoP 등 | 상태/지원 표시; 원격 보호의 독립 권한 존중 |

정책 상태 OBSERVING/PROTECTING_SCOPED/DEGRADED/BLOCKED/RECOVERY_REQUIRED. 조치 수명: OBSERVE→PROPOSE→AUTHORIZE→EXECUTE→VERIFY→COMMIT 또는 ROLLBACK/MANUAL_REVIEW. 신뢰·동의·보안 수준 저하를 사용자 몰래 우회하지 않는다. [상세 검증 계약](../20261203/VALIDATION.md), [위협](../security/THREAT-MODEL.md).
