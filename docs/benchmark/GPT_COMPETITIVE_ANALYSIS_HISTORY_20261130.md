# PC-Care 경쟁 제품 분석 누적 원장

기준일: 2026-11-30. 문서 상태: 예비 분석 / 검토 대기.
제품 Phase 1 NO-GO, 통합 HOLD. 본 문서는 출시 승인이나 구현 지시가 아니다.

## 1. 추적 이력

아래 이력은 기존 GPT 점검 보고를 보존한다. 과거 날짜별 릴리스 및 REA 버전은 당시 보고값이며 이번 문서 작성에서 재검증하지 않았다.

| 날짜 | PC-Care 보고 상태 | REA 보고 버전 |
|---|---|---|
| 2026-11-02 | v51.0.4, WO-27 PARTIAL / NO-GO | 6.8.0 |
| 2026-11-16 | 동일 출시 차단 | 6.9.0 |
| 2026-11-23 | 동일 출시 차단 | 6.10.1 |
| 2026-11-30 | WO-29/30 PARTIAL / HOLD / NO-GO | 6.10.1 |

공식 릴리스: https://github.com/scarlel96-design/PC-Care/releases
REA 릴리스: https://github.com/morluto/rea/releases

## 2. 이번 작성에서 직접 확인한 저장소 증거

- [WO-29 비교 원문](https://github.com/scarlel96-design/PC-Care/blob/f1d4e7a4872aca8d1114183840441d687a8b5c5e/docs/benchmark/BENCHMARK_WO29_FINDINGS.md)
- [WO-30 최종 검수](https://github.com/scarlel96-design/PC-Care/blob/9533e3888db13291f48e7cdd96ce84ac14c30991/docs/qa/WO30_GPT_FINAL_VERIFICATION.md)

WO-30 검수 문서 기록: 독립 QA 10/10, 277 PASS / 0 FAIL / 0 SKIP. 오프라인 통합 4 PASS / 1 WARN / 8 SKIPPED. 파일 53/53 일치. 검토 대상 SHA: 57767e06a2c4f9542538b8612e139404e1d99dba.
WO-29 Windows 역사적 결과: 앱 1445 PASS / 0 FAIL / 111 SKIP, SecurityLab 36 PASS. 신규 Windows 제품 시험으로 간주하지 않는다.
생산 승인 플래그 6개는 false로 기록되어 있다. 최종 통합 SHA의 호스팅 CI 검증은 미확인이다.
이번 작성에서는 시험을 재실행하지 않았다.

## 3. 개선 후보 원장

우선순위는 제안이다. 기존 구현과의 실제 격차는 전체 소스 검토 후 확정한다.

| ID | 우선순위 | 대상 및 근거 | 적용 후보 / 검증 기준 | 라이선스 위험 |
|---|---|---|---|---|
| B01 | P0 | [Cryptomator 복구](https://docs.cryptomator.org/desktop/password-and-recovery-key/) | 복구 자격 증명과 무결성 검증 분리. 복제 금고에서 복구 후 전체 추출 파일 검증. 비밀번호 분실과 메타데이터/암호문 손상 구분. | GPL 계열 코드 재사용 전 의무 확인 |
| B02 | P0 | [VeraCrypt 헤더 복구](https://veracrypt.io/en/Program%20Menu.html) | 헤더 복원 성공과 파일 무결성 성공 분리. 시험 복제본 재개방 및 인증된 추출 검증. | 별도 라이선스 검토 |
| B03 | P0 | [SDelete](https://learn.microsoft.com/en-us/sysinternals/downloads/sdelete) | 매체 및 삭제 범위 표시. NTFS 파일명 잔존 가능성 명시. SSD 논리 삭제를 물리적 삭제로 표시하지 않음. | 공개 문서 참조만; 바이너리 및 코드 권리 별도 확인 |
| B04 | P1 | [BleachBit CleanerML](https://docs.bleachbit.org/cml/cleanerml/) | 탐색/미리보기/실행 권한 분리. 합성 파일 트리에서 미리보기와 실행 대상 일치 검증. 생산 정리 비활성 유지. | GPL 계열 의무 확인 |
| B05 | P1 | [PowerToys 모듈 인터페이스](https://github.com/microsoft/PowerToys/blob/main/src/modules/interface/powertoy_module_interface.h) | 설정과 활성화 분리. 반복 시작·취소·종료 및 자원 해제 검증. | MIT 고지 조건 확인 |
| B06 | P1 | WinUtil (추가 비교 후보) | 설정 변경·복원 및 실패 처리 비교. 실제 소스/라이선스 검증 대기. | 미확인 |
| B07 | P0 | Blancco / ShredOS (추가 비교 후보) | 매체별 삭제 보장과 증거 보고 비교. 실제 지원 범위 검증 대기. | 제품별 권리 및 라이선스 확인 |

B01–B05는 WO-29 원문과 일치하는 설계 후보이다. B06–B07은 과거 예비 보고에서 제시한 후보이며 독립 검증 대기다.
모든 후보는 미승인 상태다. 타사 코드를 복제하지 않고 설계 원리를 독립 구현하는 것을 기본으로 한다. 라이선스 표기는 법률 검토 결과가 아니다.

## 4. REA 분석 범위 및 제한

과거 보고상 6.8 계열은 PE/ELF 및 패키징 분석, 6.9 계열은 .NET 단일 파일·NTFS 자료·PE 보안 속성, 6.10 계열은 UEFI·Android·패키지 메타데이터 및 증거 형식 확장을 포함한다. 정확한 버전별 지원 범위는 공식 릴리스에서 재검증한다.
Windows Ghidra 지원의 실험적 제약도 재확인한다.
과거 WO-29 보고의 MCP 및 합성 DLL/JavaScript 분석은 경쟁 제품 바이너리 분석과 구분한다. 이번 작성에서는 REA를 실행하지 않았다.

실제 분석 전제:
- 호환 Node.js, REA 및 필요한 MCP 연동 환경.
- 필요한 경우 Ghidra와 격리 Windows VM.
- 합법적 분석 권한, 제품별 라이선스/약관 검토, 원본 실행 파일 및 SHA-256.
- 제품 버전, 분석 도구 버전, 명령, 결과, 한계 기록.
- 공개 소스/문서 관찰과 바이너리 관찰을 별도 증거로 관리.

## 5. 출시 및 후속 검증 게이트

WO-30 원문에 따라 실제 Codex 소스 SHA 및 변경 목록 확보, 전체 체크아웃 통합 QA, 오프라인 SKIP 처리, 브랜치 보호 및 필수 CI 검증이 남아 있다.
SDK 10.0.402/10.0.404 Windows A/B 빌드와 CsWinRT1032 원인 검증이 필요하다.
서명 Bridge, 관리자 복원, UAC, 재부팅, 금고 추출, 대화형 접근성, 물리적 중단 검증이 필요하다.
Phase 1 GO와 후속 정식 출시를 모두 확인한 경우에만 출시 알림 및 본격 격차 분석을 진행한다.
미완성 상태에서는 자동 추적 알림을 발송하지 않는다.

## 6. 후속 기록 규칙

각 후보에 대상 버전, 소스 SHA, 증거 URL, 관찰 결과, 실제 격차, 위험도, 라이선스 판정, 적용 작업 ID, 시험 결과 및 승인 상태를 추가한다.
미실행 시험은 NOT RUN, 미확인 사항은 PENDING으로 기록한다.
기존 증거와 시험을 약화하지 않는다. 생산 승인 플래그를 변경하지 않는다.
