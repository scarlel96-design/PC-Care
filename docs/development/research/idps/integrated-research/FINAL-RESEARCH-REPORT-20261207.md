# PC-Care IDPS — 최종 통합 연구 보고서
2026-12-07 KST | GPT-IDPS-R05C | 사전 설계 및 연구 준비 종결 | 종합 판정 PARTIAL
이 보고서는 2026-12-03 초기 보존판의 후속 문서다. 역사 원본은 유지한다. 현재 기술 후보 선정은 연구 권고이며 실제 채택 승인 아님. [원본 통합 지시서](../instructions/03-INTEGRATED-RESEARCH.md) §18의 20개 보고 항목을 순서대로 제공한다. 모든 사실은 기존 고정 보고서 기준이며 신규 upstream 조사/Windows 실행 없음.

## 1. 통합 연구 결과 요약
두 원본과 R02A–L/R03A–C/R04A–B/R05A–B를 통합한다. 후보 67개 제한 검토, 핵심 요구 31개 추적, 기능 10개, 책임 7개, 검증 계약 15개 및 198개 사례를 정리했다. 실제 적격성 실행 0. [상태](../RESEARCH-STATUS.md), [색인](../MASTER-INDEX.md).

## 2. 두 연구의 공통 발견 사항
OS 우선, 기존 PC-Care 재사용, 메타데이터만 수집, 로컬 처리, 독립 승인, 좁은 가역 조치. 신규 kernel/AV/TLS MITM/상시 cloud 기본 제외. [원본 DR](../original-research/deep-research/REPORT.md), [R01](../20261203/README.md).

## 3. 연구 간 주요 차이점
DR A+ 선택 YARA-X/Sigma 우선과 R01 H 기존 ETW 우선의 순서를 조정했다. YARA-X/osquery/Harden Windows Security/Sysmon 및 릴리스 시점 차이를 원본과 함께 유지했다. CV-01–12, 222 정확 URL 중 13 공유; 독립 출처 의미 검증 아님. [R04A](../evidence/R04A-REPORT-20261207.md).

## 4. 추가 발견 기술
기존 TraceEvent 3.2.8과 4.0.2 비교, YARA-X 1.25.0 직렬화 경계, Sigma 규칙 귀속, Sysmon 내장/standalone 비공존, provider/DBSC 조건 및 Fibratus 공지 범위 일치 6건을 추가 근거로 정리했다. 도달성·설치·현재 upstream 재확인 미완료. [R02J](../evidence/R02J-REPORT-20261206.md), [R02K](../evidence/R02K-REPORT-20261206.md), [R02L](../evidence/R02L-REPORT-20261206.md).

## 5. 잘못된 기술적 판단 및 수정 결과
CFA 쓰기 보호를 읽기 차단으로 해석하지 않는다. DPAPI는 동일 SID 일반 방어가 아니다. ABE와 DBSC/DPoP는 서로 다른 공급자 범위이며 로컬 활성 세션 오용을 막는다고 보장하지 않는다. ETW 관측은 동기 차단이 아니다. 해시와 발행자 인증을 분리한다. 기존 승인/원복 계약은 일반 정책 권한을 부여하지 않는다. R02L 초기 합성 결함 11개 수정 후 32/32 기록; R04B 초기 참조 인덱스 오류 수정 후 6/6 구조 검사. [R02L](../evidence/R02L-REPORT-20261206.md), [R03C](../evidence/R03C-REPORT-20261206.md).

## 6. 최종 기술 채택 후보
우선 검토 24, 조건부 6, 대안 11, VERIFY 1, HOLD 12, 기본 제외 13. 우선 후보는 Windows/공급자 상태 및 기존 pin 관찰이며 신규 설치 허가 아님. 기존 3.2.8 유지. 4.0.2, YARA-X/Sigma, Sysmon/osquery는 별도 필요성/적격성 검증. [R04B 전체 분류](../evidence/R04B-REPORT-20261207.md).

## 7. 제외 기술 및 제외 근거
기본 신규 kernel/AV/TLS MITM/cloud EDR/중복 vault 및 파일 시스템 드라이버 제외. Fibratus/Kestrel/Manara 참고만. Falco Linux 중심, AkesoDLP PoC, Sandboxie Plus 상용·드라이버 조건, OpenEDR CASL 및 기타 라이선스 미확정. 기존 OS 보안은 제거하지 않는다. 제외는 현재 기본 설계 기준이며 절대 부적합 판정 아님.

## 8. 최종 권장 아키텍처
단계형 A+/H: M1 자산/기능, M2 이벤트/상태, M3 결정론적 분석, M7 상태·규칙 출처. 승인 이후에만 M4 독립 승인→M5 소유 정책 adapter→M6 저널/검증/원복. M3는 실행기를 호출할 권한이 없다. 손실/권한 부족은 DEGRADED/BLOCKED; 불명 변경 RECOVERY_REQUIRED. [R04B](../evidence/R04B-REPORT-20261207.md), [기존 설계](../architecture/RECOMMENDED-ARCHITECTURE.md).

## 9. 기존 코드 및 외부 기술 재사용 범위
TraceEvent, ProcessIdentityRegistry, 설치/보호 경로 메타데이터, 기존 SignedPackage, WindowsFileBoundary, UpdateTransaction/RecoveryReconciliation 원리 및 AstraVault 지원 경로를 우선 재검증한다. Aegis 수명주기/ACL 위험 해소 전 신뢰 확대 금지. 외부 코드 신규 도입 0은 초기 관찰 목표; 외부 라이브러리 채택 승인 0. [R03A](../evidence/R03A-REPORT-20261206.md), [R03B](../evidence/R03B-REPORT-20261206.md), [R03C](../evidence/R03C-REPORT-20261206.md).

## 10. 필수 신규 개발 범위
신규 책임: 자산/지원 상태 정규화, 손실/신원/만료 계약, 로컬 상관·상태, 좁은 제안과 권한 분리, 소유 정책 세대/저널 및 복구, 최소 규칙 출처 관리. W1–W3는 승인 후만. 정확한 파일 allowlist/코드 규모 미확정; 구현한 기능 없음.

## 11. 기술적 복잡도 절감 방안
공유 이벤트 수집 우선; 외부 실시간 스캐너/daemon 중복 금지. YARA-X와 Sigma는 서로 다른 역할이고 필요할 때만. Hayabusa/Chainsaw 중 최대 하나. Firewall/WFP는 독립 보호 계층을 보존한다. 신규 자체 암호화, kernel, 서버, 범용 실행기 기본 제외.

## 12. Codex 사용량 절감 방안
GPT 계약·fixture·문서·정적 분석·독립 검수; Codex 또는 적격 작업자는 승인된 로컬 구현·빌드·Windows/하드웨어 시험만. 기존 회귀 재사용. 사용량·시간·LOC 절감 미측정. 필요한 시험 생략 금지. [인계](../planning/R05B-HANDOFF.md).

## 13. 예상 보안 수준 및 기술적 한계
다음 14개 상황의 보호 수준은 조건부 설계 가설이며 실제 효과 미검증이다. 저장 상태와 사용 중, 로컬과 원격, 탐지와 차단을 분리한다. [위협 모델](../security/THREAT-MODEL.md).

| 위협 | 가능 범위 (조건부) | 잔존 위험 / 검증 |
|---|---|---|
| 일반 정보 탈취 악성 코드 | OS AV/ASR/App Control 예방, 이벤트 탐지 | 정상 허용 코드 및 첫 전송; V02/04/06 |
| 동일 사용자 악성 프로세스 | 앱 보호, 선택적 별도 SID/격리 | 활성 평문 일반 읽기/메모리 방어 없음; V03/04 |
| RAT | OS 예방, 관찰, 제한적 피해 축소 | 정상 제어 도구 오용; V04/06 |
| 관리자 탈취 | 기존 ACL/VBS 및 상태 관측 | 관리자 전면 저항 불가; V08 |
| SYSTEM 탈취 | 제한적 OS 보호 | 신뢰 경계 장악 및 거짓 보고; V08 |
| 커널 침해 | HVCI/Secure Boot 예방 지원 | 장악 후 신뢰 불가, 독립 복구; V08/09 |
| 신뢰 앱 침해 | 공급자 정책 및 제한적 격리 | 허용 앱 내 평문/동작 오용; V04/11 |
| 악성 브라우저 확장 | 공급자 확장 정책 | 신뢰된 확장 오용·호환; V05/11 |
| 로그인 세션 탈취 | 지원 브라우저 ABE 등 저장 보호 | 기존 활성 세션 및 서버 지원 한계; V05 |
| 탈취 세션 외부 재사용 | 서버 지원 DBSC/DPoP | 미지원 서버, 기존 bearer 범위; V05 |
| 감염 PC 내 세션 오용 | 공급자 자체 제한 및 OS 예방 | 사용자 승인 세션 사용 차단 보장 없음; V05 |
| 중요 데이터 외부 전송 | 목적지/프로세스 제한 및 탐지 | TLS/QUIC 내용 미분류, 첫 유출 복구 불가; V06 |
| 보안 엔진 변조 | 신원·ACL·상태·복구 검증 | Aegis 위험 미해결, 상위 권한 저항 한계; V08/10 |
| 공급망 침해 | 발행자·hash·SBOM·CVE·rollback | 정상 서명 악성 코드 및 취약 의존성; V09/13 |

## 14. 성능 및 호환성 위험
V11 브라우저/AI/게임/anti-cheat/개발/WSL/Docker/VM/VPN/AV/업데이트/백업, V12 paired 동일 환경 CPU/RSS/disk/latency/boot/FPS/build/network/GPU. 5 paired 반복은 제안 최소치, 허용 성능 수치 UNSET. 실제 업무별 성능과 오탐·미탐 검증 없음.

## 15. 미해결 기술적 문제
ISSUE-01–10 유지. 특히 04 제품/외부 라이선스, 공급망·서명; 05 전체 call graph/Aegis; 06 최신 교차 근거 및 100점 수치 평가; 07 실제 Windows/성능/원복/서비스 배포. 01–03/08/09 원본·인용·byte proof, 10 공식 진입점/병합은 미해결. [원장](../decisions/UNRESOLVED-ISSUES.md).

## 16. 후속 실증 검증 항목
원본 V01–15 계약, 198 고유 파생 사례 모두 NOT RUN. O67/N54/E64/X13 계획 분류. 9개 안전 위반 허용 0, 미확인 0 처리 금지. Q0–Q6 격리·복구·공급망·baseline·승인·증거 선행. 32 R02L 및 46 R05B 합성 시험은 별도, 352 CI 기록은 역사 조회. [R05A](../evidence/R05A-REPORT-20261207.md), [R05B](../evidence/R05B-REPORT-20261207.md).

## 17. 단계별 개발 로드맵
Phase 0 후보 적격성/W0 승인 → Phase 1 관찰 W1–2 → Phase 2 제한 조치 W3–4 → Phase 3 호환·필요 확장 W4–5 → Phase 4 W6 독립 검수/출시 판정. 모든 단계 실제 승인 필요. 기존 WO30 별도 COD-WO30-B. [로드맵](../planning/DEVELOPMENT-ROADMAP.md), [인계](../planning/R05B-HANDOFF.md).

## 18. GitHub 제출 문서 및 증거
현재 기준 c276a9484d30e86ee32902d17f936912344a7864, 원본 연구 9cf4dfa20ecfb735b0747eba4eb203a216c388f9. [자체 감사](../evidence/R05C-SELF-AUDIT-20261207.md), [전체 색인](../MASTER-INDEX.md). 새 커밋 SHA와 PR은 게시 후 원격 검증에서 기록한다. 자기 SHA를 같은 커밋에 삽입하지 않는다. 초기 보존판 및 원본 삭제/덮어쓰기 없음.

## 19. 연구 단계 완료 판정
**통합 연구 PARTIAL / 사전 설계 문서 작업 종결 / 실제 개발 승인 HOLD / 기존 제품 Phase 1 NO-GO.** R05C 문서 범위 COMPLETE. R02/R03/R04/R05 부모 PARTIAL. 요구·후보·시험 ID 추적과 문서 산출물은 존재하나 실증/공급망/원본/평가 근거가 부족하다. 연구 PASS와 제품 GO를 분리한다. 이 판정은 구현 완료율이 아니다.

## 20. 다음 작업 권장 사항
광범위한 추가 조사나 새로운 R05 반복을 기본 경로로 생성하지 않는다. 다음은 W0 승인 준비: 사용자/제품 owner의 라이선스·지원 범위·작업 승인, Windows 적격 owner의 격리/복구, 정확한 기준선·allowlist·증거 및 측정 프로토콜. 별도 승인 후 W1 읽기 전용 구현; 외부 후보는 격차 발견 때만. 기존 COD-WO30-B 우선권 보존. 승인 부재 시 BLOCKED/HOLD; 독립 문서 검수는 가능하지만 제품 소스 변경 금지.
