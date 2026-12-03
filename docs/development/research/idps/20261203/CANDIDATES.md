# 후보 평가 및 라이선스·공급망 원장
기준일 2026-12-03. 공개 GitHub API pushed_at은 실제 마지막 릴리스/커밋과 다를 수 있다. SHA와 릴리스 태그는 확인된 항목만 기재한다. 미검증을 안전 판정으로 해석하지 않는다. M=메타데이터, D=문서, S=고정 소스, R=upstream 시험 주장. 모두 실제 실행 미실시. 
## 외부 후보 30개
| 후보 | 저장소 | pushed_at (UTC date) | 라이선스 관찰 | 릴리스 | 근거 수준 | 원리·한계 | 통합 방식 | 판정 | 출처 | 채택 전 검증 |
|---|---|---|---|---|---|---|---|---|---|---|
| Fibratus | rabbitstack/fibratus | 2026-12-01 | Apache-2.0 file / API NOASSERTION | v3.1.1 2026-08-19 | S,D,M | ETW+rules/YARA; admin/SYSTEM; MSI; detector response not synchronous access control | rules/interface reference; separate sensor only if existing TraceEvent gap measured | 조건부 연구 | O01 | upstream license/dependency/advisory/signature/latency audit; secret collection disabled |
| Kestrel EDR | lawbyte/kestrel-edr | 2026-10-25 | Apache-2.0 metadata | README 1.1.7 RC; latest API 404 | S,D,M,R | Rust SYSTEM ETW/WFP/persistent rules; server/remote control; release candidate; admin disable out of scope | review narrow planner only, no full service or evidence copies | 보류 | O02 | independent review reports not checked; strict privacy, stable release, rollback, rule licenses |
| NoMoreCookies | AdvDebug/NoMoreCookies | 2026-08-25 archived | MIT metadata | 2.3 2023-11-16 | S,D,M | user-mode; upstream Secure Boot warning | exclude default; no hooking or weakening Secure Boot | 제외 | O03 | archived; lack modern qualification |
| Sandboxie Plus | sandboxie-plus/Sandboxie | 2026-12-02 | GPL-3.0 metadata + custom Plus/Business certificate | 1.19.1 2026-11-21 | D,M | sandboxed processes only; Privacy Mode blocks host reads, not unboxed apps; existing driver | optional containment of untrusted code; not default | 보류 | O04 | certificate terms, CVE fix, driver signature/HVCI/game, actual audit |
| Manara | PritrakSecurity/manara | 2026-08-19 | MIT file / open-core | latest release not checked | S,D,M | community agent MONITOR_ONLY; kernel source not proof of deployment; clipboard detect only; backend | classification architecture reference only | 보류 | O05 | young project created 2026-08-13; driver signing, TLS hardening, privacy, runtime tests |
| Portmaster | safing/portmaster | 2026-11-30 | GPL-3.0 metadata + driver GPL | latest not verified | D,M | WFP kernel driver, DNS and app network control; no payload classification | reference; Windows own firewall first | 기본 제외 | O06 | driver signature, conflict, GPL notices, network throughput |
| simplewall | henrypp/simplewall | 2026-11-29 | GPL-3.0 metadata | latest not verified | D,M | WFP management separate from Windows Firewall, network only | reference API behavior, no bundled engine | 참고 | O07 | review actual source, license, BFE ownership/rollback |
| Fort Firewall | tnodir/fort | 2026-12-03 | GPL-3.0 metadata | 3.21.6 2026-12-02 | M | Windows firewall; signature asset names observed, no verification | compare WFP integration only | 보류 | O07 | driver/control architecture and actual signature not verified |
| Harden Windows Security | HotCakeX/Harden-Windows-Security | 2026-12-02 | MIT metadata | HardenSystemSecurity-v1.0.108.0 2026-11-25 | D,M | Windows native policy configuration, not DLP sensor | official API patterns and policy review | 조건부 연구 | O08 | no wholesale config; pin license, individual policy and rollback |
| Wazuh | wazuh/wazuh | 2026-12-03 | NOASSERTION; component review | latest not verified | D,M | agent + server, Windows SACL who-data FIM and active response | rules/architecture reference, not local default | 참고 | O09 | server overhead, exact license, response false positives |
| osquery | osquery/osquery | 2026-12-03 | NOASSERTION | latest not verified | D,M | Windows inventory/NTFS journal; file changes not general read block | inventory query model reference | 참고 | O10 | existing inventory duplication, license and performance |
| Velociraptor | Velocidex/velociraptor | 2026-12-02 | NOASSERTION | latest not verified | D,M | DFIR collection privileged; sensitive artifact/RBAC risk | offline investigator optional, no resident agent | 기본 제외 | O10 | privacy, role boundary, license/collection audit |
| Hayabusa | Yamato-Security/hayabusa | 2026-12-03 | AGPL-3.0; rules DRL1.1 | release page checked; exact tag unpinned | D,M | Windows event log timeline/forensics, not inline block | isolated offline CLI independent review | 조건부 연구 | O11 | AGPL+rule notices, test and version pins |
| Chainsaw | WithSecureOpenSource/chainsaw | 2026-11-29 | GPL-3.0 metadata | latest not verified | D,M | Windows event/MFT artifact analysis with Sigma | offline comparison alternative to Hayabusa | 조건부 연구 | O11 | choose one not both; license/rule pins |
| Dokan | dokan-dev/dokany | 2026-12-03 | MIT/LGPL per site | latest not verified | D,M | user-mode filesystem plus kernel FSD; mounted FS not existing paths | reference only, AstraVault already exists | 기본 제외 | O12 | signed driver and component licenses |
| WinFsp | winfsp/winfsp | 2026-11-15 | GPLv3 FOSS exception, other terms | latest not verified | D,M | user-mode filesystem + FSD; mounted FS | not a global file access filter | 기본 제외 | O12 | exception applicability and binary signing |
| OpenEDR | ComodoSecurity/openedr | 2026-05-23 | NOASSERTION; separately licensed components | latest not verified | D,M | Windows endpoint MSI, separate licensed SDKs | no full integration | 보류 | O13 | redistribution, driver, actual release and maintenance proof |
| Elkeid | bytedance/Elkeid | 2026-11-12 | component licenses | latest not verified | D,M | cloud workload HIDS; Windows OSS feature not established | not desktop default | 보류 | O14 | Windows OSS support matrix and driver license |
| Git Credential Manager | git-ecosystem/git-credential-manager | 2026-12-01 | MIT file / API NOASSERTION | latest not verified | D,M | Windows Credential Manager via official Git helper; same-user risk remains | detect supported existing helper, never migrate tokens automatically | 조건부 연구 | O15 | provider support, existing setup and account consent |
| OpenDLP | ezarko/opendlp | 2014-05-15 | GPL-3.0 metadata | historical archive | D,M | legacy data-at-rest discovery | exclude | 제외 | O16 | unsupported modern Windows; no inline prevention |
| MyDLP | mydlp/mydlp | 2014-02-27 | GPL-3.0 metadata | historical | D,M | historical DLP; old endpoint source | exclude | 제외 | O16 | unsupported driver/modern Windows |
| YARA-X | VirusTotal/yara-x | 2026-12-03 | BSD-3-Clause metadata | latest not verified | M | Rust pattern scanner; not automatic containment | optional offline file rule scanner only if demonstrated need | 보류 | O17 | source/rule license/false-positive/AV duplication |
| YARA | VirusTotal/yara | 2026-11-24 | BSD-3-Clause metadata | latest not verified | M | pattern scanner, not DLP | alternative to YARA-X; no duplicate engines | 보류 | O17 | same as YARA-X |
| Sigma | SigmaHQ/sigma | 2026-12-02 | NOASSERTION; per-rule terms | latest not verified | M,D (via O11) | rule definitions require correct event mapping | selected rules only after licensing | 조건부 연구 | O17/O11 | rule license, schema, coverage and FP |
| System Informer | winsiderss/systeminformer | 2026-12-03 | MIT metadata | latest not verified | M | process inspection tool, not inline DLP | manual diagnostics only | 기본 제외 | O17 | driver/privileged exposure, source audit |
| KeePassXC | keepassxreboot/keepassxc | 2026-12-02 | NOASSERTION | latest not verified | M | password vault; unlocked plaintext risk | external optional user choice | 참고 | O17 | license/audit/version not verified |
| VeraCrypt | veracrypt/VeraCrypt | 2026-11-18 | NOASSERTION | latest not verified | M | volume encryption; mounted plaintext risk | reference; existing AstraVault/BitLocker first | 기본 제외 | O17 | component licensing and signing |
| Cryptomator | cryptomator/cryptomator | 2026-12-02 | GPL-3.0 metadata | latest not verified | M | cloud file encryption; not live global access control | reference; no duplicate vault | 기본 제외 | O17 | actual license and mounted filesystem dependencies |
| krabsetw | microsoft/krabsetw | 2026-11-14 | NOASSERTION | latest not verified | M | ETW wrapper, overlapping existing TraceEvent | reference only | 기본 제외 | O17 | no extra ETW wrapper unless gap proven |
| PerfView/TraceEvent | microsoft/perfview | 2026-12-02 | MIT metadata | existing 3.2.8 dependency pinned in product | M,S (P04) | ETW collection; telemetry not enforcement | reuse existing dependency, no add | 조건부 연구 | O17/P04 | current dependency CVE/restore and Windows runtime |
기타 발견: AkesoDLP/일반 GitHub DLP PoC는 상용 비교 자료에서 언급되었으나 독립 원문/서명 검증 미완료, 후보 평가 보류. Purview Endpoint DLP(W10)는 실질적 clipboard/file upload 정책을 제공하지만 관리형 서비스/onboarding 및 라이선스, 브라우저 확장과 업무 영향이 있으므로 기술 비교만. 자체 TLS proxy, 비밀 스캐너 상시 수집, 전역 메모리 감시 드라이버는 제외. Windows 기존 기능과 중복되는 후보는 단일 기능 필요성을 실제 검증하기 전 도입하지 않는다.
모든 후보 공통 gate: 실제 release 및 commit pin, 원본 라이선스/저작권/NOTICE, 전이 의존성 SBOM, 상업 사용 및 재배포, 원본 수정 시 의무, 규칙 데이터 라이선스, CVE/공개 보안 이슈/수정 버전, CI 성공 근거, 외부 감사 범위, Windows SKU/driver signature/HLK/HVCI, API 안정성, 관리자/서비스 권한, AV/anti-cheat/네트워크 충돌, 성능, 롤백, 업데이트/EOL 대안. 미확인 상태=HOLD. GPL/AGPL 독립 프로세스 연동도 법률 검토 필요. PC-Care 최상위 license 미확인으로 재배포 적격성 승인 0.
## 100점 방식
S 보안25, T 신뢰15, A 자동화15, C 호환10, N 자체코드10, M 유지보수10, P 성능5, X Codex5, L 라이선스/공급5.
기준별 정량 등급은 검증 결과를 통해 부여한다. 기능 범위/필수 한계가 문서로 명확한 경우 기술적 판단 점수만 임시 부여한다. T는 공식/소스/독립 실증을 각각 5까지; 공식 문서와 소스 존재가 전체 신뢰성 증명은 아니다. S는 실행 예방·파일/비밀 보호·프로세스 경계·유출 제한·복구를 각 0~5, 탐지만 1~2, 좁은 예방 3~4, 실증된 목표 경계에서만 5. A는 자동 식별·정책·수명주기 각각 5, C 필수 업무 실제 시험 10, N 신규 코드/인터페이스 검증 10, M 유지보수·업데이트·대체 가능성 10, P 실제 A/B 5, X 작업분할/실행 기록 5, L 라이선스/공급 검증 5. 실제 검증 없거나 근거 불충분한 차원은 —. 알려진 범위 외 점수를 0으로 치환하지 않는다. 점수 미확정 총점은 보류. 치명적 결함, 서명·라이선스·필수 호환 문제는 총점과 관계없이 veto.
### 주요 대안 기술 예비 점수 (E: 설계 판단, 실측 아님)
| 후보 | S/25 | T/15 | A/15 | C/10 | N/10 | M/10 | P/5 | X/5 | L/5 | 부분합 | 근거/판정 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| Native Defender/ASR/CFA | 9 | 5 | 5 | — | — | — | — | — | — | 19/55 | W02 실행·쓰기·일부 메모리/목적지 예방, 공식 문서와 관리 정책 존재. 실제 제품 통합 미검증 |
| Sysmon + 기존 TraceEvent | 4 | 10 | 5 | — | — | — | — | — | — | 19/55 | W01/P04 관찰/상관, 공식 문서+기존 소스, 서비스 수명주기만; 차단 없음 |
| App Control + AppId | 6 | 5 | 5 | — | — | — | — | — | — | 16/55 | W03 실행 예방과 신원 기반 통신 연동. 사용 중 비밀/파일 직접 차단 없음 |
| WFP/Firewall | 4 | 5 | 5 | — | — | — | — | — | — | 14/55 | W05 좁은 연결 통제, API 정책 자동화; TLS payload 미분류 |
| App-Bound + DBSC | 7 | 5 | — | — | — | — | — | — | — | 12/40 | B01 저장 쿠키/외부 재사용 일부 방어; 서버/브라우저 지원 조건 |
| TPM/VBS/BitLocker/Credential Guard | 8 | 5 | — | — | — | — | — | — | — | 13/40 | W07/W08 정적/키·OS 일부 경계; 사용 중 평문 한계 |
| AppContainer/Win32 isolation | 7 | 5 | — | — | — | — | — | — | — | 12/40 | W04 파일 및 프로세스 경계; 앱 통합/업무 호환 미검증 |
| Fibratus | 6 | 10 | 5 | — | — | — | — | — | — | 21/55 | O01 ETW 관찰과 일부 탐지 후 대응; 고정 소스/문서; 실환경 미검증 |
| Kestrel | 7 | 10 | 5 | — | — | — | — | — | — | 22/55 | O02 ETW 관찰+WFP 대응; RC, privacy/security veto; 점수는 채택 근거 아님 |
| Sandboxie | 8 | 5 | — | — | — | — | — | — | — | 13/40 | O04 격리된 앱 읽기·쓰기/프로세스 경계, 실제 서명/라이선스 보류 |
| Manara | 3 | 10 | — | — | — | — | — | — | — | 13/40 | O05 MONITOR_ONLY; 문서+고정 소스, driver deployment 미검증 |
| Purview | 8 | 5 | 5 | — | — | — | — | — | — | 18/55 | W10 파일·clipboard·upload 정책; 관리형 라이선스·onboarding 제한 |
위 점수는 문헌 기반 비교용 임시 판단이며 100점 환산이나 순위 산정 금지. S의 부분점수는 범용 전체 보호 대비 확인된 제한적 범위에만 부여했다. 나머지 외부 후보는 기술 표의 관찰 및 gate만 있고 9개 기준 전부 평가 보류. 동일 부분합이어도 서로 기능이 다르다.
### 아키텍처 점수 및 비용
A–H 정의는 README §5. 모든 숫자는 설계 추정(E)이며 차단 실증 아님. S는 확인 가능한 조합의 기능적 범위만, N/X는 기존 재사용과 필요 신규 책임 수에 따른 잠정 비교(높을수록 적은 작업), 실측되지 않은 C/P 등은 보류. T는 통합 설계 자체 검증 없음으로 전체 보류. 
| 안 | S/25 | T/15 | A/15 | C/10 | N/10 | M/10 | P/5 | X/5 | L/5 | 부분합/평가가능점 | 근거 및 개발 부담 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| A native | 12 | — | 5 | — | 8 | — | — | 4 | — | 29/55 | W02/W03/W07/W08; OS 관리·상태 adapter 적음, 읽기 공백 |
| B 외부 엔진 | 14 | — | 5 | — | 5 | — | — | 2 | — | 26/55 | O01/O02/O09 탐지 확대 추정, 독립 엔진/IPC/업데이트 검증 부담 |
| C 최소 의존 | 6 | — | 5 | — | 9 | — | — | 5 | — | 25/55 | P04/W01 관찰 중심, 신규 코드 최소, 직접 차단 약함 |
| D 고도 자동 | 15 | — | 10 | — | 5 | — | — | 2 | — | 32/55 | 정책·신원·복구 모듈, 실제 자동화 검증 필요 |
| E 신규 드라이버 없음 | 13 | — | 5 | — | 7 | — | — | 4 | — | 29/55 | W05/P04, OS 기존 driver, 파일/메모리 읽기 차단 공백 |
| F 기존 외부 드라이버 | 16 | — | — | — | 3 | — | — | 1 | — | 20/40 | O04/W06; 조건부 격리, 인증/호환/복구 비용 높음 |
| G 하드웨어 중심 | 12 | — | — | — | 8 | — | — | 4 | — | 24/40 | W07/W08/B01; 앱/하드웨어/원격 서비스 지원 필요 |
| H 단계형 혼합 | 15 | — | 10 | — | 7 | — | — | 4 | — | 36/55 | C→A/G→D, F 선택; 점진적 도입/중단점, 근본적 동일 SID 평문 한계 |
H는 점수가 아니라 개발 경계·실증 가능성·장애 격리·기존 출시 영향 최소화 때문에 우선 검증한다. 필수 실환경 결과 없이 100점 확정 또는 최종 채택 결정 금지.
