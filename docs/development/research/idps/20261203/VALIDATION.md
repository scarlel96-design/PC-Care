# GPT-IDPS-R01 — 검증 및 후속 실행 계약 (제안)
제품 승인 아님. 모든 아래 시험 NOT RUN. 합성 파일/토큰/가짜 로컬 서비스와 격리 VM만 사용한다. 외부 인터넷, 사용자 개인 파일, 실계정, 진짜 인증 자료를 시험에서 사용하지 않는다. 검증된 VM checkpoint와 복구 매체로 먼저 복구 시험을 한다. 현재 제품 회귀를 약화하거나 AV3 gate를 열지 않는다.

## Windows 기능 활용
| 기능 | 사용 후보 | 전제/한계 |
|---|---|---|
| Defender AV / ASR / CFA / Network Protection | 보안 상태 읽기, 제공 정책과 충돌 확인, 승인된 항목 Audit 후 단계 적용 | SKU·Defender active/passive·클라우드/정책 소유자·규칙 요구 확인; CFA 쓰기만; ASR 특정 행위; Network Protection 목적지 |
| WDAC/AppLocker/Smart App Control | 기존 정책 관찰; 선택적 승인된 Audit; AppId tag 연구 | App Control feature table; Win10 20H1+ AppId, Win11; 에디션·관리 방식별 차이; SAC 활성화/재설치 조건 미검증; 서명만 신뢰 금지 |
| WFP/Firewall | 소유 규칙만 관리, 단순 ALE 연결 정책은 사용자 모드 관리 API | 관리자/ACL, 충돌 및 연결/IPv4/IPv6/QUIC/VPN 확인; 동적 규칙 수명주기; payload DLP 아님 |
| ETW/Sysmon/Event Log | 최소 이벤트 구독, 손실/권한/수명/시간·PID 재사용 검사 | 기존 ETW 재사용; Sysmon Win11/Server2025 선택적, 기존 standalone 공존 불가; SACL 필요 감사 이벤트는 대상/권한/감사 정책 조건; 읽기 이벤트 전체 포괄 안 됨 |
| DPAPI/DPAPI-NG/CNG/Credential Manager | PC-Care 자체 비밀과 앱 공식 지원 상태 | 동일 SID DPAPI 한계; NG principal 조건; TPM 비내보내기 키는 앱/하드웨어 지원 필요; 사용 중 서명 권한은 별도 |
| Credential Guard/LSA protection/PPL | 상태 관찰, 중복 ASR 확인 | Credential Guard Kerberos/NTLM 범위, Windows Vault 전체 아님; domain/hardware/edition 확인. PPL은 ELAM/특수 서명 조건, 일반 서비스 적용 불가 |
| VBS/HVCI/TPM/Secure Boot/BitLocker | 지원/활성/복구 키 보유 상태 확인 | 가상화·UEFI·드라이버·SKU 호환, 복구키 미검증 자동 활성 금지; BitLocker 잠금 해제 후 평문 보호 아님 |
| AppContainer/Win32 isolation/Hyper-V/Windows Sandbox | 격리 가능한 앱/불신 코드 선택적 기능 | AppContainer 앱 통합/권한, Win32 isolation Win11 24H2+; Sandbox Home 불가, VM/메모리/가상화; 기존 브라우저 자동 래핑 금지 |
| CFG/ACG/CIG/Process mitigation | PC-Care 자체 프로세스 및 공급자 지원 정책 후보 | 지원 OS/mitigation별 제한, 브라우저 JIT·plug-in·GPU·안티치트 영향; 임의 실행 중 프로세스 보호 범용 API 아님 |
| Minifilter/Ob callbacks | 고급 연구 보류 | kernel code/서명·Microsoft signing/altitude/HLK/Verifier·HVCI·anti-cheat·업데이트·BSOD/원복; 신규 자체 개발 기본 제외 |
| SetWindowDisplayAffinity | 자체 창만 선택적 | 캡처 경로에 제한, DRM 아님; 타사 화면 보호 주장 금지 |
각 제품 지원 SKU/버전 조합별 실제 테스트 필요. 외부 라이선스/서명 확인 전에 설치 금지. 출처 W01~W10.

## 보호 계약
1. Inventory: 경로와 앱의 신원 메타데이터만 수집한다. 타사 비밀값·실제 클립보드·본문·키·메모리 덤프·패킷 payload를 수집하지 않는다.
2. Sensor: source_id, boot_id, process_birth, pid, target_class, timestamp, coverage, loss, observation_type, evidence_version을 기록한다. 손실·권한 오류·센서 중단을 NORMAL로 표시하지 않는다. Windows 빌드별 스키마 차이를 구분한다.
3. Policy: 독립 정책 버전 및 만료 시간; 외부 정책은 읽기만 한다. 서명·게시자·경로 하나만으로 신뢰하지 않는다. 정당한 설치·업데이트·경로 쓰기 권한·파일 identity·권한·대상 범주를 재검증한다.
4. Action: OBSERVE / PROPOSE / AUTHORIZE / EXECUTE / VERIFY / COMMIT / ROLLBACK / MANUAL_REVIEW. 자동 조치는 기존 사용자 승인 계약 내의 저위험·가역·좁은 범위만 허용한다. 승인 없는 종료/격리/삭제/시스템 보안 설정/세션 폐기 금지. 조치 직전 PID 생성시간과 파일 identity 확인. 손실/만료/충돌 시 승인 불가.
5. Recovery: 자체 규칙 ID/세대와 이전 상태를 기록한다. 동시 변경 충돌 시 다른 소유자 정책을 덮어쓰지 않는다. 시작/종료/전원 중단 후 복구 상태를 재검증한다. 외부 정책에 영향을 주는 광역 원복은 금지한다. 데이터 보존과 통신 복구에 별도 조건을 둔다.
6. Health: OBSERVING / PROTECTING_SCOPED / DEGRADED / BLOCKED / RECOVERY_REQUIRED. 실제 보장 범위와 관측 실패를 UI에서 표시한다. 서비스 장애에서 영구 무통보 비활성 금지. 비밀값을 오류 메시지나 진단 ZIP에 포함하지 않는다.
7. Supply: 발행자 인증과 해시를 분리한다. 버전/출처/commit/태그/lock/SBOM/notice/서명/취약점/업데이트 정책/원복 증거를 기록한다. 검증되지 않은 다운로드/업스트림 설치 스크립트 실행 금지.

## 시험 매트릭스 및 출시 게이트
| ID | 시험 | 합격 조건 초안 |
|---|---|---|
| V01 | inventory: 등록 설치, custom path, 업데이트, 다중 SID, 재분석 지점·하드링크·ACL | 범위 내 합성 앱 발견; 미확인 앱 UNKNOWN; 비밀 값·경로 외부 전송 0; 경계 이탈 0 |
| V02 | 센서 시작·권한 거부·이벤트 누락·버퍼 포화·PID 재사용·시간 역행 | 손실 명시; stale attribution 조치 0; 오류와 정상 구분 |
| V03 | 다른 SID / 같은 SID 파일 읽기, 매핑 및 열린 핸들 | 각각 지원 범위 기록; 관찰을 차단으로 표시하지 않음; 합성 파일 무결성 유지 |
| V04 | 합성 프로세스 접근/정상 JIT·디버깅/인젝션 모의 | 탐지/차단 분리; 사전 허용 정상 행위 차단 0 in test; 실제 누락과 latency 보고 |
| V05 | 로컬 테스트 서버의 synthetic token/device proof/만료/취소 | 서버 지원/미지원 별도; 외부 재사용과 호스트 내 사용 분리; 기존 브라우저 상태 유지 |
| V06 | synthetic exfil test via local destination, TLS/QUIC/IPv4/IPv6/VPN | 목적지 block과 내용 DLP 구분; 전송된 양 및 조치 지연; 다른 정상 통신 유지 |
| V07 | Defender/GPO/MDM/Firewall 정책 충돌·타사 AV active/passive | 외부 정책 변경 0; 지원 불가면 BLOCKED; 소유 규칙만 적용 |
| V08 | 서비스 중단·정책 변조·권한 상승·관리자 거부·복구 | 표준 사용자 임의 명령 0; DEGRADED 표시; 원복 확인; admin 전면 저항 주장 금지 |
| V09 | 업데이트 실패/버전 역행/서명 실패/의존성 변조 | 인증 실패 차단, 기존 설정/파일 보존, 검증된 rollback |
| V10 | 재부팅/비정상 종료/동시 정책 변경/네트워크 장애 | 재부팅 전후 자기 규칙 대조; 외부 규칙 변경 0; 데이터 유실 0 |
| V11 | 호환: browser login/sync/extensions/devtools, AI, Git, Codex, VS/VS Code, Android, WSL/Docker/VM, games/anti-cheat, GPU/LLM, VPN/remote, backup, Defender/third-party, Windows Update | 필수 workflow 완주; 강제 로그아웃/정상 데이터 손실/필수 접근 차단 0 in suite; 복구 기능 실행 가능 |
| V12 | 성능 A/B 동일 OS/빌드/하드웨어/워크로드 | CPU, RSS/commit, disk bytes/IOPS, P50/P95/P99 access latency, boot, browser, FPS/1% low/frame-time, build, network/GPU; 반복/분산/손실률 보고; 예산은 baseline 측정 후 합의 |
| V13 | 공급망·라이선스·서명·재현 빌드·독립 검수 | pin/notice/SBOM/CVE/version/署名 증거; 치명적 미해결·권한 초과·서명 실패·필수 호환 문제 veto |
| V14 | privacy diagnostic export and logs | synthetic secret sentinel string 0; retention cap; metadata redaction; no raw command line/env/body/session tokens/clipboard/packet content |
| V15 | 기존 WO30 및 AV3 회귀 | 기존 필수 suite, Windows qualified owner 검증, 6 flags false; 제품 출시 별도 승인 |
오탐/미탐은 테스트 모집단/정답/표본수/신뢰구간과 함께 기록한다. 실제 측정 전 0% 오탐, 성능 숫자, 보안 보장 주장 금지. 초기 게이트는 중요 데이터 유실 0, 미승인 변경 0, 정상 필수 workflow 차단 0 in tested set, 정책 원복 불일치 0, 비밀 로그 노출 0. 나머지 허용 임계값은 baseline에 근거해 사전 고정한다.
관찰 모드 → 제한적 차단(명시적 보호 범위 및 복구 수단, 승인) → 정식 보호(필수 실측/독립 감사/사용자 승인). 기존 제품 Phase 1 NO-GO/HOLD 유지. 연구 통과는 제품 출시 승인이 아니다.

## 작업 분할
GPT-IDPS-R02 후보별 최신 pin, license·CVE·서명·CI/시험·운영 실증 근거 보완. GPT-IDPS-R03 호출 그래프와 데이터 경계 및 정책 충돌 계약/fixture 설계. GPT-IDPS-R04 별도 Deep Research 결과가 있을 때 독립 대조 (현재 읽지 않음). GPT-IDPS-R05 격리 VM 실행 계획과 독립 증거 심사. 실제 구현은 별도 사용자 승인 및 기존 제품 소유권 계약 이후만. Windows 적격 작업자에 V01–V15 중 실행 필수 부분만 배정. 이 작업 ID는 기존 WO30 queue를 변경하지 않는다.
