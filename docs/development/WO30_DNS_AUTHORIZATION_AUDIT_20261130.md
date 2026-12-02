# GPT-WO30-03 — 진단 품질 및 DNS 실행 권한 독립 감사

기준 제품 SHA: `f1d4e7a4872aca8d1114183840441d687a8b5c5e`. 기준 운영 문서 SHA: `074d57e18227fbc5c559c1e6bdcc4a57f20ce14b`. 담당 GPT. 허용 변경: docs/development/**. 제품 소스, 테스트, CI, 생산 승인 플래그 변경 금지. 이전 GPT-WO30-02는 환경 차단으로 PARTIAL이며 재실행하지 않았다. PRE-FLIGHT: main, 제품 및 QA HEAD, 운영 문서, 열린 PR #1~5, WO30 브랜치 검색 확인. 전제 GPT-WO30-01 COMPLETE. 별도 Codex WO30 제품 브랜치는 검색 결과에 없었다.

## 판정

독립 정적 감사 및 실패 재현 후보 설계 COMPLETE. 제품 결함 수정 및 C# 실행 검증 NOT TESTED. 통합 HOLD / Phase 1 NO-GO. 7개 실제 소스 blob 식별자 일치, 12개 정적 관찰 조건 일치. 34개 합성 reference-policy 시험을 JavaScript 실행 환경에서 실행했고 34/34 통과했다. 제품 C# 코드나 Windows 명령을 실행한 결과가 아니다. 독립 정책은 제안이며 실행 권한을 발급하지 않는다. Node 재실행 명령은 아래에 제공하지만 이번 실행은 JS isolate다.

## 실제 소스 경로 및 발견 사항

고정 SHA의 파일 경로는 evidence/wo30-03/audit-results.json에 있다. 아래 행은 해당 SHA 기준이다.

| ID | 우선 검토 | 실제 정적 근거 | 영향 및 제한 |
|---|---|---|---|
| DG01 | P0 | CareFindingQualityGate.cs L21–23, L38–68, L84–98 | DNS 실패 판정은 ID prefix와 risk만 검사한다. .error 항목도 Assess 이전에 dnsIssue를 true로 만들 수 있다. 뒤의 DNS 분기가 앞선 risk/불완전 측정 차단을 덮어쓴다. probe 실패 또는 낮은 신뢰도에서 후보가 생성되는 정적 경로 확인. highrisk/caution은 후속 필터로 차단됨. 실제 명령 미실행. |
| DG02 | P0 | SystemCareService.cs L1972–2023, L207–220, L1079–1087 | 단일 www.microsoft.com 해석 실패/120ms 초과는 캐시 문제의 인과 근거가 아니다. 실패 신뢰도 0.7도 gate의 DNS 분기가 후보 신뢰도를 0.9로 만든다. safe DNS 후보는 ApplySafeItemsAsync에서 명령 호출 가능. 실제 Windows 미검증. |
| DG03 | P0 | UnifiedCareService.cs L211–251, L280–298, L492–493; SystemOptimizationService.cs L11–45 | IncludeRepair=false 또는 RiskAccepted=false는 반환한다. 그러나 두 값 true, scope quick/system/full이면 진단별 복구 계획 전 DNS flush 및 여러 설정 변경 호출. 개별 증거/대상 동의/사전 상태 캡처 인자가 없다. 일반 복구 동의 자체가 없는 우회로 해석하지 않는다. 해당 범위의 실제 결과와 별도 보조 방어는 미검증. |
| DG04 | P0 | CareModels.cs L38–50, SystemCareService.cs L194–220, SystemOptimizationService.cs L139–156 | 공개 모델의 CanAutoApply 및 RiskCode를 실행 필터로 신뢰한다. 관찰 시각/만료/세션/발급자/대상 identity 바인딩이나 실행 직전 재검증이 해당 경로에 없다. 최적화 dispatcher는 CanAutoApply도 확인하지 않는다. 외부 악용 가능성은 입증되지 않았다. |
| DG05 | P1 | SystemCareViewModel.cs L139, L190–204, L208–215 | 검사 IsBusy=true인 상태에서 auto apply 호출. ApplySafeAsync는 IsBusy=true면 반환한다. 자동 적용이 자체 busy guard에 의해 막히는 정적 경로. 실제 UI 재현 대기. 이를 고칠 때 DG01–04의 실행 권한을 먼저 강화해야 한다. |
| DG06 | P1 | SystemOptimizationService.cs L159–197 | stdout/stderr 순차 동기 읽기 뒤 WaitForExit(20000) 호출. 대량 출력/멈춘 프로세스가 읽기 단계에서 대기할 수 있으므로 20초 상한 보장 아님. cancellation 전달 없음. 실제 교착은 미재현. |
| DG07 | P1 | CareHealthScorer.cs L18–61, CareFindingQualityGate.cs L38–42 | 빈 결과나 unavailable만 있는 결과는 점수 100으로 보일 수 있다. 미검증과 양호를 구분할 coverage가 필요하다. 측정 불가를 문제로 감점하지 않는 기존 규칙은 유지. NaN 등 비정상 신뢰도 입력 차단도 필요. |
| DG08 | P1 | SystemCareService.cs L225–249 | 처리 실패는 skipped로 집계되고 CareApplyResult.Success=true로 반환된다. 일괄 실행 종료와 모든 조치 성공을 분리해야 한다. 취소 시 완료된 변경의 보고·복구 계약은 별도 감사 필요. |

추가 직접 근거: 기존 CareFindingQualityGateTests.cs L20–32는 일반 review DNS finding에서 flush 후보 활성화를 기대한다. 이 시험은 실제 캐시 인과성 검증을 하지 않는다. 기존 테스트를 삭제하지 않는다. 정책 변경은 요구 변경을 명시하고 정상/부정 회귀를 추가한다.

## 정적 재현 후보 (제품 테스트가 아님)

- generic net.dns_resolve.error(review) + opt.dns_flush(safe,false): raw dnsIssue=true, error 결과는 unavailable이나 flush 후보 true. 적용 시점 risk safe이면 명령까지 호출될 수 있다.
- opt.dns_flush(review,true) + review DNS 관찰: 선행 risk 차단 이후 CanAutoApply=true; includeReviewItems=true 경로까지 확인. 고위험은 executor에서 다시 차단된다.
- 불완전 측정 문구가 포함된 safe flush 후보 + review DNS 관찰: 선행 차단 이후 후보 true로 변경.
- DNS 실패(0.7) + flush 후보: 0.9 후보 신뢰도와 safe 분류. 실제 장애 원인/캐시 효과는 확인하지 못함.
- 통합 점검 quick + 일반 복구 승인 + 진단 문제 없음: 최적화 호출이 plan.Count==0 확인보다 먼저 발생. "복구 불필요"가 "시스템 변경 없음"을 의미하지 않는다.
- 과거 scan 재사용, scope 변경, 만료/취소, duplicate·conflicting evidence, 빈 결과, 명령 실패/부분 실패: 제품 재현 시험 필요.

## 개선 계약 A03 (제안)

1. 관찰은 typed MeasurementStatus, EvidenceCoverage, ObservedAt, expiry, provider, session 및 target identity를 갖는다. 문자열과 RiskCode는 표시용이다.
2. 결함 관측과 원인 확정, 조치 후보와 실행 허가를 분리한다. 단일 DNS 해석 실패는 원인 확정이 아니다. 캐시 관련 원인을 입증할 수 없으면 review-only 또는 blocked.
3. 기존 false/blocked 상태를 후속 분기가 임의 해제하지 않는다. 정책 범위 밖 상태, 비유한 값, 불완전·충돌·만료 증거를 차단한다.
4. 승인 객체는 정확한 action/target/session, 증거 digest, 정책 revision, 사용자 승인 범위, 유효기간, 단일 사용 ID에 묶는다. 신뢰된 발급 및 원자적 소비·취소·경합 방어는 별도 실제 구현·검증이 필요하다.
5. UI/통합 점검/직접 dispatcher 모두 같은 실행 경계를 통과한다. 일반 RiskAccepted만으로 작업별 권한을 부여하지 않는다. 실행 직전 evidence 및 target을 재검증한다.
6. 실행은 사전 상태 보존, 취소, 명령 결과, 사후 동일 측정, 실패/부분 실패를 기록한다. DNS flush의 기존 캐시 내용 원복은 보장하지 않는다. 복구 가능성 표시를 분리한다.
7. 검사 커버리지, 정상/문제/판정 불가, 상태 변경 결과를 별도 모델로 표시한다. 빈/실패 관찰을 건강 확정으로 표시하지 않는다.
8. 명령 실행은 검증된 OS 실행 파일 경로, 비동기 제한 출력, deadline·취소·종료·정리 계약을 검증한다. 실제 환경 시험은 격리 VM에서 실시한다.

## 독립 reference policy

[evidence/wo30-03/reference-policy.mjs](evidence/wo30-03/reference-policy.mjs)는 순수한 **후보 검토** 오라클이다. 실행 허가를 항상 false로 반환한다. 입력 필드의 외부 인증을 하지 않으므로 보안 경계나 생산 gate로 사용하지 않는다. CACHE_SPECIFIC은 합성 입력의 분류이며 Windows에서 실제 캐시 원인을 입증한 것이 아니다. maxAgeMs의 600000 상한과 100% coverage는 후보용 보수적 설계값으로 제품 표준이 아니다. confidence는 유한성/범위만 검사한다. 인과성이나 실제 정확도 수치로 해석하지 않는다. 단일 양성 사례도 REVIEW_ONLY다. D30의 caller-supplied approval은 실행 허가를 부여하지 않는다.

- 실행 결과: [audit-results.json](evidence/wo30-03/audit-results.json).
- [32 JSON 사례](evidence/wo30-03/dns-cases.json)와 runner의 null/NaN 2개.
- 재현: `node docs/development/evidence/wo30-03/run-reference-policy.mjs` (Node runner 이번 실행 NOT RUN).
- 기존 344 QA 시험은 이번 작업에서 변경하지 않았으며 재실행하지 않았다.

## 다음 작업 및 인계

GPT-WO30-04: 10개 진단 범주별 골든 데이터 30개 이상과 독립 오라클. DG01–DG08의 부정 사례를 포함한다. 실제 제품 회귀는 별도 파일 소유권 및 Windows/.NET 환경 확보 뒤 실행한다. COD-WO30-B 제품 수정 전 실행 권한 계약을 확정한다. DG01–DG04의 안전성 수정 전에 DG05의 자동 적용 활성화를 금지한다. 본 감사는 발견한 문제를 수정하지 않으며 출시 승인도 아니다.
