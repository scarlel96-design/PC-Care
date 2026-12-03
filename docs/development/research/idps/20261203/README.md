# GPT-IDPS-R01 — 독립 연구 종합 보고서
기준일 2026-12-03 (KST). 담당 GPT. 상태 PARTIAL / 연구 후보 PROPOSED / 제품 NO-GO / 통합 HOLD.
이 연구는 별도 Deep Research 결과를 읽거나 채택 근거로 사용하지 않았다. Codex 사용 0. 실제 빌드·설치·운영체제 설정 변경·공격 모의·제품 변경 0. 모든 성능과 제품 동작은 NOT TESTED. 공개 자료와 지정 소스의 정적 검토만 수행했다.

## 1. 결론
우선 후보 H(단계형 혼합): 기존 PC-Care 계약 + OS 보안 엔진 + 브라우저 자체 암호화/원격 토큰 결속 + 제한적 로컬 행위 상관 + 필요 시 기존 WFP 정책. 처음에는 기존 TraceEvent/Windows Event Log만 재사용한다. 내장 Sysmon은 지원 빌드 및 정책 소유권을 확인한 후 선택한다. 신규 드라이버, 상시 클라우드, TLS 중간자 복호화, 별도 백신, 전역 브라우저 후킹, 자격 증명 추출·수집은 기본 제외한다.
일반 사용자 권한에서 이미 실행 중인 악성 프로그램의 임의 파일 읽기를 투명하게 모두 차단하는 Windows 사용자 모드 범용 API는 확인하지 못했다. 읽기 접근 통제와 네트워크 목적지 통제와 데이터 내용 통제는 다른 보안 기능이다. 탐지 후 대응은 이미 전송된 바이트를 되돌리지 못한다.
위험을 감수하지 않고 부족한 보안 범위를 해결하는 방식은 불신 코드의 실행 경계 강화, 별도 SID/격리, 잠긴 금고, 앱 제공 암호화, 하드웨어 키, 서버 측 결속·취소의 조합이다. 편의성을 유지하면서 모든 임의 앱에 이 경계를 강제할 수는 없다. 범용 읽기 차단이 필수라면 별도 서명된 미니필터/격리 엔진에 대한 도입 결정을 독립적으로 검증해야 한다.
추천은 연구 우선순위이며 채택 확정이 아니다. [후보 원장](CANDIDATES.md), [검증 계약](VALIDATION.md), [출처 원장](SOURCES.md) 참조.

## 2. 저장소 기준선과 재사용
실시간 GitHub branch/PR 조회 결과: main 5e0875e06e617841d0f8854a2151d169cbbffb65, 제품 f1d4e7a4872aca8d1114183840441d687a8b5c5e, QA e61db33834770e42940f39ccb6c1714944925c0c, 문서 aba4a06e6cf328b159b1ebca867e2b732aacc0e9. PR #1–5 모두 draft. 개발 원장과 일치. WO30 02/06/10 PARTIAL, COD-WO30-B PENDING. 역사적 시험 1445 PASS/0 FAIL/111 SKIP, SecurityLab 36 PASS, 독립 QA 344 PASS는 재실행하지 않았다.
AGENTS, START_HERE, CURRENT_STATE, STATE, WORK_QUEUE, DEVELOPMENT_RULES, ARCHITECTURE_AND_ROADMAP, WO30_WORK_ORDER, WORK_RECORD_TEMPLATE, DECISIONS, chat-history index를 확인했다. 채팅 원문 전체 재검토는 미실시. 기존 결정은 복원 문서와 현재 원장을 근거로 사용했다. 제품 tree 3284 entries, truncated=false. 최상위 LICENSE/COPYING/NOTICE 미확인. 공개 저장소라는 사실만으로 자체 라이선스나 GPL 호환을 추정하지 않는다.
| 기존 항목 | 실제 확인 범위 | 재사용 방식 | 금지/제한 |
|---|---|---|---|
| EtwCollector.cs | L39–86 프로필, 권한, 손실, PID 생성시각, 디스크 I/O 수집 | 이벤트 버퍼, 손실 계측, ProcessIdentityRegistry 계약 | 디스크 I/O 양은 파일 읽기 보안 증거가 아니다. 장기 세션 별도 시험 |
| Directory.Packages.props | TraceEvent 3.2.8, EventTracing.Processing.All 1.12.10, CsWin32 0.3.358, WindowsAppSDK 2.2.0, Sqlite 10.0.10, ProtectedData 10.0.10, Pipes.AccessControl 5.0.0, Hosting.WindowsServices 10.0.10, Argon2 1.3.1 | 신규 라이브러리 전 기존 기능 검토 | 실제 restore, 전이 의존성 감사 미실시 |
| Rust Core / RepairHelper Cargo.toml | windows 0.62, Core ETW/EventLog/Cryptography/Services, serde, tokio, sha2; Helper Win32 Security/Threading | 필요 시 기존 어댑터 및 구조화 JSONL 계약 | 제품 권한 및 IPC 확대 금지 |
| AegisAclHardening.cs | 관리자/SYSTEM ACL; 예외 무시 best-effort | 자체 디렉터리 보호 설계 참고 | 적용 성공을 검증하지 않으므로 신규 보안 게이트로 직접 사용 금지 |
| AegisTrustPolicy.cs | L12–16 AllowRelaxedMirrorTrust() => true; ShouldEnterSafeMode(...) => false | 기존 복구 경로와 분리하고 후속 호출 관계 감사 | 새 정책/권한 승인 신뢰 루트로 사용 금지. 실제 우회/제품 취약점 재현 미실시 |
| AegisWatchdogWorker.cs | 1시간 루프, 예외 무시 | 서비스 복구 수명주기 참고 | 상시 보호 상태 보증 아님. 자체 센서/정책 상태 별도 표시 |
| AstraVaultHostService.cs | legacy SecureVaultService 래핑, 상태 매핑 | 선택적 금고 저장/잠금 상태 | AV3 생산 쓰기·마이그레이션·자동 데이터 이동 금지 |
| Av3WriterAccessGate.cs / ASTRA_VAULT_PHASE_STATUS | 생산 차단·harness 경계 | fail-closed 계약 원칙 | 6개 플래그 false 유지 |
| SecureDeletePreflight.cs | 재분석 지점, 하드링크, 특별 파일, 권한, File ID, ADS, 배타 열기 검사 | 파일 ID/볼륨/경로 검증 원리 | 삭제/배타 ReadWrite 검사 자체를 상시 탐색에 재사용하지 않음 |
| ASTRA_SENTINEL_AI_POLICY_CONTRACT | AI 신뢰 루트 금지, 평문/키 접근 금지 | 결정론적 규칙만 조치 승인 | LLM 의견만으로 실행 금지 |
| 기존 recovery/evidence | ARCHITECTURE_AND_ROADMAP의 설계, 기존 WO30 03/04/05 문서 | EvidenceCoverage/expiry, target identity, authorization, journal, rollback 계약 | 제안 계약과 실제 코드 구현 혼동 금지 |
Secure Delete는 기존 삭제 기능이다. IDPS는 보안 사고 대응을 이유로 사용자 파일·브라우저 쿠키·키를 자동 삭제하지 않는다.
기존 Aegis의 세 정적 관찰을 RISK-P01~03으로 등록한다. 직접 취약점 확정이 아니다. 호출 그래프, 실패 상태 전달, ACL 실제 적용, 실행권한 시험 전에는 신규 보호 서비스에 이 신뢰/ACL/복구 경로를 확장하지 않는다.

## 3. 보호 대상과 핵심 경계
| 데이터 | 저장 상태 보호 | 사용 중 보호 | 원격 계정 |
|---|---|---|---|
| Chromium 쿠키/세션 | 앱 제공 App-Bound Encryption(지원 브라우저/형식/설치 상태만), BitLocker | 실행제어/격리/행위 탐지, 임의 프로세스 읽기 보장 없음 | DBSC 지원 웹서비스의 외부 장치 재사용 감소 |
| 비밀번호/자동완성/결제/브라우저 프로필 | 제품별 실제 암호화 확인; Firefox Primary Password는 저장 로그인 한정 | 열린 브라우저·확장 악용 별도 위험 | MFA/passkey는 신규 인증, 이미 발급된 쿠키는 별도 |
| Local/Session Storage, IndexedDB, 캐시, 확장 데이터 | 데이터 형식 임의 수정 금지, 메타데이터 분류, 잠긴 금고는 사용자 문서만 | 일반 평문 저장소에 범용 동일 SID 읽기 차단 없음 | 서비스 서버 정책 필요 |
| ChatGPT/Claude/Gemini/Copilot/Codex 웹 | 브라우저 보호 적용 범위만 상속 | 정상 브라우저의 직접 사용·악성 확장 별도 위험 | 원격 대화 및 파일은 PC-Care 통제 밖 |
| Electron/네이티브 AI | 앱별 보호 확인, Electron safeStorage는 Windows DPAPI로 동일 사용자 보호 한계 | 앱 공급업체와 OS 경계 필요 | DBSC/DPoP 적용 여부 서비스별 미확인 |
| 로컬 LLM, 대화·첨부·캐시 | 설치/프로필 메타데이터, 저장 문서 선택적 금고 | 추론 중 RAM/VRAM 평문 보호 한계 | 서버 동기화 있으면 별도 |
| Git/API/클라우드 토큰, 환경변수 | GCM/공식 credential store 상태 확인, 앱이 지원하는 secret storage, 단기 최소 권한 토큰 | 환경변수/프로세스 메모리/동일 사용자 토큰 사용 보장 불가 | 제공자별 revoke/rotation, scoped tokens |
| SSH/인증서/passkey/개인 키 | CNG TPM 비내보내기 키, 하드웨어 FIDO2, 앱 지원 여부 | 키 추출 제한과 서명 오용은 다름 | 서버 지원/취소/인증 조건 |
| Windows Credential Manager/비밀번호 관리자/지갑/VPN/원격접속 | DPAPI/벤더 vault/별도 잠금/BitLocker | 잠금 해제·동일 사용자·허용 앱 악용 위험 | 제공자 측 세션/키 조치 |
| 금융/개인/중요 문서, 복구 코드 | AstraVault 기존 지원 경로, BitLocker, 백업, 선택적 다른 SID | CFA 쓰기 제한, 읽기는 별도 경계 | 동기화·백업 사업자 권한 |
| 클립보드/화면/키 입력 | 원칙상 영구 저장 회피 | 임의 앱 전역 차단 불가, PC-Care 자체 창 기능은 제한적 | Purview 관리 범위 등 외부 솔루션 별도 |
보호 범위는 데이터 저장 위치, 토큰 소유자, 앱 지원 상태, 원격 서비스 기능에 따라 달라진다. 보호 제품은 세션 비밀·인증 토큰·환경변수 값·메모리 덤프·클립보드 내용을 수집하지 않는다.

## 4. 위협 매트릭스
P=조건부 예방/차단, D=관찰/탐지, L=피해 제한, N=기본 구조에서 불가, U=미검증. P는 모든 공격의 차단 보장이 아니다.
| 위협 | Windows/브라우저 재사용 | PC-Care 추가 역할 | 잔존 위험 |
|---|---|---|---|
| Infostealer/Trojan/RAT | AV/ASR/App Control P, App-Bound 일부 P | D: 파일·프로세스·통신 상관, L: 좁은 범위 조치 | 첫 읽기·전송과 허용 앱 오용 |
| 비인가 파일 읽기 | DACL 다른 SID P; AppContainer 격리된 앱 P | SACL/ETW D (지원·권한·손실 범위) | 동일 SID 전체 읽기 P=N |
| 비인가 메모리/handle/DLL/injection | ASR 특정 공격 P, VBS/LSA, 앱 자체 mitigation P | Sysmon/ETW D | 범용 외부 앱 핸들 실시간 차단 N |
| 쿠키/세션/토큰 | ABE P 일부, DBSC/DPoP L 일부 | 브라우저 능력 확인, 알림/회전 가이드 | 서버 미지원, 로컬 세션 악용 |
| 악성 확장/신뢰 앱 | 브라우저 정책/WDAC P 일부 | 설치/업데이트 관찰 D | 승인된 앱·확장 행위는 신뢰 보장 아님 |
| 키로깅/화면/클립보드 | 앱 격리/PPL 제한적 P | PC-Care 자체 화면만 제한, D 제한 | 동일 desktop 평문 N |
| 랜섬웨어 | Defender CFA 쓰기 P | 기존 금고·백업·복구 L | 허용 앱, 저장소 손상 |
| C2/외부 유출 | WFP/Firewall/Network Protection 목적지 P | 범위·시간 제한 대응 L | 정상 HTTPS/QUIC/허용 프로세스 내용 N |
| 권한 상승/BYOVD | UAC/패치/HVCI/blocklist/WDAC P | 보안 상태·정책 변조 D | 관리자 정책 변경/제로데이 |
| 서비스 종료/변조 | 서비스 SID/ACL/PPL 적용 범위 P 일부 | watchdog/health/sequence D, 복구 L | admin/SYSTEM 완전 저항 N |
| 공급망 | 발행자 인증/해시/lock/SBOM P 일부 | 증거·버전 고정·롤백 L | 서명된 공급망 공격, 취약한 정상 코드 |
| 펌웨어/하이퍼바이저 침해 | Secure Boot/TPM 측정/격리 P 일부 | 외부 독립 검증 권고 | 장악된 호스트 보고 불신 |
MITRE T1539, T1555 및 DET0509/DET0430; ASEC Vidar 보고서가 파일·쿠키·자동완성·결제 표적을 교차 확인한다.

### 공격자 권한별 한계
| 권한 | 예방/실시간 차단 | 탐지 | 자격 증명 보호 | 원격 재사용 | 피해 제한/복구 |
|---|---|---|---|---|---|
| 다른 일반 사용자 SID | DACL·격리 조건부 | 로그 D | 계정별 DPAPI/키 보호 | 서비스 결속만 | 별도 SID/잠금 금고, 백업 |
| 동일 사용자 SID | 실행제어·격리된 불신 앱, 일부 ABE | ETW/Sysmon/감사 D | DPAPI만으로 부족; 잠금 금고/TPM | DBSC/DPoP 조건부 | 탐지 후 좁은 대응, 노출 후 회전 |
| 관리자 | 서명 정책/HVCI/보안 기능으로 상승 비용 증가 | 변조 D 제한 | 브라우저/평문 보호 취약 | 장치 밖 재사용 제한 가능 | 별도 기기에서 revoke, 복구 검증 |
| SYSTEM | VBS 격리·비내보내기 키 일부 | 호스트 보고 불신 | 모든 앱 평문 보호 불가 | 키 결속만 조건부 | 신뢰된 외부 환경 재설치/회전 |
| 커널 | VBS/TPM 독립 경계 일부 | 로컬 D 신뢰 저하 | 일반 프로세스·파일 평문 불신 | 원격 검증 독립성에 의존 | 외부 복구 |
| 하이퍼바이저 | OS 측 강제 통제 불신 | 독립 증거만 | 외부 키/독립 hardware 조건부 | 서버 결속/폐기만 | 신뢰 재확립 |
| 펌웨어 | Secure Boot/Measured Boot 예방적; 이미 장악된 상태 불신 | 외부 attestation 필요 | 전면 보호 주장 금지 | 독립 서버·보안 키 조건부 | 깨끗한 별도 장치, 공급업체 복구 |
원격 세션 폐기는 외부에서 수행하는 것이 안전하다. PC-Care가 타사 계정 전체의 세션을 자동 폐기할 수 있다고 주장하지 않는다.

## 5. 대안 구조
A 네이티브: Defender/ASR/Firewall/BitLocker/브라우저 + 상태 관리. 비용 낮음, 읽기 방어 공백.
B 외부 엔진: A + Fibratus 또는 Kestrel/Wazuh 단일 센서. 탐지 범위 확장 가능, 중복 ETW·권한 서비스·서버·공급망 증가.
C 최소 의존성: 기존 TraceEvent/Windows 로그 + Defender, 정책 변경 없이 관찰. 비용 최저, 직접 차단 제한.
D 고도 자동: A + 로컬 정책 오케스트레이터 + 신원 카탈로그 + 범위 제한 WFP. 고급 판단·복구 복잡도, 오탐 검증 필요.
E 신규 드라이버 없음: C+D 일부, 기존 Windows 드라이버만 사용. WFP 관리 API로 단순 연결 정책 가능. 범용 읽기/handle 차단 불가.
F 검증된 외부 드라이버: Sandboxie 또는 검증된 상용 엔진의 격리. 기능/서명/재배포/안티치트 gate 필수. unboxed 앱 보호 아님.
G 하드웨어 중심: TPM/VBS/HVCI/BitLocker + 서비스 결속, 키 노출 감소. 활성 평문/동일 사용자 한계.
H 혼합 단계형: C에서 시작 → A/G 가용 상태 및 정책 승인 → D의 제한 조치 → F는 선택적 고보안 프로필에서 별도 결정. 권장 연구 후보. 기본 모드에서 외부 상시 보안 서비스 0, 신규 커널 드라이버 0 목표. 성능 검증 전 수치 보장 없음.
데이터 흐름: Windows/앱 보안 상태 + 메타데이터 → 읽기 전용 사용자 모드 inventory → 최소권한 센서 → 제한 큐 → 결정론적 상관 → 독립 authorization → 기존 recovery 계약 기반 권한 분리 executor → 자체 정책/증거 검증 → UI. 비밀과 원격 제어 인터페이스를 흐름에서 제외한다. 외부 관리 정책은 읽기만 하며 변경 권한이 없으면 BLOCKED.
권한 경계: 표준 사용자 UI/inventory; 필요한 Windows 서비스 SID에만 읽기 권한 및 좁은 정책 ACL; 상승 작업은 좁은 명령 스키마 및 현재 대상 재검증. 별도 서비스 계정이 필요하다면 SYSTEM 전체 권한보다 낮은 권한부터 검토한다. IPC 요청에서 경로/명령을 임의 실행하지 않는다.
대상 제품 지원 Windows 버전·에디션은 최종 출시 범위에 맞춰 검증한다. 문서상 기능 제공은 현재 PC의 지원과 활성화를 의미하지 않는다.

## 6. 자동화·호환성
설치 탐색: 패키지/등록 설치/공식 등록 정보, 실행 프로세스 이미지 신원, 사용자 프로필 메타데이터, 앱 공급자 문서 기반 버전별 카탈로그. 사용자 지정 경로는 실제 등록/실행 증거로 발견하고 미지원 상태를 표시한다. 재분석 지점 추적, 전 디스크 콘텐츠 검사, 비밀 DB 파싱, 환경변수 값 수집은 기본 금지. 알려지지 않은 앱은 자동으로 신뢰하지 않는다.
정책 키: 앱 제품·실제 파일 ID·볼륨·서명 검증 결과·버전·설치 위치 쓰기 권한·실행 사용자·프로세스 생성 시각·대상 범주·정책 버전·TTL·증거 완전성. 서명만 허용 기준으로 쓰지 않는다. 업데이트는 카탈로그 재평가, 진행 중인 조치는 만료/재검증, 알 수 없으면 관찰로 전환하고 명확히 표시한다.
정책 작성 전 기존 GPO/MDM/Defender/Firewall/Sysmon 상태를 읽는다. 다른 관리자/제품 소유 정책을 덮어쓰지 않는다. 자체 규칙 이름공간과 이전 상태/변경세대/검증 및 rollback 기록 사용. 동적 WFP 객체는 세션 종료 때 제거되어 보호가 약화될 수 있다. 안전 복구와 보안 상태 DEGRADED 표시를 동시에 요구한다. 무조건 영구 차단/전역 fail-closed로 PC 사용을 막지 않는다. 지속 규칙은 원복 가능성 확인 전 금지.
브라우저 로그인/동기화/확장/다운로드/개발자도구 유지. Steam, 게임/안티치트, VS/VS Code, Codex, Git, WSL, Docker, VM, Android, 컴파일, GPU/LLM, VPN, 원격접속, 백신, 백업/동기화, Windows Update 각각 검증. 수동 샌드박스·프로필 이동·전역 허용목록·강제 로그아웃 없음. 새 드라이버나 DLL 후킹은 게임/브라우저에 큰 호환 위험으로 기본 제외.
자원: 기존 ETW 수집기 버퍼와 손실 계측 재사용 후보. 낮은 이벤트율의 이벤트 구동, 배치·정해진 저장 상한·개인정보 없는 순환 기록·백프레셔; 센서 실패와 정상 상태 분리. 유휴 CPU/RAM, 파일 I/O 지연, 시작/부팅, 브라우저, FPS 1% low/프레임타임, 빌드, 네트워크, GPU 성능 모두 실제 미측정. 검증 계획에서 사전 합의한 절대/상대 예산과 동일 기준선 대조.

## 7. 신규 개발 및 비용
신규 대형 엔진 0 목표. 소규모 inventory/capability adapter, event normalization and health, signed versioned catalog, evidence correlation, policy owner/diff/transaction adapter, consent/authorization integration, privacy-safe local status/UX. 기존 SQLite/JSONL/TraceEvent/.NET/Rust 및 ACL/복구 계약 우선. 신규 사용자 모드 모듈 추정 5~7개는 논리 책임 수이며 코드량/기간/비용 실측이 아니다. H의 초기 단계는 C 수준 저~중 복잡도, 제한 차단은 중~높음, F는 높음. 과금·토큰 절감률을 숫자로 추정하지 않는다.
GPT: 문헌·라이선스·고정 SHA 감사, 인터페이스 계약, 합성 fixture/정책 판정표, 독립 감사, 코드 diff/로그 리뷰, 작업지시서 및 원장. Codex 또는 적격 Windows 작업자: 실제 환경 빌드, 서명/권한/UAC/driver qualification, 격리 VM 실행/계측, 승인된 코드 변경. 반복 조사는 출처 ID와 판정 근거로 재사용. 작업당 소유권/경로/기준 SHA/합격 조건을 고정한다.

## 8. 미해결 및 다음 연구
R02: 모든 외부 후보 release/commit/SECURITY/CVE/라이선스 원문·의존성 SBOM·서명 검증 심화. Codeberg는 robots 차단, GitLab 결과로 적격 후보 확정 못함. 지역 자료는 한국 ASEC, 일본 Yamato/Dokan, 중국 ByteDance, 유럽 WithSecure 및 Cryptomator 후보까지 확인했으나 다국어 전수/논문/콘퍼런스 실증 자료는 미완료. R03: 기존 PC-Care 정확한 소스 호출 그래프/서비스 IPC/정책 권한 검토. R04: 독립 문헌 두 연구의 차이 대조 후에만 통합 후보 승인 검토. R05: 적격 Windows VM 검증. 순서는 제안이고 기존 WO30 대기열과 분리.
PC-Care 라이선스 조건, 모든 후보 릴리스 바이너리 서명/감사/독립 벤치마크, 타사 AV 충돌, Chrome 파생 및 AI 앱별 저장 암호화/결속, 필수 Windows SKU, 메모리/읽기 탐지 신뢰성·전송 선행 여부, 관리자 정책 안전 복구는 미해결. 제품 코드는 수정하지 않았다.
