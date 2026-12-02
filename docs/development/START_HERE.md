# PC-Care 개발 재개 진입점

목표: 메모리 없이 저장소에서 개발 상태를 재구성한다. GPT의 독립 작업을 최대화한다. Codex 사용량은 실제 Windows 기능 구현과 검증에 집중한다.

## 새 세션에서 수행할 순서

1. 저장소의 [AGENTS.md](../../AGENTS.md)를 읽는다.
2. [CURRENT_STATE](CURRENT_STATE.md)와 [STATE.json](STATE.json)을 읽는다.
3. [WORK_QUEUE.json](WORK_QUEUE.json)에서 다음 미착수 작업을 찾는다.
4. 최신 main, 제품 브랜치, QA 브랜치 및 열려 있는 PR의 HEAD를 조회한다.
5. 기록된 SHA와 현재 SHA의 차이를 검토한다.
6. 변경 파일 소유권과 작업 전제 조건을 확인한다.
7. 선택한 작업에 필요한 계약과 증거만 추가로 읽는다.
8. 구현, 실제 시험, 원격 확인, 기록 갱신을 한 작업으로 완료한다.
9. 완료 후 다음 작업 ID와 차단 항목을 명시한다.

## 읽기 순서

| 문서 | 목적 |
|---|---|
| [DEVELOPMENT_RULES](DEVELOPMENT_RULES.md) | 작업 권한, 경계, 병합·출시 금지, 증거 규칙 |
| [ARCHITECTURE_AND_ROADMAP](ARCHITECTURE_AND_ROADMAP.md) | 제품의 목표 구조, 기존 구현, 신규 개선 후보 |
| [WO30_WORK_ORDER](WO30_WORK_ORDER.md) | 사용자 요구에서 복원한 활성 작업 범위와 합격 조건 |
| [DECISIONS](DECISIONS.md) | 결정, 금지 사항, 해결하지 않은 충돌 |
| [WORK_QUEUE.json](WORK_QUEUE.json) | 다음 작업과 의존성 |
| [WORK_RECORD_TEMPLATE](WORK_RECORD_TEMPLATE.md) | 착수, 검증, 종료 기록 양식 |
| [QA_REVALIDATION_20261130](QA_REVALIDATION_20261130.md) | 이번에 실행한 QA 시험과 원격 대조 |
| [채팅 기록](../../chat-history/README.md) | 필요한 경우만 과거 결정의 근거 확인 |

현재 문서 전용 브랜치: `docs/gpt-development-handoff-20261130`. 아직 main과 제품 브랜치에 병합되지 않았다. 새 세션은 이 브랜치를 직접 열거나 해당 문서의 검토된 버전을 참조한다. 문서 병합 승인과 제품 출시 승인은 별개다.

재개용 짧은 지시: "PC-Care의 개발 재개 브랜치 docs/gpt-development-handoff-20261130에서 AGENTS.md와 docs/development/START_HERE.md, WORK_QUEUE.json을 확인하고 최신 GitHub 상태를 대조한 뒤, GPT가 담당 가능한 다음 미완료 작업을 수행하라. 모든 검증 결과를 저장소에 기록하라. main 병합 및 생산 게이트 변경 금지."

첫 독립 작업 GPT-WO30-01은 완료했다. [통합 기준선 보고서](WO30_INTEGRATION_BASELINE_20261130.md)를 확인한다. 현재 대기열의 다음 작업은 GPT-WO30-02다. 최신 상태를 다시 확인한 뒤 착수한다.

GPT-WO30-02는 전체 체크아웃 환경 차단으로 PARTIAL이다. [검증 준비 보고서](WO30_CHECKOUT_QA_20261130.md)와 입력을 재사용한다. 다음 독립 작업은 GPT-WO30-03이다. 작업 대기열의 최신 상태를 우선한다.

GPT-WO30-03 독립 정적 감사 완료. [DNS·실행 권한 보고서](WO30_DNS_AUTHORIZATION_AUDIT_20261130.md)를 참조한다. 다음 작업 GPT-WO30-04. 대기열의 최신 상태를 우선한다.

GPT-WO30-04 독립 진단 fixture 준비 COMPLETE. [보고서](WO30_DIAGNOSTIC_GOLDEN_20261130.md)와 대기열 확인. 다음 작업 GPT-WO30-05. 실제 제품 정확도 및 C# 검증 미실시.

GPT-WO30-05 독립 복구 계약 설계 및 fixture COMPLETE. [보고서](WO30_RECOVERY_CONTRACT_20261130.md)와 대기열 확인. 다음 작업 GPT-WO30-06. 제품 변경 및 실환경 실행 미실시.

GPT-WO30-05 후속 경계 검토 포함 최종 81 PASS. 다음 GPT-WO30-06 유지.

GPT-WO30-06 공급망 정적 감사 PARTIAL. [보고서](WO30_SUPPLY_CHAIN_AUDIT_20261130.md)와 미검증 항목 참조. 다음 READY GPT-WO30-07. 실제 restore 및 배포본 검증 미실시.

GPT-WO30-07 독립 CsWinRT 위치 대조 COMPLETE. [보고서](WO30_CSWINRT_SDK_AUDIT_20261130.md), 실제 Windows A/B 미실시. 다음 GPT-WO30-08.

GPT-WO30-08 핵심 UI 정적 감사와 GUI 시험 계획 COMPLETE. [보고서](WO30_UI_ACCESSIBILITY_AUDIT_20261130.md), 실제 GUI 미실시. 다음 GPT-WO30-09.

GPT-WO30-09 독립 경쟁·설계 격차 감사 COMPLETE. [보고서](WO30_COMPETITIVE_GAP_AUDIT_20261130.md). 경쟁 실행 및 제품 성능 실측 미실시. 다음 GPT-WO30-10.

GPT-WO30-10 인계 문서 게시, 최종 종결 PARTIAL. [인계 지시서](CODEX_WO30_HANDOFF_20261130.md), [종합 검수](WO30_CONSOLIDATED_HANDOFF_20261130.md). 다음 READY GPT-WO30-06-R01. 02/06 해제 전 완료 처리 금지.

GPT-WO30-06-R01 잔여 정적 검토 COMPLETE. [보고서](WO30_SUPPLY_CHAIN_R01_20261130.md). 부모 06 PARTIAL. 다음 READY GPT-WO30-06-R02.

GPT-WO30-06-R02 배포 경로 정적 감사 COMPLETE. [보고서](WO30_SUPPLY_CHAIN_R02_20261130.md). 실제 배포 미검증. 다음 GPT-WO30-06-R03.

GPT-WO30-06-R03 합성 배포 증거 오라클 COMPLETE. [보고서](WO30_SUPPLY_CHAIN_R03_20261130.md). 실제 파일 검사 아님. 다음 GPT-WO30-06-R04.

GPT-WO30-06-R04 QA 재사용 및 배포 증거 계약 COMPLETE. [보고서](WO30_SUPPLY_CHAIN_R04_20261130.md). 다음 GPT-WO30-06-R05.

GPT-WO30-06-R05 실제 합성 바이트 검사기 COMPLETE. [보고서](WO30_SUPPLY_CHAIN_R05_20261130.md). 다음 GPT-WO30-06-R06.


GPT-WO30-06-R06 scoped adversarial review COMPLETE. Original 49/49; 6 of 14 new cases reproduced false review eligibility; candidate 49/49 + 14/14 PASS, deterministic new replay. Trusted ingestion and actual artifact qualification NOT TESTED; 02/06/10 PARTIAL. Next READY GPT-WO30-08-R01 (remaining 27 View XAML static audit; docs only). NO-GO/HOLD.


GPT-WO30-08-R01 COMPLETE: remaining 27/27 XAML blobs matched, cumulative 39/39; 18 related source blobs matched, 8 new static findings (3 P0 candidates), GUI33–40 added; all 40 GUI scenarios NOT TESTED. Next READY GPT-WO30-08-R02 bounded Aegis observation/mutation contract. NO-GO/HOLD.


GPT-WO30-08-R02 COMPLETE: 13 selected source blob pins, 6 UX14 static refinements, synthetic observation contract 34/34 PASS; deterministic replay. Native adapter, product fix and GUI36 NOT TESTED. Next READY GPT-WO30-08-R03 (UX15/16 consent and operation identity). NO-GO/HOLD.


GPT-WO30-08-R03 COMPLETE: 17 selected source pins, seven UX15/16 static refinements, 46/46 synthetic sequence PASS, deterministic replay. Product native authorization and GUI37–38 NOT TESTED. Next READY GPT-WO30-08-R04 (UX17 bundle privacy/staging). NO-GO/HOLD.


GPT-WO30-08-R04 COMPLETE: nine selected product source pins, seven UX17 static refinements, 27/27 actual Linux synthetic file cases PASS; initial B23 classification failure corrected; deterministic replay. Native Windows, actual bundle ZIP and GUI39 NOT TESTED. Next READY GPT-WO30-08-R05 bounded remaining UI acceptance/closeout. NO-GO/HOLD.


GPT-WO30-08-R05 COMPLETE: 17 selected source pins; 45/45 synthetic fixture PASS (four expected-invalid legacy cases); cumulative final R02–R05 152. GPT UI preparation R01–R05 closed; GUI01–40 NOT TESTED. Next READY GPT-WO30-10-R01 bounded evidence reconciliation. NO-GO/HOLD.


GPT-WO30-10-R01 COMPLETE (reconciliation only): 20/20 stored-record checks, 105 handoff delta paths at base, zero pairwise path overlap, 40 GUI NOT TESTED, final collector 63 and UI 152 recorded outcomes (not rerun). Parent 02/06/10 PARTIAL. Next READY GPT-WO30-07-R01 (28 missed historical CsWinRT coordinates; independent candidate only). NO-GO/HOLD.


GPT-WO30-07-R01 COMPLETE (bounded advisory candidate): exact baseline 10 functions/3 regex; 23 source blobs, 64 coordinates; before 26 HIGH/10 REVIEW/28 MISSED, union 26 HIGH/38 REVIEW/0 MISSED. One additional unmatched REVIEW, 32/32 lexical controls. Known-positive set only, no semantic compiler or integration proof. Next READY GPT-WO30-07-R02 bounded adversarial review. NO-GO/HOLD.


GPT-WO30-07-R02 COMPLETE (bounded adversarial audit): exact candidate and control pins, Node 32/32 prior controls; new 28 cases: 6 match, 8 excess REVIEW, 9 missing advisory, 5 unresolved. Historical 64 stored coordinates reconciled, not rerun. No candidate changes or promotion; semantic binding and Windows A/B NOT RUN. No GPT READY item; next COD-WO30-B PENDING product owner, no authority transfer. 02/06/10 PARTIAL; NO-GO/HOLD.
