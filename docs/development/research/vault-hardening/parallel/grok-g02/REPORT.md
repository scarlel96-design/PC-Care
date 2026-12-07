# GROK-VAULT-G02 개발 보고서

상태: 구현 후보와 실행 검증을 마쳤다. Phase 1은 NO-GO다. 통합은 HOLD다. 최종 통합 승인은 GPT에 있다. 이 후보는 main에 병합하지 않았고, 제품 소스 원격과 AV3 생산 게이트는 바꾸지 않았다.

## 기준

| 항목 | SHA |
| --- | --- |
| 연구 분기 `docs/grok-vault-g02-20261207`의 기준 | `97f3780d230510060a3889e29fed0415389ffea7` (R10) |
| 제품 작업 트리 | `c9b84397f0dee2a3dc5f68888a7fa93304913aed` |
| R08 | `9de112a8050dd65b2298f76ff8f45c69da232bba` |
| R09 | `a3b6e84a2b4feef69170fe9923b22085c439c0e1` |
| G01 | `45b5a4d5b73e1349b733ad60b4bf31ed172b343c` |
| main | `220ce20cd43f4e2541f19345821dfc6bddfbc18b` |

환경: dotnet 10.0.404, Python 3.14.7, git 2.55.0.windows.5, Windows NT 10.0.26300.0. 시험 호스트는 net10.0-windows, Microsoft.NET.Test.Sdk 17.12.0, xunit 2.9.2. 입력은 합성 비밀번호 `G02-Synthetic-Only-99!`와 시험이 만든 일회용 금고뿐이다.

실행 명령은 `docs/development/research/vault-hardening/parallel/grok-g02/harness/run-g02.ps1`이다. 제품 트리는 `%TEMP%\g02-product-c9b84397`와 `%TEMP%\g02-r08-c9b84397`에만 두고, 연구 작업 트리의 `src/`는 고치지 않았다.

## 구현

패치 `patches/G02-RecoveryReissue.patch`는 V5 재발급만 준비, 보관 확인, 게시의 세 단계로 나눈다. 저장 형식, 알고리즘, 외부 의존성은 추가하지 않았다. 평문 코드는 저장하지 않는다. 제안은 프로세스 메모리에 하나만 둔다. 수명은 120초다.

즉시 `ReissueRecoveryCodes`는 저장소를 쓰지 않고 `Blocked`를 반환한다. 준비는 `consume.lock` 아래에서 기존 V5 바이트, 길이, 파일 신원을 읽은 뒤 잠금을 놓고 기존 Balanced Argon2id 래핑으로 제안 저장소를 만든다. 확인은 사용자가 코드를 보관했다고 알리는 것이며 디스크를 바꾸지 않는다. 게시는 비밀번호, 쓰기 세션, 제안 ID, 만료, 세션 토큰, 금고 경로, 파일 신원, 정확한 사전 바이트, `consume.lock`을 다시 검사한 뒤에만 임시 파일, flush, 해시 검증, `File.Replace`를 사용한다.

게시가 검증된 뒤에는 `.previous`를 자동으로 되돌리지 않는다. G01의 잠금, 임시 파일, flush, 해시 검증, `File.Replace`는 재사용했다. G01의 게시 후 롤백은 재사용하지 않았다. 감사 또는 갱신 예외는 새 저장소를 유지하고 `CommittedNeedsReview`다. 사전 바이트를 확인할 수 없는 실패는 `OutcomeUncertain`이며 성공으로 처리하지 않는다. `RejectRestore`는 항상 `Blocked`다. 잠금과 재시작은 대기 제안을 폐기한다.

초기 생성과 V6 `GenerateAndWrap`의 기존 쓰기 경로는 그대로다. V6 재발급과 기존 v4/v5 비밀번호 변경은 계속 거절된다.

## 실행 결과

| 단계 | 종료 코드 | 결과 |
| --- | --- | --- |
| 01 패치 전 기준 시험 | 0 | 1/1 통과. 즉시 재발급이 저장소를 바꾸고 이전 코드를 무효화했다. |
| G02 패치 적용 | 0 | `git apply -C0`, 파일별 줄바꿈 변환 |
| 02 SecurityLab 빌드 | 0 | 경고 0 |
| 03 App x64 빌드 | 0 | 경고 0. 대화 상자는 컴파일만 됐다. |
| 04 kill host 빌드 | 0 | |
| 05 후보 시험 | 0 | 23/23 통과 |
| 06 기존 제품 통합 시험 | 1 | 예상된 실패. 아래 결함 |
| R08 위에 G02 적용 | 0 | 별도 작업 트리 |
| 07 R08+G02 SecurityLab 빌드 | 0 | |
| 08 R08 결합 스모크 | 0 | `Commit_activates_new_codes_and_does_not_restore_previous` 1/1 |

후보 23건은 준비와 확인이 게시하지 않음, 취소, 만료, 잘못된 제안 ID의 일회성 거절, 잘못된 비밀번호, 취소 토큰, 잠금, 게시 전 예외, 게시 후 예외, 감사 예외, 갱신 예외, 백업 삭제, 알 수 없는 손상, 1 MiB 초과, 파일 신원 교체, 하드링크, 리파스 지점, 점유된 `consume.lock`, 확인과 게시 사이의 소비, V6 거절, V6 직접 생성, 실제 프로세스 종료 3회를 포함한다.

프로세스 종료는 시험 프로세스가 아니라 `G02.KillHost.exe`를 `Process.Kill`로 죽였다. 확인 전 종료와 확인 후 교체 전 종료는 기존 저장소와 기존 코드를 유지했다. 교체 직후 종료는 새 저장소를 유지했고 `.previous`는 이전 바이트와 같았으며 다시 열어도 되돌리지 않았다. 사용한 코드는 다시 열리지 않았다.

리파스 지점 시험은 실행됐다. `case-status.txt`는 `reparse=PASS`와 kill 세 건의 `PASS`를 기록한다. 하드링크와 리파스는 `VaultFileBoundary`가 링크를 거절한다. 그때 라이브 바이트가 사전 이미지와 다르므로 상태는 `OutcomeUncertain`이고 성공은 아니다. 외래 파일 바이트는 바뀌지 않았다.

## 블롭

패치 전 `git hash-object`:

| 파일 | 블롭 |
| --- | --- |
| LabRecoverySlots.cs | `1b56b4bdfb1c5b63704dcb6b982a406d83dd6ebe` |
| LabVaultService.Phase2.cs | `80157f38fe4f3a07bc4b13382cae9c263ea34b34` |
| LabVaultService.cs | `f9be60518f97f155c433a492f1a05c9927146346` |
| LabVaultModels.cs | `92ac110fff5fd3b6f70a5bfa88e5f4947efaaab5` |
| SecureVaultModels.cs | `c44713f69a088aad8f0fb6a898c48ee75ca343f3` |
| SecureVaultLabBackend.cs | `b476b69788b8ff429198754f6d209d1d64f0c3e6` |
| SecureVaultService.cs | `c57c8c707068c2ff5a7367e67a0b5753301a6114` |
| SecureVaultViewModel.cs | `9bde85f72cd03bc0fbd9dd5418a85c70aa45e001` |
| SecureVaultCenterPage.xaml.cs | `c19e103f2a92c8a8e0e633a71470bcb15fcb8c8f` |

패치 후 같은 순서의 블롭과 새 파일:

| 파일 | 블롭 |
| --- | --- |
| LabRecoverySlots.cs | `1907417f078a5f83b7db192ebb31955f1b9837a7` |
| LabVaultService.Phase2.cs | `e5417c03e5ea074bd6c5bebf190f3458c5548940` |
| LabVaultService.cs | `6646fb655a4065b35c24f50307fddd25c0fddec2` |
| LabVaultModels.cs | `b2620cc47c048a8a0f358c830f3b42707d75e32c` |
| SecureVaultModels.cs | `a1e672d14626be8be1e726638adc998554aafeab` |
| SecureVaultLabBackend.cs | `25647417b214c6e1925fc0ad23d8a7bd43d1190f` |
| SecureVaultService.cs | `31eec71f1e3986668cb0821a383a7e2fa683ca91` |
| SecureVaultViewModel.cs | `94ce5710b0cb4c10c139afea3a86971c03926813` |
| SecureVaultCenterPage.xaml.cs | `7e643235be65ac0e03feac1fb31fb53ac1992615` |
| LabRecoveryReissue.cs | `aa6d95f03707c883348a06ce2bdc0b7694d5a83c` |

SHA-256 목록은 `evidence/file-hashes.txt`다.

## 결함과 미실행

기존 제품 시험 `VaultV4IntegrationTests.Phase2_legacy_password_change_blocked_and_readonly_unlock`은 패치를 적용하면 535행에서 실패한다. 메시지는 `즉시 재발급은 비활성화되었습니다. 준비, 보관 확인, 게시 순서를 사용하세요.`다. 제품 시험 파일은 수정하지 않았다. 이 실패는 우회 경로를 닫은 결과이며, 통합 전에 GPT가 시험을 새 순서에 맞게 판정해야 한다.

실행하지 않은 항목:

- WinUI 대화 상자의 클릭, 체크 해제, 닫기. App x64 컴파일만 통과했다.
- WO13, WO15, WO16 제품 스위트.
- 실제 사용자 금고와 과거 금고 잠금 해제.
- R08과 G02를 함께 적용한 트리에서 후보 23건 전체. 결합 트리에서는 SecurityLab 빌드와 성공 게시 스모크 1건만 실행했다.
- `Unknown` 주입이 바이트를 바꾸지 않고 예외만 던지는 경우. 그 경우 읽기 검증이 되면 `CommittedNeedsReview`다. 바이트를 망가뜨린 `Unknown` 시험은 실행했고 `OutcomeUncertain`이었다.
- 문자열로 남은 제안 코드의 완전 소거. 사전 이미지와 staged 바이트는 지운다. 관리 문자열은 보장하지 않는다.

해결하지 못한 제품 결함으로 남긴 것은 위의 기존 통합 시험 불일치다. 후보 시험 자체의 실패는 없다.

## 데이터 위험

성공한 게시는 이전 코드를 무효화한다. `.previous`는 이전 바이트를 남기지만 라이브 저장소로 복원하지 않는다. 게시 전 실패는 라이브 바이트를 유지한다. 검증된 교체 뒤의 감사, 갱신, 프로세스 종료는 새 코드를 유효로 둔다. 결과를 확인할 수 없으면 성공을 반환하지 않고 자동 복구하지 않는다.
