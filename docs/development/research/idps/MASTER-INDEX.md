# 전체 연구 문서 색인
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
## 원본 (불변)
- [DR 첨부 원본](original-research/deep-research/REPORT.md)
- [GPT R01 보고서](20261203/README.md), [후보/점수](20261203/CANDIDATES.md), [출처](20261203/SOURCES.md), [검증](20261203/VALIDATION.md), [상태](20261203/STATE.json).
- [원본 지시서 등록부](instructions/README.md), [통합 지시서](instructions/03-INTEGRATED-RESEARCH.md), [보존 지시서](instructions/04-DOCUMENTATION.md).

## 정리 문서
- [CHANGELOG.md](CHANGELOG.md)
- [REQUIREMENTS.md](REQUIREMENTS.md)
- [RESEARCH-STATUS.md](RESEARCH-STATUS.md)
- [architecture/RECOMMENDED-ARCHITECTURE.md](architecture/RECOMMENDED-ARCHITECTURE.md)
- [decisions/DECISION-REGISTER.md](decisions/DECISION-REGISTER.md)
- [decisions/UNRESOLVED-ISSUES.md](decisions/UNRESOLVED-ISSUES.md)
- [evaluation/EVALUATION-MATRIX.md](evaluation/EVALUATION-MATRIX.md)
- [evaluation/TECHNOLOGY-CATALOG.md](evaluation/TECHNOLOGY-CATALOG.md)
- [evidence/EVIDENCE-INDEX.md](evidence/EVIDENCE-INDEX.md)
- [evidence/WORK-RECORD.md](evidence/WORK-RECORD.md)
- [integrated-research/CONSOLIDATED-REPORT.md](integrated-research/CONSOLIDATED-REPORT.md)
- [integrated-research/CROSS-VALIDATION.md](integrated-research/CROSS-VALIDATION.md)
- [planning/DEVELOPMENT-ROADMAP.md](planning/DEVELOPMENT-ROADMAP.md)
- [planning/ENTRYPOINT-PROPOSAL.md](planning/ENTRYPOINT-PROPOSAL.md)
- [planning/VERIFICATION-PLAN.md](planning/VERIFICATION-PLAN.md)
- [references/SOURCE-REGISTER.md](references/SOURCE-REGISTER.md)
- [security/SUPPLY-CHAIN-REGISTER.md](security/SUPPLY-CHAIN-REGISTER.md)
- [security/THREAT-MODEL.md](security/THREAT-MODEL.md)
- [후보별 개별 평가 문서](evaluation/TECHNOLOGY-CATALOG.md): 67개. 개별 TECH 파일에서 판정·근거를 갱신한다.

원본 위치를 복사하지 않고 직접 연결했다. 미완료 자료는 [누락 원장](decisions/UNRESOLVED-ISSUES.md)에서 추적한다. 기존 START_HERE 변경은 [별도 제안](planning/ENTRYPOINT-PROPOSAL.md).

- [게시 후 원격 검증 및 최종 자체 감사](evidence/REMOTE-VERIFICATION.md).

- [R02A PRE-FLIGHT](evidence/R02A-PREFLIGHT-20261205.md) 및 [R02A 공급망 검토](evidence/R02A-REPORT-20261205.md): 2026-12-05, PARTIAL; 원본 TECH 문서의 추가 증거.

- [R02B PRE-FLIGHT](evidence/R02B-PREFLIGHT-20261205.md) 및 [R02B 공급망 검토](evidence/R02B-REPORT-20261205.md): 추가 5개 후보, 기존 TraceEvent pin 및 의존성 위험; PARTIAL.

- [R02C PRE-FLIGHT](evidence/R02C-PREFLIGHT-20261205.md) 및 [R02C 공급망 검토](evidence/R02C-REPORT-20261205.md): 격리·네트워크·자격 증명 5개 후보, PARTIAL.

- [R02D PRE-FLIGHT](evidence/R02D-PREFLIGHT-20261205.md) 및 [R02D 공급망 검토](evidence/R02D-REPORT-20261205.md): EDR·탐지 6개, PARTIAL.

- [R02E PRE-FLIGHT](evidence/R02E-PREFLIGHT-20261206.md) 및 [R02E 공급망 검토](evidence/R02E-REPORT-20261206.md): 나머지 11개 기본 제외 후보, 30/30 제한적 검토; 부모 R02 PARTIAL.

- [R02F PRE-FLIGHT](evidence/R02F-PREFLIGHT-20261206.md) 및 [R02F Windows 네이티브 보호 경계](evidence/R02F-REPORT-20261206.md): P0 11개, 합성 사례 20개 미실행, R02 PARTIAL.

- [R02G PRE-FLIGHT](evidence/R02G-PREFLIGHT-20261206.md) 및 [R02G Windows 네이티브 보호 경계](evidence/R02G-REPORT-20261206.md): 잔여 12개, 합성 사례 30개 미실행, R02 PARTIAL.

- [R02H PRE-FLIGHT](evidence/R02H-PREFLIGHT-20261206.md) 및 [R02H 브라우저·세션 보호 경계](evidence/R02H-REPORT-20261206.md): 7개, 합성 사례 26개 미실행, R02 PARTIAL.

- [R02I PRE-FLIGHT](evidence/R02I-PREFLIGHT-20261206.md) 및 [R02I 추가 보안 기술 검토](evidence/R02I-REPORT-20261206.md): 잔여 7개, 전체 67/67 제한적 검토, 합성 사례 22개 미실행; R02 PARTIAL.

- [R02J PRE-FLIGHT](evidence/R02J-PREFLIGHT-20261206.md) 및 [R02J TraceEvent 정적 감사](evidence/R02J-REPORT-20261206.md): 실제 선택 호출 경로, API 패턴 25/25, 18개 미실행 사례, 업데이트 HOLD.

- [R02K PRE-FLIGHT](evidence/R02K-PREFLIGHT-20261206.md) 및 [R02K Fibratus 정적 감사](evidence/R02K-REPORT-20261206.md): 선택 공지 8개, 6 범위 일치, 14개 미실행 사례, 채택 HOLD.

- [R02L PRE-FLIGHT](evidence/R02L-PREFLIGHT-20261206.md) 및 [R02L 규칙 출처·라이선스 감사](evidence/R02L-REPORT-20261206.md): YARA-X/Sigma/pySigma, 합성 판단 20 PASS, 적격성 16 NOT RUN, 채택 HOLD.

- R02L 보고서 L-F05: 합성 누락 경계 결함 재현 및 정정, 최종 32/32 PASS. L-F04 초기 결과 보존.

- [R03A PRE-FLIGHT](evidence/R03A-PREFLIGHT-20261206.md) 및 [R03A 제품 진입점·수명주기 감사](evidence/R03A-REPORT-20261206.md): 17개 blob 비교, 기존 Aegis 위험 3개 재확인, AV3 선언 12/12, 14개 적격성 사례 미실행. R03 PARTIAL.

- [R03B PRE-FLIGHT](evidence/R03B-PREFLIGHT-20261206.md) 및 [R03B 진단·데이터·실행 경계 감사](evidence/R03B-REPORT-20261206.md): 선택 소스 패턴 10/10, 18개 적격성 사례 미실행, R03 PARTIAL.

- [R03C PRE-FLIGHT](evidence/R03C-PREFLIGHT-20261206.md) 및 [R03C 업데이트·정책·원복 경계 감사](evidence/R03C-REPORT-20261206.md): 31개 요구 추적, 12개 정적 조건 일치, 20개 적격성 사례 미실행, R03 PARTIAL.

- [R04A PRE-FLIGHT](evidence/R04A-PREFLIGHT-20261207.md) 및 [R04A 교차 검증·veto](evidence/R04A-REPORT-20261207.md): CV 12개 대조, 6 blob 일치, 222 URL/13 중복, 100점 배점 구조 확인; R04 PARTIAL, 신규 총점 미부여.

- [R04B PRE-FLIGHT](evidence/R04B-PREFLIGHT-20261207.md) 및 [R04B 기능별 선택·공통 평가](evidence/R04B-REPORT-20261207.md): 10 기능, 31 요구, 67 후보, V01–15, 4×9 증거 행렬, 7 논리 책임; R04 PARTIAL, 점수 미확정.

- [R05A PRE-FLIGHT](evidence/R05A-PREFLIGHT-20261207.md), [검증 계약](evidence/R05A-REPORT-20261207.md), [198개 사례 매핑](evidence/R05A-CASE-MAP-20261207.md): V01–15 연결 및 실증 환경·증거 기준; R05 PARTIAL, NOT RUN.

- [R05B PRE-FLIGHT](evidence/R05B-PREFLIGHT-20261207.md), [보고서](evidence/R05B-REPORT-20261207.md), [적용 범위](planning/R05B-APPLICABILITY.md), [증거 oracle](planning/R05B-EVIDENCE-ORACLE.md), [개발 인계](planning/R05B-HANDOFF.md): 198 ID 분류, 합성 46/46, W0–W6 제안; R05 PARTIAL.

- [R05C PRE-FLIGHT](evidence/R05C-PREFLIGHT-20261207.md), [최종 통합 연구 보고서](integrated-research/FINAL-RESEARCH-REPORT-20261207.md), [최종 자체 감사](evidence/R05C-SELF-AUDIT-20261207.md): 19 산출물/17 감사/20 보고 항목, 11/11 구조 검사, 사전 설계 문서 종결·연구 PARTIAL. 다음 [W0 인계](planning/R05B-HANDOFF.md), 승인 대기.

- [W0 PRE-FLIGHT](evidence/W0-PREFLIGHT-20261207.md), [W0 기준선 및 게이트](evidence/W0-READINESS-20261207.md), [owner 승인 양식](planning/W0-OWNER-ACCEPTANCE.md): W0 PARTIAL / W1 BLOCKED; 실제 환경 및 승인 필요.

- [W0 범위 검수](evidence/W0-SCOPE-REVIEW-20261207.md), [W1 최초 범위 제안](planning/W1-SCOPE-PROPOSAL.md), [착수](evidence/W0-SCOPE-PREFLIGHT-20261207.md): ETW 권한/수명과 VM 증거 한계, 5개 신규 파일 제안; 승인 대기.

- [W0 환경 실행](evidence/W0-ENVIRONMENT-REPORT-20261207.md), [실행 결과](evidence/W0-ENVIRONMENT-RESULT-20261207.json), [NuGet 목록](evidence/W0-RESOLVED-NUGET-20261207.json), [독립 검수](evidence/W0-ENV-INDEPENDENT-REVIEW-20261207.md), [검수 착수](evidence/W0-ENV-REVIEW-PREFLIGHT-20261207.md): 호스트 빌드 증거 및 해시 표현 대조; W0 PARTIAL, 실제 게스트 대기.

- [W0 게스트 실행](evidence/W0-GUEST-REPORT-20261207.md), [실행 결과](evidence/W0-GUEST-RESULT-20261207.json), [합성 입력](evidence/w0-guest-fixture-v1.bin), [독립 검수](evidence/W0-GUEST-INDEPENDENT-REVIEW-20261207.md), [착수](evidence/W0-GUEST-REVIEW-PREFLIGHT-20261207.md): 입력 digest 확인, Q1/Q2 BLOCKED; 실제 운영자 결정 필요.

- [W0 전용 VM 구축 계획](planning/W0-VM-PROVISIONING.md), [Codex 작업지시](planning/W0-VM-CODEX-HANDOFF.md), [착수](evidence/W0-VM-PLAN-PREFLIGHT-20261207.md): B안 계획 승인, 실제 호스트 변경 미승인; Hyper-V 조건부 우선.

- [W1A C# 후보](prototypes/w1a/), [검증 보고서](evidence/W1A-PROTOTYPE-REPORT-20261207.md), [착수](evidence/W1A-PROTOTYPE-PREFLIGHT-20261207.md): VM 보류, 독립 후보 구현, C# 시험 미실행; 제품 진입 차단 유지.


## W2A 독립 후보
- [착수](evidence/W2A-PREFLIGHT-20261207.md), [보고서](evidence/W2A-REPORT-20261207.md), [결과](evidence/W2A-RESULT-20261207.json), [순수 구현 후보](prototypes/w2a/). C# NOT RUN; W1/W2 진입 BLOCKED.


## W2B 독립 후보
- [착수](evidence/W2B-PREFLIGHT-20261207.md), [보고서](evidence/W2B-REPORT-20261207.md), [결과](evidence/W2B-RESULT-20261207.json), [순수 구현 후보](prototypes/w2b/). C# NOT RUN; W1/W2 진입 BLOCKED.


## IDPS 순수 후보 독립 검수
- [착수](evidence/IDPS-PURE-REVIEW-PREFLIGHT-20261207.md), [보고서](evidence/IDPS-PURE-REVIEW-REPORT-20261207.md), [결과](evidence/IDPS-PURE-REVIEW-RESULT-20261207.json), [실행 인계](evidence/IDPS-PURE-VERIFY-HANDOFF-20261207.md). C# 124 NOT RUN.
