# IDPS 연구 상태
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
작업 GPT-IDPS-DOC-01: PARTIAL (원본 누락 및 전체 기술 검증 미완료). R01 PARTIAL, DR 사전 타당성. 통합 연구 초기 보존판 PARTIAL. 기술 채택 HOLD / 기존 제품 Phase 1 NO-GO / 통합 HOLD. 신규 제품 작업 승인 없음.

완료: R01 5개 원본 보존, 첨부 DR·통합 지시 blob 확보, 이번 채팅 지시 전사, 67개 TECH 후보 문서와 출처·요구·검증·결정 색인. 최근 확정 이전 연구 SHA aa28d60b4967f5b5e0e37c851120edaccafd3a81. 문서화 본편 게시 SHA 8bbc537c475e42245a66550a7db6c9c4ac88e217. [원격 게시 검증](evidence/REMOTE-VERIFICATION.md)에서 실제 대조 결과를 확인한다. 자기 커밋 SHA를 같은 커밋 파일에 삽입하지 않는다.

다음 연구 (각각 착수 전 live refs, owner, allowlist 기록):
- GPT-IDPS-R02 READY (문서/공개 소스): 후보 최신 release/commit, 원본 라이선스, 전이 의존성, CVE·서명·독립 감사·CI; 미검증만 조사.
- GPT-IDPS-R03 PENDING: PC-Care call graph, 데이터/권한/정책 경계, 합성 fixture.
- GPT-IDPS-R04 PENDING: 두 원본의 독립 교차 검증 및 후보 재평가; 현재 예비 대조와 구분.
- GPT-IDPS-R05 PENDING: 독립 실증 계약·환경 및 적격 owner 증거 검토; 제품 승인 전.
- 원본 확보 작업은 병행 가능; ISSUE-01~03/08/09.

후보: H/A+ 공통 OS+기존 PC-Care+관찰 우선. YARA-X/Sigma, 선택 센서·격리는 검증 후 판단. 신규 kernel/AV/TLS MITM/상시 클라우드 기본 제외. [후보 원장](evaluation/TECHNOLOGY-CATALOG.md), [미해결](decisions/UNRESOLVED-ISSUES.md), [색인](MASTER-INDEX.md). WO30 큐는 별도이며 COD-WO30-B 유지.

## 2026-12-05 — R02A
[R02A 추가 공급망 검토](evidence/R02A-REPORT-20261205.md), [착수 기록](evidence/R02A-PREFLIGHT-20261205.md). R02 PARTIAL: 3개 OSS 후보의 릴리스·커밋·라이선스·CI 및 선택 공지 확인; PC-Care 라이선스 경계 확인. 채택 HOLD, ISSUE-04 미해결. 다음 R02B 조건부 후보 및 미검증 공급망. WO30 별도 COD-WO30-B 유지. 이 기록은 별도 후속 연구 브랜치에만 존재하며 원본 상태 기록은 보존한다.

## 2026-12-05 — R02B
[R02B 검토](evidence/R02B-REPORT-20261205.md), [착수 기록](evidence/R02B-PREFLIGHT-20261205.md). R02 PARTIAL: 추가 5개 OSS 후보, 누적 8/30 OSS 후보의 제한적 근거. CI 48건 조회(47 성공/1 생략, 재실행 아님). Fibratus 최신 릴리스의 의존성 후속 공지 버전 범위 일치(도달성 미확인); 기존 TraceEvent 3.2.8과 최신 4.0.2 검증 우선. 채택 HOLD, ISSUE-04 미해결, 다음 R02C. COD-WO30-B 별도, Phase 1 NO-GO 유지.

## 2026-12-05 — R02C
[R02C 검토](evidence/R02C-REPORT-20261205.md), [착수 기록](evidence/R02C-PREFLIGHT-20261205.md). R02 PARTIAL: 추가 5개, 누적 13/30 OSS 후보의 제한적 근거. CI 조회 10건(8 성공/2 취소), 3개 프로젝트 0건 반환. Sandboxie Plus 상업 사용 조건, WFP 전역 설정, Fort report 개인정보 경계, GCM 자격 증명 관찰 범위, KeePassXC 수정 공지 확인. 신규 채택 HOLD. ISSUE-04 미해결. 다음 R02D. WO30/AV3/출시 상태 유지.

## 2026-12-05 — R02D
[R02D 검토](evidence/R02D-REPORT-20261205.md), [착수 기록](evidence/R02D-PREFLIGHT-20261205.md). R02 PARTIAL: 추가 6개, 누적 19/30 OSS 분류 후보의 제한적 근거(분류는 라이선스 승인 아님). CI 98건 성공 조회, 2개 프로젝트 0건 반환. Kestrel/Manara 최신 릴리스 미확인(404), OpenEDR CASL, Elkeid Windows 기업판 및 배포 제한, Wazuh GPLv2 경계, YARA 유지보수 모드 확인. 채택 HOLD; ISSUE-04 미해결. 다음 R02E. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02E
[R02E 검토](evidence/R02E-REPORT-20261206.md), [착수 기록](evidence/R02E-PREFLIGHT-20261206.md). 제외 우선 검토 11/11 기록 완료; 원래 OSS 분류 후보 30/30 제한적 검토, 전체 30/67. R02 PARTIAL, 채택 HOLD, ISSUE-04 미해결. CI 129건(122 성공/3 실패/4 생략), 5개 저장소 0건. krabsetw 순수 .NET 5.x 비교 후보 기록; 기존 TraceEvent 변경 없음. 다음 R02F: Windows native/브라우저/추가 기술, 우선순위에 따라 분할. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02F
[R02F 검토](evidence/R02F-REPORT-20261206.md), [착수 기록](evidence/R02F-PREFLIGHT-20261206.md). P0 Windows native 11/23 문서 검토 완료; 총 41/67 제한적 검토, R02 PARTIAL. SAC 배포 시점/문서 불일치, App Control 정책 소유권, DPAPI/CG/TPM 보호 한계, PPL 적격성 경계 확인. 합성 사례 20개 설계 NOT RUN; 문서 구조 검사만 실행. 채택 HOLD, ISSUE-04/07 미해결. 다음 R02G 잔여 native 12개, R02H 추가/브라우저 기술. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02G
[R02G 검토](evidence/R02G-REPORT-20261206.md), [착수 기록](evidence/R02G-PREFLIGHT-20261206.md). Windows native 나머지 12/12 문서 검토, 누적 23/23 native 및 전체 53/67 제한적 검토. CFA 읽기 보호 한계, Network Protection QUIC/ECH, WFP 동적 세션, ETW 손실, Secure Boot 2026 CA 전환, 격리·driver 경계 기록. 합성 사례 30개 설계 NOT RUN; 문서 구조만 검사. R02 PARTIAL, 채택 HOLD, ISSUE-04/07 미해결. 다음 R02H browser/session EXT-001~007, 이후 R02I. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02H
[R02H 검토](evidence/R02H-REPORT-20261206.md), [착수 기록](evidence/R02H-PREFLIGHT-20261206.md). 브라우저/세션 7/7 제한적 문서 검토, 전체 60/67. Chrome 145 DBSC 및 서버 지원 조건, WebAuthn L3 2026-08-25 REC, Electron 45 safeStorage 변경 및 동일 사용자 한계, OpenAI 공개 passkey/세션 종료 기능 확인. 서비스별 DBSC/DPoP 배포 UNKNOWN. 합성 사례 26개 설계 NOT RUN, 구조 검사만 실행. R02 PARTIAL, 채택 HOLD, ISSUE-04/07 미해결. 다음 R02I EXT-008~014. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02I
[R02I 검토](evidence/R02I-REPORT-20261206.md), [착수 기록](evidence/R02I-PREFLIGHT-20261206.md). 잔여 EXT 7/7, 전체 67/67 제한적 검토 완료(채택/적격성 완료 아님). Sysmon 내장/standalone 공존 불가, Purview Edge for Business의 관리형 AI 앱 DLP 경계, Falco Linux 중심, AkesoDLP MIT PoC 확인. 외부 CI 기록 21건 추가(성공 21, 이 중 18 의존성 작업); 누적 347건. 합성 사례 22개 설계 NOT RUN, 누적 98개 미실행. R02 PARTIAL, 채택 HOLD, ISSUE-04/07 미해결. 다음 제안 R02J 기존 TraceEvent 3.2.8/4.0.2 정적 비교, 이후 우선 잔여 공급망 및 R03–05. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02J
[R02J 검토](evidence/R02J-REPORT-20261206.md), [착수 기록](evidence/R02J-PREFLIGHT-20261206.md). TraceEvent 3.2.8/4.0.2 선택 소스 정적 비교 완료; 실제 숫자 필드 경계 검사 호출 경로 확인, 직접 의존성 7개 중 최소 버전 3개 변경, API 선언 패턴 25/25 양쪽 일치. 업데이트 적격성 PARTIAL/HOLD; 기존 pin 유지. 18개 검증 사례 NOT RUN, 누적 116개. R02 PARTIAL, 채택 HOLD, ISSUE-04/05/07 미해결. 다음 R02K Fibratus 공급망/도달성, 이후 규칙 출처/비교 및 R03–05. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02K
[R02K 검토](evidence/R02K-REPORT-20261206.md), [착수 기록](evidence/R02K-PREFLIGHT-20261206.md). Fibratus 고정 릴리스/개발 소스, 선택 Go 공지 8개 범위 검사(6 일치, 2 범위 외), HTML 의존성 내부 호출 및 HTTP API·권한·규칙 경계 확인. 실제 도달성/바이너리 미검증; 기본 내장 제외 및 조건부 HOLD 유지. 합성 사례 14개 NOT RUN, 누적 130. R02 PARTIAL, ISSUE-04/05/07 미해결. 다음 R02L YARA-X/Sigma 출처 및 규칙 라이선스, 이후 R03–05. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R02L
[R02L 검토](evidence/R02L-REPORT-20261206.md), [착수 기록](evidence/R02L-PREFLIGHT-20261206.md). YARA-X 1.25.0 직렬화 변경/신뢰·자원 경계, Sigma 3769 YAML 파일 및 표본 5개 메타데이터, DRL1.1 표시 조건, pySigma 2.4.0 LGPL/보안 수정 확인. 실제 합성 판단 함수 20 PASS/0 FAIL(제품 시험 아님); 별도 16개 적격성 사례 NOT RUN, 누적 146. 외부 CI 5건 추가, 누적 352. R02 PARTIAL, 채택 HOLD, ISSUE-04/05/07 미해결. 다음 제안 R03A 실제 제품 경계 감사; krabsetw 비교는 측정 격차 확인 전 보류. WO30/AV3/출시 상태 유지.

R02L 자체 재검토: 초기 합성 판단 함수에 누락/잘못된 형식의 부정 플래그 처리 결함 11건 재현(12 신규 사례 중 1 PASS/11 FAIL). 수정 함수 기존 20+신규 12=32 PASS/0 FAIL. 제품 및 실제 보안 시험 아님; 146 적격성 사례 NOT RUN 유지.

## 2026-12-06 — R03A
[R03A 감사](evidence/R03A-REPORT-20261206.md), [착수 기록](evidence/R03A-PREFLIGHT-20261206.md). R03 PARTIAL: 최신 제품 3299 Git tree 항목/671 C# 파일 목록, 선택 17개 blob 비교 16 동일/1 변경. Aegis 기존 RISK-P01~03 정적 재확인, 진입점/수명주기/권한·복구 경계 매핑. DG08 현재 선택 경로 개선 확인(실행 미검증), AV3 두 소스 6개씩 false 선언 12/12. 신규 적격성 사례 14 NOT RUN, 누적 160. R02 PARTIAL, ISSUE-04/05/07 미해결, 채택 HOLD. 다음 R03B 진단/관찰·실행권한·데이터 내보내기 및 브라우저/AI 인벤토리 경계. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R03B
[R03B 감사](evidence/R03B-REPORT-20261206.md), [착수 기록](evidence/R03B-PREFLIGHT-20261206.md). 기존 진단 수명주기/읽기 전용 계획, 보호 경로 DPAPI 레지스트리, 제한적 브라우저 검사, 로컬 AI·DB·보고서 및 실행 요청 경계 확인. 신규 IDPS 관찰·실행·내보내기 분리; 기존 승인 및 세션 보존 계약 유지. 선택 소스 패턴 10/10 일치(동작 시험 아님). 신규 적격성 18개 NOT RUN, 누적 178. R03/R02 PARTIAL, ISSUE-04/05/07 미해결, 채택 HOLD. 다음 R03C 업데이트/네이티브 정책/원복·범위 정합성. WO30/AV3/출시 상태 유지.

## 2026-12-06 — R03C
[R03C 감사](evidence/R03C-REPORT-20261206.md), [착수 기록](evidence/R03C-PREFLIGHT-20261206.md). 업데이트 서명·생산/시험 신뢰 분리·저널·동일 볼륨·원복·기존 네이티브 권한 경계 확인. 31/31 요구 추적 구조 확인, {"PARTIAL":12,"GAP":6,"PROPOSED":9,"UNTESTED":4} (적격성 아님). 정적 소스 패턴 12/12 일치. 적격성 20개 NOT RUN, 누적 198. R03A–C 선택 범위 완료, R03/R02 PARTIAL, ISSUE-04/05/07 미해결, 채택 HOLD. 다음 R04A 원본 양 연구/실제 소스 근거 교차 검토 및 후보 veto 정합성. WO30/AV3/출시 상태 유지.

## 2026-12-07 — R04A
[R04A 교차 대조](evidence/R04A-REPORT-20261207.md), [착수 기록](evidence/R04A-PREFLIGHT-20261207.md). 원본 6 blob 일치, CV-01–12 대조, 222개 정확 URL 중 13개 양 연구 중복, 67개 TECH ID 및 100점 배점 구조 확인. 채택 veto 5분류 유지, 신규 총점 미부여. R04 PARTIAL, ISSUE-04/05/06/07 미해결, 198 적격성 사례 NOT RUN. 다음 R04B 기능별 후보 압축·공통 평가표. WO30/AV3/Phase 1 NO-GO/통합 HOLD 유지.

## 2026-12-07 — R04B
[R04B 기능별 설계·공통 평가](evidence/R04B-REPORT-20261207.md), [착수 기록](evidence/R04B-PREFLIGHT-20261207.md). 10 기능/31 요구/67 후보 단일 분류/V01–15 참조/100점 배점/4×9 증거 행렬 검사 최종 6/6 (초기 시험 참조 인덱스 오류 1건 수정). 단계형 A+/H 권장, 7 논리 책임 제안; 수치 점수 미부여. R04/R02/R03 PARTIAL, ISSUE-04/05/06/07 open, 채택/통합 HOLD, 198 적격성 사례 NOT RUN. 다음 R05A 환경/owner/증거 계약 및 시험 대조. WO30/AV3/Phase 1 NO-GO 유지.

## 2026-12-07 — R05A
[R05A 검증 계약](evidence/R05A-REPORT-20261207.md), [198 사례 매핑](evidence/R05A-CASE-MAP-20261207.md), [착수 기록](evidence/R05A-PREFLIGHT-20261207.md). 10개 고정 보고서에서 198개 ID 추출, V01–15 단일 주 분류, 구조 검사 6/6. 환경·owner·격리·복구·증거·중단 계약 제안; 실제 환경/성능 임계값 미확정. R05 PARTIAL; 모든 실증 NOT RUN. 다음 R05B 적용 범위·증거 검증 및 인계 준비. 기존 NO-GO/HOLD 유지.

## 2026-12-07 — R05B
[R05B 검수](evidence/R05B-REPORT-20261207.md), [사례 적용 범위](planning/R05B-APPLICABILITY.md), [합성 증거 oracle](planning/R05B-EVIDENCE-ORACLE.md), [인계](planning/R05B-HANDOFF.md). 198 ID 단일 범위 분류 {"O":67,"N":54,"E":64,"X":13}, 구조 6/6, 합성 판단 46/46 기대값 일치(제품 시험 아님). W0–W6 인계 제안, 승인/환경/성능 허용치 미확정. 실제 198 NOT RUN, R05/R04/R03/R02 PARTIAL, NO-GO/HOLD. 다음 R05C 최종 통합 연구 보고 및 자체 감사.

## 2026-12-07 — R05C 사전 설계 종결
[최종 통합 연구 보고서](integrated-research/FINAL-RESEARCH-REPORT-20261207.md), [자체 감사](evidence/R05C-SELF-AUDIT-20261207.md), [착수](evidence/R05C-PREFLIGHT-20261207.md). 19 산출물 범주/17 감사/20 보고 항목 연결, 실제 구조 11/11; 원본 IDPS 95 blob 불변, 기존 색인·상태만 변경된 기준 대조. 31/67/198 정확 ID 대조, 46 기록 재확인(재실행 아님). 사전 설계 문서 범위 COMPLETE, 통합 연구 및 R02–05 PARTIAL, ISSUE-01–10 open, 채택/통합 HOLD, Phase 1 NO-GO. W0 별도 승인·환경/owner·라이선스·기준선 준비가 다음 단계. 추가 조사 반복 금지, 필요 격차만 검토. 실제 198 NOT RUN, 기존 COD-WO30-B 유지.

## 2026-12-07 — IDPS-W0 개발 준비
[W0 기준선 및 게이트](evidence/W0-READINESS-20261207.md), [owner 승인 양식](planning/W0-OWNER-ACCEPTANCE.md), [착수](evidence/W0-PREFLIGHT-20261207.md). Live 제품/QA/main 및 열린 PR 26개, 3 비절단 tree, 제품/QA blob 차이 82개, 소스 pin 5/5, AV3 선언 12/12, 구조 7/7 확인. W0 PARTIAL, W1 BLOCKED: owner/라이선스/격리 Windows/복구/실측/승인 미확정. 실제 198 NOT RUN. 기존 COD-WO30-B와 NO-GO/HOLD 유지. 다음 실제 승인 및 환경 증거 확보; 무조건 추가 문서 연구 반복 금지.

## 2026-12-07 — W0 구현 범위 보완
[소스 범위 검수](evidence/W0-SCOPE-REVIEW-20261207.md), [W1 최초 5개 신규 파일 제안](planning/W1-SCOPE-PROPOSAL.md), [착수](evidence/W0-SCOPE-PREFLIGHT-20261207.md). 8/8 pin, 11/11 정적 검사; ETW 관리자·유한 수명·unknown loss, VM 복원 증거 한계 확인. 5개 신규 경로 제품/QA에 없음. W0 PARTIAL/W1 BLOCKED, 실제 198 NOT RUN. 다음 owner 권리·소유권 승인 및 실제 격리 Windows 증거; 새 근거 없이 준비 문서 반복 금지. 기존 COD-WO30-B/NO-GO/HOLD 유지.

## 2026-12-07 — IDPS-W0 Windows 개발 환경 검증

[실행 보고서](evidence/W0-ENVIRONMENT-REPORT-20261207.md)와 [실행 증거](evidence/W0-ENVIRONMENT-RESULT-20261207.json)를 참조한다.
W0 PARTIAL, W1 BLOCKED, Phase 1 NO-GO. 제품 기준 체크아웃과 NuGet 의존성을 확인했다.
격리 게스트, 체크포인트 복원, 소유자 승인, 제품 성능 기준과 독립 검토는 미충족이다.
198개 IDPS 실환경 사례는 NOT RUN이다. 기존 COD-WO30-B 담당과 순서를 유지한다.

## 2026-12-07 — IDPS-W0-ENV 독립 검수
[독립 검수](evidence/W0-ENV-INDEPENDENT-REVIEW-20261207.md), [착수](evidence/W0-ENV-REVIEW-PREFLIGHT-20261207.md). Codex 제출 7/7 blob, 18/119 목록 정합, CI SDK 로그 대조. NuGet LF/CRLF 해시 차이 변환으로 정확히 설명; raw bytes 별도 보존. 호스트 Restore/Release 성공 기록 수용(독립 재실행 아님). Q0/Q3/Q4/Q6 PARTIAL, Q1/Q2/Q5 BLOCKED. W0 PARTIAL/W1 BLOCKED, 198 NOT RUN, NO-GO/HOLD. 다음 IDPS-W0-GUEST 승인 운영자 격리 및 실제 복원 증거. 기존 COD-WO30-B 유지.

## 2026-12-07 — IDPS-W0-GUEST

[실행 보고서](evidence/W0-GUEST-REPORT-20261207.md)와 [명령 및 결과](evidence/W0-GUEST-RESULT-20261207.json)를 참조한다.
승인된 체크포인트 지원 게스트 미확보. Q1·Q2 BLOCKED, W0 PARTIAL, W1 BLOCKED, Phase 1 NO-GO.
빌드 증거를 재사용했다. 198개 실제 사례는 NOT RUN이다. 기존 COD-WO30-B 담당과 순서를 유지한다.

## 2026-12-07 — IDPS-W0-GUEST 독립 검수
[검수](evidence/W0-GUEST-INDEPENDENT-REVIEW-20261207.md), [착수](evidence/W0-GUEST-REVIEW-PREFLIGHT-20261207.md). Codex 제출 7개 변경 blob 일치, 합성 원본/역순 SHA-256 정확히 일치, 정적 대조 10/10. 게스트 검증은 미실행. Q1/Q2/Q5 BLOCKED, Q0/Q3/Q4/Q6 PARTIAL, W0 PARTIAL/W1 BLOCKED, 198 NOT RUN, Phase 1 NO-GO. 다음: 기존 폐기형 VM 지정·범위 승인 또는 신규 전용 VM 준비 계획에 대한 사용자 결정. 환경 변화 없이 동일 조회 반복 금지.

## 2026-12-07 — W0 전용 VM 구축 계획 (B안)
사용자 B안 선택; 계획 및 인계 승인만, 실제 호스트 변경 별도 승인. [구축 계획](planning/W0-VM-PROVISIONING.md), [Codex 작업지시](planning/W0-VM-CODEX-HANDOFF.md), [착수](evidence/W0-VM-PLAN-PREFLIGHT-20261207.md). Hyper-V 우선 제안, 4 vCPU/8 GiB/100 GiB 동적 VHDX 조건부, P0 read-only → P1 호스트 → P2 신규 VM → P3 격리/복원 → P4 검수. 실제 환경/권리/승인 미확정. W0 PARTIAL/W1 BLOCKED/198 NOT RUN/NO-GO/HOLD 유지. 다음 Codex P0와 구체적 승인 요청. 기존 COD-WO30-B 유지.

## 2026-12-07 — IDPS-W0-VM-PREP P0

[사전 점검과 승인안](evidence/W0-VM-PREP-REPORT-20261207.md), [실측 증거](evidence/W0-VM-PREP-RESULT-20261207.json).
P0 완료. C: 여유 75.47 GiB, 가용 RAM 7.73 GiB. 전용 VM 구축은 보류한다.
기존 빌드 증거를 재사용했다. Q1·Q2 BLOCKED, W0 PARTIAL, W1 BLOCKED, Phase 1 NO-GO.

## 2026-12-07 — VM 구축 보류 / W1A 순수 구현 후보
사용자 VM 구축 보류 및 개발 계속 지시. P0 6개 연구 경로 및 SSD/RAM 수치 대조. [구현 후보](prototypes/w1a/), [보고서](evidence/W1A-PROTOTYPE-REPORT-20261207.md), [착수](evidence/W1A-PROTOTYPE-PREFLIGHT-20261207.md). 기존 제품 파일 변경 없이 C# 4개 모듈과 독립 프로젝트, 44 합성 시험 정의 작성; 정적 9/9; .NET 컴파일러 미보유로 실행 NOT RUN. W0 PARTIAL/Q1·Q2 BLOCKED/W1 제품 진입 BLOCKED/198 NOT RUN/Phase 1 NO-GO 유지. 다음 IDPS-W1A-PURE-VERIFY 기존 SDK에서 순수 후보만 실행; VM/P1~P3 보류. COD-WO30-B 유지.


## 2026-12-07 — W2A pure correlation candidate
[보고서](evidence/W2A-REPORT-20261207.md), [착수](evidence/W2A-PREFLIGHT-20261207.md), [증거](evidence/W2A-RESULT-20261207.json), [구현 후보](prototypes/w2a/). W1A 계약 재사용, 42 C# 시험 정의 NOT RUN, 정적 13/13, 독립 JS 합성 모델 40/40 PASS. 실제 W1/W2 단계 진입 아님. W1A PURE-VERIFY 선행 및 W2A 실제 C# 시험 필요. W0 PARTIAL/W1·W2 BLOCKED/198 NOT RUN/NO-GO/HOLD 유지. COD-WO30-B 변경 없음.


## 2026-12-07 — W2B bounded review state candidate
[보고서](evidence/W2B-REPORT-20261207.md), [착수](evidence/W2B-PREFLIGHT-20261207.md), [증거](evidence/W2B-RESULT-20261207.json), [구현 후보](prototypes/w2b/). W2A 직접 재계산, 규칙 참조 일치(인증 아님), 반복 알림/만료/시간 역행/용량 제한. 정적 14/14, 독립 JS 모델 23/23 PASS, C# 38 정의 NOT RUN. W1A/W2A/W2B 순수 SDK 검증 우선; W0 PARTIAL/W1·W2 BLOCKED/198 NOT RUN/NO-GO/HOLD 유지. COD-WO30-B 유지.


## 2026-12-07 — IDPS-PURE-REVIEW
[보고서](evidence/IDPS-PURE-REVIEW-REPORT-20261207.md), [증거](evidence/IDPS-PURE-REVIEW-RESULT-20261207.json), [실행 인계](evidence/IDPS-PURE-VERIFY-HANDOFF-20261207.md). SDK 없음; 후보 14 파일 및 제품 계약 검토, 기존 JS 모델 63/63 재실행 PASS (Node 아님). 추가 8 모델 사례 4 대조 일치·4 계약/정책 차이; PV-09 정적 예외 가능성. C# 124 및 실제 198 NOT RUN. 코드 변경 없음. 다음 SDK 실제 검증 및 PV-01/02/03/09 개선, PV-04 정책 확정. W0 PARTIAL/W1 W2 BLOCKED/NO-GO/HOLD 유지.
