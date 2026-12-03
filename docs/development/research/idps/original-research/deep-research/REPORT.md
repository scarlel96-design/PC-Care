# PC-Care 지능형 상시 데이터 보호 시스템 심층 기술 리서치

## 연구 결론과 PC-Care 기준선

이 보고서는 2026년 12월 3일 기준 공개 저장소와 공식 기술 자료를 읽기 전용으로 조사한 사전 타당성 연구다. 제품 코드, 의존성, Windows 설정, 보안 정책은 변경하지 않았다. 실제 공격·차단 시험도 실행하지 않았다.

핵심 결론은 **새로운 EDR·DLP·샌드박스·암호화 엔진을 PC-Care가 직접 만드는 구조를 권장하지 않는 것**이다. PC-Care에는 이미 AstraVault, Secure Delete, Aegis 무결성·복구, 권한·동의·rollback 경계가 있다. 현재 아키텍처도 거대한 통합 엔진보다 작은 모듈과 Windows 어댑터를 선호한다. 따라서 신규 시스템은 이 방향을 유지해야 한다.&#x20;

조건부 최적안은 다음 네 계층이다.

| **계층**           | **조건부 권장 구성**                                                                                                                            | **역할**                             |
| :--------------- | :--------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------- |
| Windows 기본 방어    | Defender AV, ASR, Network Protection, Controlled Folder Access, App Control, VBS/HVCI, Credential Guard, TPM/CNG, BitLocker, Secure Boot | OS가 이미 제공하는 예방·차단·격리               |
| PC-Care 보호 조정 계층 | 기존 Aegis, AstraVault, Secure Delete, 권한·동의·복구 계약, 신규 경량 정책 조정기                                                                           | 상태 확인, 호환성 판단, 단계적 정책 적용, rollback |
| 저비용 탐지 계층        | Windows Event Log/ETW + 제한된 Sigma/YARA-X 규칙                                                                                              | 악성 행위 신호와 파일 정적 판정                 |
| 선택적 고급 계층        | osquery 또는 제한적 외부 EDR/DFIR 연동                                                                                                            | 관리형 환경과 고위험 환경에서만 확장               |

Microsoft는 WFP에 기본 필터링 기능이 있으면 ISV가 새 커널 callout 드라이버 대신 사용자 모드 관리 API를 사용하도록 명시한다. PPL 안티멀웨어 서비스도 일반 프로그램이 자유롭게 얻는 보호가 아니다. ELAM 드라이버와 별도 서명·프로그램 조건이 필요하다. 이 두 사실은 “신규 커널 코드 최소화” 원칙을 강하게 지지한다.&#x20;

**저장소 최신 상태.** 공개 `main`은 현재 GitHub에서 36개 커밋을 표시한다. README는 v51.0.2를 표시하며 .NET 10, WinUI 3, Windows App SDK 2.2, Rust 2024 Core/Repair Helper, SQLite, JSON Lines를 명시한다. README에는 AstraVault, Secure Delete, Aegis도 현재 제품 영역으로 기록되어 있다.&#x20;

개발 문서가 기록한 `main` 기준 SHA는 `5e0875e06e617841d0f8854a2151d169cbbffb65`이며 조회일은 2026년 12월 1일이다. 문서는 제품 브랜치 `f1d4e7a4872aca8d1114183840441d687a8b5c5e`, Windows 검증 소스 `e638ca51ca0e12082df0d00dffb037a583e097c0`, QA 브랜치 `e61db33834770e42940f39ccb6c1714944925c0c`도 구분한다. 공개 GitHub UI는 오늘 `main`의 전체 SHA를 노출하지 않아, 이 보고서는 12월 1일 SHA를 “문서가 확인한 최신 SHA”로만 취급한다.&#x20;

PR #5는 현재 Draft이며 `docs/gpt-development-handoff-20261130`에서 `main`으로 26개 커밋을 제안한다. 커밋 목록의 최신 항목은 2026년 12월 2일 `aba4a06e6cf328b159b1ebca867e2b732aacc0e9`이다. 이는 사용자가 제시한 참고 SHA와 일치한다. PR 본문의 상단 “Current status” 일부는 이전 `269dd3a`를 먼저 표시하므로, 최신 상태 판정에는 커밋 목록과 WORK_QUEUE를 우선해야 한다.&#x20;

WORK_QUEUE는 `GPT-WO30-07-R02`를 COMPLETE로 기록하고, 의미 분석·전체 checkout·Windows SDK A/B가 여전히 미실행임을 명시한다. 다른 문서는 `02/06/10`을 PARTIAL로 유지한다. 출시 판정은 `NO-GO`, 통합은 `HOLD`다. 현재 연구는 이를 변경하지 않는다.&#x20;

AGENTS와 개발 규칙은 여섯 AV3 활성화 플래그를 false로 유지하도록 요구한다. 또한 trust, 데이터 보존, 동일 볼륨, 동의, rollback 경계를 약화하면 안 된다. GPT 소유 문서·QA와 Codex 소유 제품 소스를 분리하고, Windows 관리자·UAC·서명·부팅·하드웨어·GUI 검증은 적격 환경에서 수행하도록 규정한다. 이 신규 보안 시스템은 이 경계를 그대로 상속해야 한다.&#x20;

현재 아키텍처는 `prepare → preserve → execute → verify → commit → recover/manual review` 트랜잭션을 권장한다. 진단도 `observation → evidence → problem → proposal → approval → execute → post-verify` 흐름을 사용한다. 신규 보호 기능이 “탐지 결과 = 자동 권한”으로 바뀌면 기존 설계와 직접 충돌한다.&#x20;

README에 기록된 기존 검증값은 576개 회귀 테스트, 36개 SecurityLab 테스트 등이다. 그러나 개발 문서는 더 최신 WO30 기준으로 전체 checkout, Windows GUI, SDK A/B, 실제 공급망·복구 검증이 남아 있음을 명시한다. 따라서 README 수치를 신규 시스템 품질 보증으로 재사용하면 안 된다.&#x20;

**필수 결과물 대응.** 이 보고서는 요구된 23개 결과물을 다음 위치에 포함한다.

| **필수 항목**                                            | **위치**    |
| :--------------------------------------------------- | :-------- |
| 핵심 요약, 기존 아키텍처                                       | 현재 절      |
| 위협 모델·한계, 보호 범위                                      | 다음 절      |
| 전체 프로젝트, OSS 상세, 라이선스·공급망, 권장·제외                     | 오픈소스 절    |
| Windows 기능, 브라우저·AI 세션                               | 네이티브·세션 절 |
| 기술별 보호 범위                                            | 위협·네이티브 절 |
| A/B/C 비교, 최종 조건부 구조, 신규 모듈, 코드 재사용, 난이도·비용, Codex 절감 | 아키텍처 절    |
| 성능·호환성                                               | 자동화·호환성 절 |
| 검증·출시, 로드맵, 미해결 문제, 추가 검증, 출처                        | 마지막 절     |

## 보호 대상, 위협 모델과 근본 한계

보호 대상은 **민감 값 자체가 아니라 위치·종류·소유 프로세스·접근 관계·변경 이벤트 같은 메타데이터를 우선 식별**해야 한다. PC-Care가 브라우저 쿠키, 토큰, SSH 키, API Key를 읽어 분류하면 보호 제품 자체가 새로운 infostealer 표면이 된다. 따라서 기본 인벤토리는 “파일 또는 저장소 존재 여부, ACL, 소유자, 브라우저 종류, 프로필 위치, 데이터 유형”까지만 수집하고 값은 읽지 않는 설계가 적합하다. 이는 Windows의 최소 권한 모델과 PC-Care의 기존 evidence-first 방향에 맞는 설계 판단이다.&#x20;

**브라우저.** Chromium 계열은 기본 프로필 경로 외에도 정책과 `--user-data-dir`로 경로가 달라질 수 있다. 따라서 Chrome, Edge, Brave, Vivaldi, Opera 등 “브라우저 이름 목록”만 유지하면 사용자 지정 설치와 파생 브라우저를 놓친다. 실행 파일의 설치 등록 정보, 프로세스 명령줄, 알려진 Chromium 프로필 구조를 조합하는 방식이 더 적합하다. Chromium은 UserDataDir 정책으로 별도 위치를 공식 지원한다.&#x20;

Firefox 역시 프로필에 로그인, 쿠키, DOM Storage, 세션, 인증서 등 많은 민감 상태를 저장한다. Mozilla 문서는 `logins.json`과 `key4.db`가 저장 로그인과 관련된 핵심 파일임을 명시한다. Microsoft Store/MSIX Firefox는 프로필 위치가 달라질 수 있으므로 고정 경로만 사용하면 안 된다.&#x20;

보호 인벤토리에는 쿠키, 세션 상태, 저장 비밀번호, 자동 완성, 결제 관련 데이터, Local Storage, Session Storage, IndexedDB, 확장 프로그램 상태, OAuth 상태, 캐시를 포함한다. 그러나 기본 정책은 이 데이터베이스를 직접 파싱하거나 변경하지 않는다. 브라우저의 내부 형식 변경과 정상 업데이트에 대한 결합도를 피하기 위해 파일·디렉터리와 프로세스 접근 관계를 보호 단위로 사용한다. 이는 호환성 위험을 줄이는 설계 판단이다.&#x20;

**AI 서비스.** ChatGPT, Gemini, Copilot 같은 서비스의 대화 기록은 상당 부분 서버 측 계정 데이터다. OpenAI는 소비자 서비스 콘텐츠가 OpenAI와 서비스 제공자의 시스템에 저장된다고 설명한다. Gemini는 채팅과 업로드를 Gemini Apps Activity에 저장할 수 있다. Copilot도 계정 기반 conversation history를 제공한다. PC-Care는 이 원격 데이터를 로컬 파일 보호만으로 보호할 수 없다.&#x20;

따라서 AI 보호 범위는 두 부분으로 분리해야 한다. **로컬 범위**는 브라우저 세션, Electron/네이티브 앱 캐시, 다운로드·첨부 임시 파일, 로컬 API 키, 로컬 LLM 모델·설정이다. **원격 범위**는 서비스 계정의 대화, 업로드, 메모리, 서버 보관 데이터다. 후자는 PC-Care가 직접 차단할 수 없으며 서비스의 인증·세션·개인정보 제어와 계정 보안에 의존한다.&#x20;

개발·시스템 데이터에는 Git 토큰, Git credential helper 상태, SSH 개인 키, API Key, 클라우드 자격 증명, 환경 변수, Credential Manager, 인증서·개인 키, 패스키, 복구 코드, 비밀번호 관리자 DB, 암호화 키, 지갑, 원격 접속·VPN 인증을 포함해야 한다. Windows는 Credential Manager API와 DPAPI/CNG를 제공하지만, 이것이 동일 사용자 컨텍스트에서 실행되는 모든 악성코드를 자동으로 막는다는 뜻은 아니다. DPAPI는 일반적으로 동일 컴퓨터와 사용자·머신 범위에 결속된다.&#x20;

개인 데이터에는 금융 문서, 신분·개인정보 문서, 중요 업무 문서, AstraVault 데이터, 민감 클립보드 내용이 포함된다. 다만 클립보드·화면·키 입력은 정상 앱과 악성 앱을 안정적으로 구분하기 매우 어려운 영역이다. 새 글로벌 훅이나 입력 감시 드라이버를 만드는 대신 권한 격리, 앱 제어, 하드웨어 기반 인증, 민감 앱의 보안 기능을 우선해야 한다.

**공격자 권한별 방어 한계.** 아래 평가는 Windows 보안 경계와 각 기능의 성격을 바탕으로 한 방어 아키텍처 판단이다. “높음”은 절대 방어를 뜻하지 않는다. VBS/HVCI는 커널 코드 무결성을 강화하고 Credential Guard는 격리된 환경에서 자격 증명을 보호하지만, 관리자·커널·펌웨어 침해가 올라갈수록 로컬 보안 제품의 신뢰 기반 자체가 약해진다.&#x20;

| **공격 권한**  | **예방** | **차단** | **탐지** | **피해 제한** | **복구**   | **결론**                                     |
| :--------- | :----- | :----- | :----- | :-------- | :------- | :----------------------------------------- |
| 제한 사용자     | 높음     | 높음     | 높음     | 높음        | 높음       | ACL, App Control, Defender, 브라우저 보호의 효과가 큼 |
| 일반 사용자     | 높음     | 중\~높음  | 높음     | 높음        | 높음       | 동일 사용자 데이터가 핵심 위험 영역                       |
| 관리자        | 중간     | 중간     | 중\~높음  | 중간        | 중간       | 많은 정책과 사용자 데이터에 접근 가능                      |
| SYSTEM     | 낮\~중간  | 낮\~중간  | 중간     | 낮\~중간     | 중간       | 서비스·LSA·시스템 저장소에 광범위 접근                    |
| 커널         | 낮음     | 낮음     | 낮\~중간  | 낮음        | 낮\~중간    | HVCI·Secure Boot·취약 드라이버 차단이 사전 방어의 핵심     |
| 펌웨어/하이퍼바이저 | 매우 낮음  | 매우 낮음  | 매우 낮음  | 매우 낮음     | 외부 복구 중심 | 로컬 OS가 신뢰할 관찰자라는 전제가 깨짐                    |

**Infostealer·쿠키/토큰 탈취.** App-Bound Encryption, DBSC, Credential Guard, App Control, ASR, 브라우저 프로세스 격리가 조합될 때 효과가 커진다. 그러나 Chrome도 “시스템 전체가 침해된 경우”를 브라우저 자체 보호로 해결할 수 없다고 설명한다. ABE는 공격 비용을 높이는 방어 계층이지 관리자·커널 침해에 대한 완전한 비밀 보장이 아니다.&#x20;

**RAT·키로깅·화면 캡처·클립보드 탈취.** App Control과 Defender는 악성 실행을 줄일 수 있다. 그러나 정상 사용자 세션에서 허용된 프로세스가 접근 가능한 화면·입력·클립보드를 일반 PC-Care 프로세스가 완벽하게 차단할 수 없다. 이런 공격은 실행 자체 차단, 권한 축소, 민감 인증의 패스키 전환, 세션 장치 결속으로 피해를 줄이는 편이 현실적이다. WebAuthn도 동일 origin 안에서 악성 코드가 실행되면 모든 보안 보장이 유지된다고 하지 않는다.&#x20;

**프로세스 메모리 읽기·인젝션.** CFG, 동적 코드 차단, Microsoft 서명 코드만 허용하는 mitigation, LSA 보호, AppContainer는 일부 공격면을 줄인다. 하지만 제3자가 임의의 기존 브라우저를 PPL로 전환하는 것은 일반적인 지원 모델이 아니다. 특히 안티멀웨어 PPL은 ELAM 요구사항 때문에 PC-Care가 단순 API 호출로 획득할 수 없다.&#x20;

**랜섬웨어·비인가 파일 변경.** Defender Controlled Folder Access는 신뢰되지 않은 앱의 보호 폴더 변경을 차단하고 audit/block 이벤트를 기록한다. Defender Antivirus가 주 AV로 Active 상태여야 한다. 따라서 타사 AV 환경에서는 기능 가용성이 달라진다.&#x20;

**외부 유출.** Windows Firewall/WFP는 프로세스·주소·포트 기반 통제를 만들 수 있지만, 암호화된 정상 HTTPS 안에서 “이 요청이 민감 데이터를 포함한다”를 일반적으로 알아내려면 TLS 가로채기나 애플리케이션 수준 데이터 해석이 필요하다. 이는 인증서 설치, 개인정보 검사, 호환성, 보안 공격면을 크게 증가시킨다. 따라서 기본안에서는 TLS MITM 기반 DLP를 제외한다. WFP는 네트워크 계층에서 강력한 필터링을 제공하지만, Microsoft도 표준 필터로 충분하면 커널 callout을 만들지 말라고 권장한다.&#x20;

**BYOVD·커널 공격.** HVCI, Secure Boot, App Control과 Microsoft 취약 드라이버 차단 목록을 우선 활용해야 한다. 제3자 커널 감시 드라이버를 추가하면 오히려 새로운 취약점과 호환성 위험이 생긴다. Harden Windows Security도 Microsoft 지원 메커니즘과 취약 드라이버 차단 정책을 중심으로 한다.&#x20;

**공급망 공격.** PC-Care의 Aegis, 패키지 매니페스트, SHA-256, 기존 공급망 검증 흐름을 확장하는 것이 새 업데이터를 만드는 것보다 적합하다. 현재 WO30은 실제 release artifact와 trusted evidence binding을 아직 PARTIAL로 남겨 둔다. 따라서 신규 보안 모듈도 현재 신뢰 검증 완료를 전제로 하면 안 된다.&#x20;

## Windows 네이티브 보안과 브라우저·AI 세션 기술

Windows 기능은 “지원됨”과 “일반 데스크톱 프로그램이 자유롭게 제어할 수 있음”을 구분해야 한다.

| **기술**                    | **PC-Care 적합성** | **적용 방식과 제한**                                                                               |
| :------------------------ | :-------------- | :------------------------------------------------------------------------------------------ |
| Defender Antivirus        | 매우 높음           | 기본 악성코드 엔진으로 재사용. 자체 AV 엔진 개발 금지 방향과 일치                                                     |
| ASR                       | 매우 높음           | 공격 행동 차단. 현재 Windows 에디션에서 제공되지만 Defender 상태와 정책 관리 조건 확인 필요&#x20;                          |
| App Control for Business  | 높음              | 허용 코드 정책. Windows 10/11/Server 계열 지원. 정책 설계와 호환성 검증 필요&#x20;                                |
| Smart App Control         | 중간              | Windows 11의 소비자·소규모 장치 보호. PC-Care가 범용 정책 엔진처럼 직접 제어하는 대상으로 보지 않는 것이 안전&#x20;               |
| Network Protection        | 높음              | 악성 도메인·콘텐츠 차단 보강. Defender 활성 상태와 결합 조건 존재&#x20;                                            |
| Controlled Folder Access  | 매우 높음           | 중요 문서의 변경 차단. audit→block 단계 적용 가능. Defender가 주 AV여야 함&#x20;                                |
| Windows Firewall          | 매우 높음           | `INetFwPolicy2`로 공식 정책 API 사용 가능. 방화벽 서비스 필요&#x20;                                          |
| WFP                       | 조건부 높음          | 사용자 모드 필터 관리 우선. 깊은 패킷 검사가 꼭 필요할 때만 callout driver 검토&#x20;                                 |
| ETW·Event Log             | 매우 높음           | Windows 내장 관찰 계층. 새 상주 커널 센서보다 우선&#x20;                                                     |
| DPAPI                     | 높음              | PC-Care 자체 로컬 비밀 보호에 적합. 동일 사용자 침해를 완전히 해결하지 않음&#x20;                                       |
| DPAPI-NG                  | 조건부 높음          | protection descriptor 기반 보호. Windows 8+ NCryptProtectSecret 계열&#x20;                        |
| Credential Manager        | 높음              | 앱 자격 증명 저장 시 직접 비밀 파일보다 선호. 공식 CredRead/CredWrite API 제공&#x20;                              |
| Credential Guard          | 높음              | LSA 계열 비밀 보호. 브라우저 쿠키 전체를 보호하는 기능은 아님&#x20;                                                 |
| VBS/HVCI                  | 매우 높음           | 커널 코드 무결성·격리 강화. 하드웨어·드라이버 호환성 확인 필요&#x20;                                                  |
| PPL                       | 직접 채택 낮음        | 일반 PC-Care 서비스의 임의 PPL 전환 불가. 안티멀웨어 PPL은 ELAM 조건 필요&#x20;                                   |
| TPM 2.0/CNG               | 매우 높음           | 신규 PC-Care 장치 키가 필요할 경우 TPM KSP 사용. 자체 TPM 프로토콜 개발 금지&#x20;                                 |
| BitLocker                 | 매우 높음           | 오프라인 디스크 탈취 방어. 파일 실행 중 탈취를 해결하지는 않음&#x20;                                                  |
| Secure Boot               | 매우 높음           | 부팅 체인 보호. 사후 사용자 세션 데이터 보호와 목적이 다름&#x20;                                                    |
| AppContainer              | 조건부 높음          | 자체 보조 프로세스 격리에 유용. 기존 임의 Win32 앱을 투명하게 바꾸기 어렵고 capability 설계 필요&#x20;                       |
| Windows Sandbox           | 선택              | Home 미지원. 사용자가 매일 수동 샌드박스를 써야 하는 설계는 요구사항과 충돌&#x20;                                         |
| Hyper-V                   | 선택              | 강력한 격리지만 리소스·안티치트·VM 충돌 고려. 기본 사용자 흐름에는 과도함&#x20;                                           |
| CFG/ACG/CIG 계열 mitigation | 높음              | PC-Care 자체 프로세스와 신규 helper에 우선 적용. 기존 타사 앱 강제 적용은 호환성 검증 필요&#x20;                           |
| 파일 시스템 minifilter         | 후순위             | 새 커널 드라이버가 필요한 구조. Microsoft는 legacy filter보다 minifilter를 권장하지만 이는 “드라이버 불필요”를 뜻하지 않음&#x20; |

**브라우저 App-Bound Encryption.** Chrome은 Windows에서 기존 DPAPI만 사용하는 경우 동일 사용자 컨텍스트 악성코드가 비밀을 가져갈 수 있다는 문제를 줄이기 위해 App-Bound Encryption을 도입했다. Chrome 127에서 쿠키 보호부터 적용하기 시작했다. PC-Care는 이를 대체하거나 브라우저 DB를 다시 암호화하면 안 된다. 보호 상태를 관찰하고 ABE를 약화시키는 설정을 경고하는 정도가 적합하다.&#x20;

**DBSC.** Chrome 145에서 Windows용 Device Bound Session Credentials가 공개되었다. 브라우저는 로그인 때 장치 결속 키를 만들고, 가능하면 TPM 같은 보안 하드웨어에 개인 키를 둔다. 서버가 refresh endpoint와 DBSC 흐름을 구현해야 하므로 PC-Care만 설치한다고 기존 ChatGPT·GitHub·은행 사이트 세션이 자동으로 DBSC화되지는 않는다.&#x20;

**WebAuthn/FIDO2/패스키.** WebAuthn Level 3는 2026년 W3C Recommendation이다. 패스키는 비밀번호와 재사용 가능한 bearer secret을 줄이는 데 유리하다. 그러나 Relying Party와 인증 서비스가 지원해야 한다. PC-Care의 적절한 역할은 사용 가능 여부와 위험 상태를 표시하는 것이며, 타 서비스의 인증 체계를 대신 구현하는 것이 아니다.&#x20;

**OAuth DPoP.** RFC 9449 DPoP는 access·refresh token을 sender-constrained token으로 만드는 표준이다. Authorization Server와 Resource Server의 지원이 필요하다. PC-Care는 제3자 OAuth 서비스의 bearer token을 임의로 DPoP 토큰으로 변환할 수 없다. PC-Care 자체 향후 API가 생길 경우에는 검토 가치가 높다.&#x20;

**TPM 기반 개인 키.** Windows CNG의 Microsoft Platform Crypto Provider는 TPM을 KSP로 사용할 수 있다. 따라서 PC-Care가 향후 “로컬 보호 정책 서명 키”나 “장치 신뢰 키”를 필요로 하면 자체 키 저장 엔진보다 CNG/TPM을 우선해야 한다.&#x20;

**브라우저 엔터프라이즈 정책.** 관리형 Chrome·Edge 환경에서는 정책을 통한 보안 강화가 가능하다. 그러나 개인 PC에서 정책을 무차별 적용하면 “관리 대상 브라우저” 표시, 확장·동기화·DevTools·로그인 동작 변화가 생길 수 있다. 기본 소비자 모드에서는 관찰과 권고를 우선하고, 변경은 독립된 opt-in 보호 프로필에서만 검토해야 한다.

**정상 세션 유지 원칙.** 기존 로그인 DB를 재암호화하거나 쿠키를 일괄 삭제하는 방식은 제외한다. App-Bound Encryption, DBSC, passkey처럼 브라우저·서비스가 소유한 보호 메커니즘을 그대로 사용해야 한다. 이 방식이 업데이트·동기화·확장·다운로드·DevTools와의 결합을 가장 줄인다.&#x20;

**AI 앱.** 웹 기반 ChatGPT·Claude·Gemini·Copilot은 브라우저 보호에 포함한다. Electron 또는 네이티브 AI 앱은 앱별 캐시 경로를 비밀값 없이 식별하고, 프로세스와 저장소의 관계만 관리한다. 로컬 LLM은 모델 파일보다 API 키, 프롬프트 로그, 로컬 웹 UI 세션, 첨부 staging이 더 민감할 수 있다. 앱별 파일 형식을 PC-Care가 직접 해석하는 방식은 장기 유지보수 비용 때문에 기본안에서 제외한다.

## 오픈소스·기존 솔루션 적격성

아래 평가는 “프로젝트 전체를 PC-Care에 포함할 것인가”와 “설계·규칙·독립 프로세스로 재사용할 것인가”를 분리한다. PC-Care 공개 루트 목록에는 `LICENSE` 파일이 보이지 않는다. 따라서 copyleft 코드의 정적·동적 결합 또는 재배포 적합성은 현재 확정할 수 없다. GPL·AGPL·DRL·TrueCrypt 계열은 법률 검토 전 **내장 금지**로 보는 것이 안전하다.&#x20;

| **프로젝트**                | **최신 확인·라이선스**                                                                             | **기술 평가**                                              | **PC-Care 판단**                                  |
| :---------------------- | :----------------------------------------------------------------------------------------- | :----------------------------------------------------- | :---------------------------------------------- |
| Sandboxie Plus          | 2026년에도 활발한 릴리스. 커널·서비스 기반. 커뮤니티 fork임을 프로젝트가 명시&#x20;                                     | 강한 프로세스 격리. 브라우저·Electron 호환성 변경이 릴리스마다 발생             | **기본 내장 제외.** 고보안 선택 프로필·설계 참고                  |
| Harden Windows Security | MIT. v1.0.98.0, 2026-10-22, signed tag `41d7b17`&#x20;                                     | Microsoft 지원 기능 중심. App Control·Defender·HVCI 운영 지식 풍부 | **높은 참고 가치.** 코드 포크보다 정책 설계·검증 방식 재사용           |
| Kestrel EDR             | 여기서는 `lawbyte/kestrel-edr`. Apache-2.0. 사용자 모드 Rust EDR, YARA-X·ETW·Sigma 활용&#x20;         | PC-Care 목표와 매우 유사하지만 프로젝트 성숙도와 실제 대규모 운영 근거는 아직 제한적    | **실험 후보.** 엔진 전체 채택 전 독립 검증 필요                  |
| Wazuh                   | 최신 4.14 계열 활동. engine은 AGPLv3+, 다른 부분 GPL/Apache 혼합&#x20;                                  | 강력한 XDR/SIEM. 서버·agent 운영 부담 큼                         | **소비자 기본 내장 제외.** 기업 연동만 고려                     |
| NoMoreCookies           | 2026-08-25 archived&#x20;                                                                  | 브라우저 stealer 방어 개념은 관련성이 높지만 유지보수 종료                   | **채택 제외.** ABE/DBSC/App Control로 대체             |
| Portmaster              | v2.2.9, 2026-11-11. 최근 signed intelligence index 강화와 로컬 API 보안 수정&#x20;                    | 강력한 앱 네트워크 제어. 자체 네트워크 스택·서비스와 충돌 가능성                  | **기본 내장 제외.** WFP/Firewall 직접 관리 우선             |
| simplewall              | GPL-3.0. WFP 설정 도구&#x20;                                                                   | 작은 코드베이스, WFP 정책 학습 가치 높음                              | **코드 결합 제외.** WFP 사용 패턴 참고                      |
| KeePassXC               | 활발한 Windows 지원. GPL 계열이며 다수 서드파티 라이선스 존재&#x20;                                             | 검증된 비밀번호 관리자. PC-Care AstraVault와 기능 중복                | **내장 제외.** 암호·메모리 위생 설계 참고                      |
| VeraCrypt               | 1.26.31, 2026-11-02. Apache 2.0 + TrueCrypt License 3.0 혼합&#x20;                           | 디스크·컨테이너 암호화 성숙. AstraVault·BitLocker와 중복              | **내장 제외.** 암호화 자체 구현 대신 BitLocker/AstraVault 유지 |
| osquery                 | 5.24.1, 2026-10-29. Windows mitigations와 보안 수정 포함. 코드에 Apache-2.0 OR GPL-2.0 SPDX 사용&#x20; | 성숙한 endpoint inventory/telemetry                       | **조건부 높음.** 독립 프로세스 또는 선택 설치가 적합                |
| Velociraptor            | 0.77.4, 2026-11-23. 최근 CVE 수정 이력도 공개&#x20;                                                 | 강력한 DFIR·수집. 서버·agent 구조가 무거움                          | **소비자 내장 제외.** 기업·포렌식 연동                        |
| YARA                    | 현재 4.6.0 계열, 2026년에도 커밋 활동. 과거 parser DoS 등 보안 수정 이력 공개&#x20;                              | 매우 넓은 규칙 생태계                                           | **선택적 on-demand 탐지 후보**                         |
| YARA-X                  | v1.25.0, 2026-11-26, signed commit `ae2d365`. VirusTotal은 대규모 생산 사용을 공개&#x20;              | Rust, 현대 API, YARA 계승                                  | **OSS 탐지 엔진 1순위 후보.** 상주 AV 대체는 금지              |
| Sigma                   | 규격은 public domain, 공식 rules는 DRL 1.1&#x20;                                                 | 이벤트 기반 탐지 규칙 교환 표준                                     | **높은 가치.** 규칙 재배포 조건 별도 검토                      |
| Hayabusa                | v4.5.1, 2026-12-02, signed commit `0fc30ad`&#x20;                                          | Windows EVTX/Sigma 분석에 강함                              | **오프라인 진단 후보.** 상주 에이전트로는 불필요                   |
| Chainsaw                | v2.16.5 계열 2026-08 릴리스. Windows forensic artefact/Sigma 탐색&#x20;                           | 빠른 포렌식·사후 분석                                           | **진단 도구 후보.** 상시 보호 엔진은 아님                      |
| System Informer         | 4.0.26241.138, 2026-08-29, signed `99a0d28`. driver-backed Process Monitor 포함&#x20;        | 뛰어난 프로세스·커널 관찰. 자체 드라이버 포함                             | **설계 참고·진단 선택 기능.** 드라이버 내장 제외                  |
| OpenEDR                 | Windows EDR 소스가 공개돼 있으나 라이선스·현재 공급망 상태를 이번 조사에서 충분히 입증하지 못함                                | EDR 설계 참고 가능                                           | **미확인/보류**                                      |
| OpenDLP                 | 오래된 data-at-rest 중심 DLP 계열                                                                 | 현대 Windows endpoint exfiltration에는 부적합                 | **제외**                                          |
| Sysmon                  | Microsoft 공식 도구. 2026년 v15.22 문서가 현재 제공됨&#x20;                                             | 뛰어난 진단 이벤트. 별도 서비스·드라이버 추가                             | **선택 진단 모드**                                    |
| Falco                   | 활발한 프로젝트지만 주 대상은 Linux·container 환경                                                        | Windows PC-Care endpoint 기본 기능과 맞지 않음                  | **기본 제외**                                       |

Kestrel이라는 이름의 다른 보안·SaaS 프로젝트도 GitHub에 존재한다. 이 보고서의 “Kestrel EDR”은 사용자의 요구와 일치하는 `lawbyte/kestrel-edr`을 뜻한다. 동명 프로젝트를 혼합하면 안 된다.&#x20;

**가장 유용한 OSS 재사용 순위**는 YARA-X의 on-demand 엔진, Sigma의 규칙 형식, osquery의 선택적 inventory, Hayabusa/Chainsaw의 오프라인 진단 방식이다. 이 구성은 새 커널 드라이버와 상시 클라우드를 요구하지 않는다. YARA-X는 현재 생산 규모 사용 근거가 있고, Sigma는 탐지 규칙을 특정 SIEM에서 분리하는 표준 역할을 한다.&#x20;

**Harden Windows Security는 코드 종속성보다 설계 자료가 더 가치 있다.** Microsoft 지원 기능을 조합하는 철학이 PC-Care 목표와 일치한다. 다만 프로젝트 자체가 주장하는 SLSA 수준이나 보안성을 PC-Care가 독립 검증 없이 승계하면 안 된다. 릴리스는 signed tag와 공개 workflow를 제공한다.&#x20;

**Sandboxie Plus는 최대 보안 구조에서만 조건부 가치가 있다.** 브라우저와 Electron 앱을 sandbox에 넣으면 데이터 접근 경계를 강하게 만들 수 있지만, 정상 로그인·업데이트·다운로드·확장·anti-cheat·GPU·개발 도구 호환성 부담이 크다. 최근 릴리스에도 브라우저·AppContainer·Electron 관련 호환성 수정이 계속 나타난다. 이는 자동·무개입 기본 보호층으로 사용하기 어렵다는 신호다.&#x20;

**Wazuh와 Velociraptor는 좋은 제품이지만 목표 함수가 다르다.** 둘 다 중앙 수집·분석과 조직 운영에 강하다. PC-Care 소비자 제품에 기본 포함하면 서버, 정책, 인증, 업데이트, 네트워크, 개인정보 처리 면적이 크게 증가한다. 기업판 또는 외부 연동으로 남기는 것이 더 적합하다.&#x20;

**Portmaster/simplewall을 동시에 넣지 않는다.** 둘 다 WFP 기반 네트워크 통제 문제를 해결한다. PC-Care가 여기에 자체 WFP 계층까지 추가하면 중복 필터와 충돌 원인이 늘어난다. Windows Firewall/WFP API를 직접 최소 사용하고, 고급 네트워크 제품은 사용자 선택으로 공존시키는 편이 낫다.&#x20;

**NoMoreCookies는 제외가 명확하다.** 저장소가 archived 상태이므로 신규 핵심 보안 의존성으로 적합하지 않다. Chromium ABE와 DBSC라는 브라우저 공급자의 공식 보호가 더 지속 가능한 대안이다.&#x20;

**라이선스·공급망 원칙.** MIT, Apache-2.0, BSD 계열이라도 transitive dependency와 release artifact 서명을 별도로 확인한다. GPL/AGPL은 프로세스 경계만 만들면 자동으로 모든 의무가 사라진다고 가정하지 않는다. Sigma DRL은 소프트웨어 라이선스와 다른 탐지 콘텐츠 라이선스다. VeraCrypt는 Apache 2.0만 있는 단순 프로젝트가 아니라 TrueCrypt License도 포함한다.&#x20;

독립 보안 감사 여부, 재현 빌드 여부, 바이너리 서명 방식, CI의 실제 성공 상태는 프로젝트마다 증거 수준이 다르다. 이번 조사에서 확인하지 못한 항목은 “미확인”이다. GitHub Star 수는 채택 근거로 사용하지 않았다.

## 조건부 아키텍처 비교와 최종 통합안

**A안 — 최소 복잡도.** Windows Defender, ASR, CFA, Network Protection, App Control, Firewall/WFP 기본 기능, VBS/HVCI, Credential Guard, TPM, BitLocker, Secure Boot를 중심으로 한다. PC-Care는 상태 수집, 정책 충돌 확인, 호환성 rollback, 기존 Aegis/AstraVault/Secure Delete 연결만 담당한다. 신규 코드와 Codex 사용량은 가장 작다. Defender가 비활성인 타사 AV 환경에서는 CFA·ASR·Network Protection 일부가 제한될 수 있다.&#x20;

**B안 — 균형형.** A안에 YARA-X on-demand 검사, Sigma 이벤트 판정, 선택적 osquery inventory를 추가한다. PC-Care는 엔진을 fork하지 않고 명확한 프로세스·파일 입력 계약으로 호출한다. 이 안은 파일·이벤트 기반 탐지 범위를 늘리면서 신규 커널 드라이버를 피할 수 있다. YARA-X는 현재 생산 규모 운용 근거가 있고 osquery는 Windows 패키지를 지속 릴리스한다.&#x20;

**C안 — 최대 보안.** B안에 강제 isolation, 별도 network enforcement, 고급 EDR/DFIR, 더 강한 앱 제어를 추가한다. Sandboxie, Wazuh/Velociraptor, kernel-assisted monitor 같은 기술이 여기에 해당한다. 방어 깊이는 증가하지만 anti-cheat, GPU, WSL, VM, VPN, 타사 AV와 충돌 면적이 가장 커진다. 신규 드라이버나 PPL까지 가면 서명·인증·장기 유지보수 부담도 급격히 증가한다.&#x20;

| **평가축**         | **A 최소 복잡도** | **B 균형형** | **C 최대 보안** |
| :-------------- | :----------- | :-------- | :---------- |
| 예방·차단           | 높음           | 높음        | 매우 높음       |
| 침해 후 파일·이벤트 탐지  | 중간           | 높음        | 매우 높음       |
| 동일 사용자 세션 탈취 방어 | 중간           | 중\~높음     | 높음          |
| 관리자 침해 대응       | 제한적          | 제한적\~중간   | 중간          |
| 커널 침해 대응        | 낮음           | 낮음        | 낮\~중간       |
| 자동화             | 높음           | 높음        | 중간          |
| 일상 편의           | 매우 높음        | 높음        | 중\~낮음       |
| 신규 코드           | 최소           | 낮음\~중간    | 높음          |
| 신규 커널 코드        | 없음 목표        | 없음 목표     | 필요 가능       |
| Codex 수요        | 최소           | 낮음\~중간    | 높음          |
| 유지보수            | 낮음           | 중간        | 높음          |
| 공급망 면적          | 최소           | 중간        | 높음          |
| rollback        | 가장 단순        | 관리 가능     | 복잡          |
| 소비자 기본값 적합성     | 매우 높음        | 높음        | 낮음          |

**최종 조건부 권장은 “A+” 혼합형이다.** A안을 기본으로 하고 B안의 일부를 관찰·진단 계층으로만 추가한다. C안은 향후 명시적 고보안 프로필이 필요한 경우에만 다시 검토한다. 이는 최종 채택 확정이 아니다.

A+의 구체적 구성은 다음과 같다.

1. **Security Posture Adapter.** Defender, ASR, CFA, App Control, VBS/HVCI, Credential Guard, BitLocker, Secure Boot 상태를 읽는다. 기본 단계에서는 변경하지 않는다.
2. **Sensitive Asset Inventory.** 민감 값은 읽지 않는다. 브라우저·AI·개발 도구·Credential Manager·인증서·SSH·문서 경로의 메타데이터만 모델링한다.
3. **Access Risk Correlator.** 프로세스 서명 하나만 믿지 않는다. 이미지 경로, publisher, hash, parent, integrity level, App Control 상태, 네트워크 목적지, 최근 설치·업데이트 이벤트를 조합한다.
4. **Native Policy Orchestrator.** 검증된 Windows 정책만 단계적으로 적용한다. 관찰, audit, 제한 차단, 보호 순서를 강제한다.
5. **Browser Session Protection Monitor.** ABE/DBSC/WebAuthn 상태와 위험한 정책 변경을 관찰한다. 쿠키 DB를 읽거나 변환하지 않는다.
6. **Optional Detection Adapter.** YARA-X와 Sigma를 독립 모듈로 둔다. 정상 브라우저 DB·세션 값을 탐지 엔진으로 보내지 않는다.
7. **Compatibility and Rollback Manager.** 기존 PC-Care recovery transaction을 재사용한다.
8. **Central Security State.** 사용자는 “보호됨/제한됨/충돌/조치 필요”만 본다. 반복 승인과 경로 등록을 요구하지 않는다.

이 구조는 기존 모듈 카탈로그와 잘 맞는다. README는 새 기능·엔진을 기존 shell 수정 없이 추가할 기반이 이미 있다고 설명한다. 아키텍처 문서도 시스템 adapter와 작은 모듈을 선호한다.&#x20;

**기존 코드 재사용 범위.** Aegis는 자체 무결성·업데이트 신뢰 검증에 재사용한다. AstraVault는 사용자가 명시적으로 보관한 파일의 강한 저장 보호에 유지한다. Secure Delete는 삭제 워크플로에 유지한다. 기존 privilege, approval, recovery transaction, structured evidence, ProductCatalog/descriptor 구조도 그대로 활용한다. 신규 시스템이 이 기능을 복제해서는 안 된다.&#x20;

Aegis를 “일반 파일 접근 방지 엔진”으로 확대하는 것도 권장하지 않는다. Aegis의 기존 목적은 PC-Care 자체 무결성과 복구다. 역할을 확장하면 제품 신뢰 복구와 일반 DLP가 결합되어 장애 반경이 커진다. 현재 WO30에서도 Aegis observation/mutation 경계를 별도 감사한 이유와 맞지 않는다.&#x20;

**개발 난이도·비용.** 이번 연구는 근거 없는 인월·금액을 산정하지 않는다. 상대 규모로 보면 A안은 낮음, A+는 낮음\~중간, B 전체는 중간, C는 높음이다. 비용의 주요 변수가 UI가 아니라 Windows edition 차이, 타사 AV, App Control 정책, anti-cheat, WSL/VM, 서명·드라이버 qualification이다.

**Codex 절감 전략.** GPT는 공식 문서 조사, 정책 모델, threat matrix, 합성 fixture, test oracle, 라이선스 ledger를 담당할 수 있다. Codex 사용은 실제 제품 source adapter, Windows API 연결, Windows guest에서의 정책 적용·rollback, GUI·권한·UAC·anti-cheat qualification으로 한정한다. 이는 현재 PC-Care 소유권 규칙과도 일치한다.&#x20;

## 자동화, 성능과 호환성

완전 자동화는 “모든 보안 기능을 무조건 켠다”가 아니다. **자동 발견 + 자동 위험 평가 + 안전한 기본 정책 + 명시된 rollback**이어야 한다. 기존 정책을 바꾸는 순간에는 PC-Care의 동의·승인 경계를 적용해야 한다.&#x20;

부팅 시에는 저비용 상태 관찰만 시작한다. 설치 앱 탐지는 uninstall registry, package identity, running process, browser profile metadata를 조합한다. 신규 앱이 나타나면 즉시 강제 차단하지 않는다. 먼저 관찰 대상에 추가한다. 이후 신뢰와 호환성 증거가 충분할 때만 audit 정책을 자동 생성한다.

브라우저와 AI 앱 탐지는 hard-coded 경로 목록만 사용하지 않는다. Chromium은 UserDataDir 변경이 가능하고 Firefox Store 버전도 프로필 위치가 달라질 수 있다. 따라서 설치 정보, 실행 중 프로세스, 프로필 구조를 함께 사용해야 한다.&#x20;

정상 파일 접근 자동 허용은 “Microsoft 서명” 또는 “유명 publisher” 하나로 결정하지 않는다. 서명, hash, 설치 provenance, parent process, App Control 상태, integrity level, 사용자 실행 의도, 최근 업데이트를 종합해야 한다. 이 판단은 위험도를 만들 뿐 자동 실행 권한이 되면 안 된다.

비인가 파일 접근 차단은 첫 구현에서 범용 minifilter를 만들지 않는다. 중요 문서는 CFA를 먼저 이용한다. CFA가 사용할 수 없는 타사 AV 환경에서는 관찰·경고로 degrade한다. 자체 minifilter는 Windows 기능과 사용자 모드 옵션으로 요구사항을 충족할 수 없다는 실증 후에만 검토한다.&#x20;

비인가 메모리 접근 역시 신규 kernel callback/driver를 기본 해법으로 삼지 않는다. App Control, ASR, LSA protection, process mitigation, AppContainer, VBS/HVCI로 공격면을 줄인다. 일반 프로그램이 모든 브라우저·IDE·게임의 `OpenProcess` 같은 접근을 투명하게 차단하는 범용 정책은 높은 호환성 위험이 있다.&#x20;

의심스러운 외부 전송은 destination reputation, 신규 프로세스 통신, 알려지지 않은 executable의 첫 outbound 같은 메타데이터로 대응한다. HTTPS payload를 복호화해 개인정보를 찾는 기본 DLP는 제외한다. 이 원칙은 브라우징, VPN, 개발 도구, 인증서 pinning과의 충돌을 크게 줄인다.

**호환성 우선순위.**

| **환경**                        | **주요 위험**                          | **A+ 대응**                           |
| :---------------------------- | :--------------------------------- | :---------------------------------- |
| Chrome/Firefox/Edge           | 프로필 잠금, 로그인 파괴                     | DB 직접 수정 금지, ABE/DBSC 존중            |
| ChatGPT/Claude/Gemini/Copilot | 세션·첨부 캐시                           | 브라우저/앱 경계만 보호, 원격 데이터 별도            |
| 온라인 게임·anti-cheat             | HVCI·driver·hook 충돌                | 자체 커널 감시·DLL injection 금지           |
| Steam/런처                      | 대량 업데이트·child process              | audit 학습과 publisher 단독 신뢰 금지        |
| Visual Studio/VS Code/Codex   | compiler·extension·terminal의 동적 실행 | App Control 강제 전 audit 기간 필수        |
| Git/GitHub                    | SSH·token·credential helper        | 값 비수집, 저장소·프로세스 접근 보호               |
| Docker/WSL                    | 가상화·network namespace              | Hyper-V/WFP 정책 충돌 시험 필수             |
| VM                            | VBS/Hyper-V 자원 경합                  | 기능 상태 감지 후 프로필 조정                   |
| Android 개발                    | emulator/ADB/Gradle                | child process·localhost 통신 허용 모델 필요 |
| 로컬 LLM/GPU                    | 대용량 mmap·GPU 프로세스                  | 실시간 전체 파일 스캔 제외                     |
| 원격 접속                         | 화면·clipboard 정상 기능                 | blanket 차단 금지, 명시적 고보안 모드만          |
| VPN                           | WFP·route 충돌                       | 네트워크 필터 최소화                         |
| Windows Update                | signed installer·servicing         | OS servicing 예외를 수동 목록보다 OS 정책에 위임  |
| Defender                      | 핵심 기본 엔진                           | 중복 AV 금지                            |
| 타사 AV                         | Defender 기능 제한                     | capability detection 후 안전한 degrade  |
| 백업·동기화                        | 보호 폴더 대량 접근                        | audit에서 정상 패턴 학습 후 허용               |

Defender CFA는 Defender가 Active인 경우에만 동작하므로 타사 AV와의 공존은 실제 중요한 분기다. Windows Sandbox는 Home에서 제공되지 않는다. 이러한 edition·product 차이를 capability discovery 없이 숨기면 자동화가 오히려 불안정해진다.&#x20;

**성능 수치.** 이번 연구는 실제 PC-Care 구현을 실행하지 않았으므로 CPU %, RAM MB, FPS, 부팅 초, 네트워크 지연 값을 제시하지 않는다. 아래는 구조적 예상값이며 실측값이 아니다.

| **지표**            | **A안 예상**      | **A+ 예상**           | **C안 예상**             | **검증 방법**                    |
| :---------------- | :------------- | :------------------ | :-------------------- | :--------------------------- |
| 유휴 CPU            | 낮음             | 낮음                  | 중간 이상 가능              | 30분 steady-state ETW         |
| 작업 CPU            | 낮음             | 낮\~중간               | 중\~높음                 | 브라우징·빌드·게임 workload          |
| RAM               | 낮음             | 낮\~중간               | 중\~높음                 | working set/PSS              |
| Disk I/O          | 낮음             | YARA on-demand 시 증가 | 지속 감시 시 증가            | Disk ETW                     |
| 파일 지연             | 낮음             | on-demand 외 낮음      | minifilter 사용 시 위험    | microbenchmark + 실제 workload |
| 브라우저 시작           | 영향 작게 설계       | 영향 작게 설계            | isolation 시 증가 가능     | cold/warm launch             |
| 부팅                | 영향 작게 설계       | 영향 작게 설계            | 다중 agent 시 증가 가능      | WPR boot trace               |
| 게임 FPS/frame time | 영향 작게 설계       | 낮은 영향 목표            | 커널·overlay 충돌 위험      | 대표 anti-cheat 게임             |
| 빌드 시간             | 영향 작게 설계       | scanner 범위에 따라 증가   | 증가 위험                 | 동일 clean/incremental build   |
| 네트워크              | Firewall 수준 낮음 | 메타데이터 관찰 낮음         | proxy/inspection 시 높음 | throughput/latency           |
| GPU               | 직접 영향 없음 목표    | 직접 영향 없음 목표         | sandbox/vGPU에 따라 영향   | 대표 CUDA/DirectML workload    |

Windows Sandbox 문서도 VM과 Sandbox가 별도 자원 및 Hyper-V 구성에 의존함을 보여 준다. 따라서 “최대 보안 = 성능 영향 없음”은 근거 없는 주장이다.&#x20;

## 검증·출시 전략, 로드맵과 미해결 사항

출시 전략은 **Observation → Audit → Limited Block → Protected** 네 단계가 적합하다. 기존 PC-Care NO-GO/HOLD를 해제하지 않는다. 신규 시스템은 독립 workstream으로 검증한다.&#x20;

**Observation 단계**에서는 설정을 변경하지 않는다. Defender/App Control/VBS/BitLocker/Secure Boot 상태, 브라우저·AI 앱 종류, 민감 저장소 위치 메타데이터, 이벤트 가용성만 읽는다. 민감한 쿠키·토큰·비밀번호 값은 수집하지 않는다.

**Audit 단계**에서는 ASR, CFA, App Control 등 공식 audit 기능이 있는 기술을 우선 사용한다. “차단했을 것”이라는 이벤트를 수집하고 정상 앱과 충돌률을 측정한다. CFA는 audit/block 이벤트를 제공한다.&#x20;

**Limited Block 단계**에서는 합성 데이터 폴더와 격리 guest만 대상으로 차단을 검증한다. 실제 사용자 Chrome 프로필, SSH key, API key, AstraVault 원본은 사용하지 않는다. 실패 시 policy rollback이 항상 가능해야 한다.

**Protected 단계**는 독립된 Windows qualification, 전체 회귀, 호환성, 성능, 공급망 검증이 모두 완료된 뒤에만 후보가 된다. 현재 WO30 게이트를 우회해서는 안 된다.&#x20;

시험 체계는 다음 범주를 모두 포함해야 한다.

| **시험**         | **핵심 acceptance 기준**                                       |
| :------------- | :--------------------------------------------------------- |
| 단위             | policy decision이 입력에 대해 결정적이어야 함                           |
| 통합             | Windows adapter 실패가 fail-open mutation으로 이어지지 않음           |
| 회귀             | 기존 PC-Care 기능·Aegis·Vault·Delete 결과 불변                     |
| 권한 경계          | user/admin/SYSTEM 각각 허용 작업이 명시적                            |
| 합성 infostealer | 합성 cookie/token-like fixture 접근이 탐지·차단됨                    |
| 파일 접근          | 합성 중요 폴더에서 비인가 write 차단                                    |
| 메모리            | 합성 victim process만 사용, 정상 앱 영향 측정                          |
| 세션             | DBSC/ABE 지원 상태를 훼손하지 않음                                    |
| 유출             | 합성 데이터 outbound 시나리오만 사용                                   |
| 변조             | 서비스 종료·정책 변경·binary replacement 탐지                         |
| 오탐·미탐          | 고정 corpus와 정상 workload를 분리 측정                              |
| 비정상 종료         | 정책·evidence가 일관된 상태로 복구                                    |
| update failure | 이전 정책과 바이너리로 rollback                                      |
| 공급망            | artifact hash, manifest, provenance, dependency license 검증 |
| 호환성            | 게임·IDE·WSL·VPN·AV 조합별 matrix                               |
| 성능             | baseline과 보호 단계별 동일 workload 비교                            |
| 독립 감사          | kernel 또는 강제 차단 기능 출시 전 별도 보안 검토                           |

중단 조건은 명확해야 한다. 브라우저 프로필 손상, 기존 세션 강제 로그아웃, 개발 빌드 실패, anti-cheat 차단, VPN 연결 상실, 타사 AV 충돌, Windows Update 방해, rollback 실패가 하나라도 재현되면 해당 enforcement 단계의 승격을 중단한다.

**단계별 개발 로드맵**은 제품 구현 승인이 아니라 후속 검증 순서다.

- **연구 고정:** 현재 보고서의 기술 ledger, 라이선스 ledger, capability matrix를 저장한다.
- **정적 설계:** Windows capability adapter와 sensitive-asset metadata schema를 설계한다. 제품 변경 없이 fixture부터 만든다.
- **합성 검증:** GPT가 policy oracle과 정상·악성 합성 fixture를 준비한다.
- **Windows 관찰 PoC:** Codex 또는 Windows 적격 소유자가 read-only adapter만 구현한다.
- **Audit qualification:** ASR/CFA/App Control audit와 ETW/Event Log 수집을 guest에서 검증한다.
- **선택 엔진 qualification:** YARA-X와 Sigma를 별도 프로세스·고정 버전으로 시험한다.
- **Limited Block:** 합성 폴더와 테스트 계정만 차단한다.
- **호환성 확대:** 게임, IDE, WSL, Docker, VPN, AV, GPU를 순차 시험한다.
- **독립 보안 검토:** privilege, rollback, supply chain, privacy를 별도 검토한다.
- **출시 판정:** 기존 PC-Care release gate와 별도로 신규 기능 승격을 결정한다.

**미해결 기술 문제.** PC-Care 저장소의 명시적 제품 라이선스가 현재 공개 루트에서 확인되지 않았다. 이 때문에 GPL/AGPL/DRL 모듈의 최종 호환성을 확정할 수 없다. 공개 repo라는 사실만으로 특정 오픈소스 라이선스가 존재한다고 가정하면 안 된다.&#x20;

타사 AV에서 Defender ASR/CFA/Network Protection을 어느 수준까지 사용할지 제품별 capability matrix가 필요하다. Microsoft는 일부 Defender 기능이 Defender의 활성 상태와 연동된다고 명시한다.&#x20;

Chrome ABE와 DBSC를 Edge·Brave·Vivaldi·Opera 등 모든 Chromium 파생 브라우저가 동일하게 구현한다고 가정할 수 없다. 각 vendor의 현재 구현과 enterprise policy를 별도 검증해야 한다. Chrome의 지원 사실만 확인됐다.&#x20;

Firefox의 Chrome ABE와 동등한 Windows 장치 결속 보호를 이번 조사에서 확인하지 못했다. Firefox는 자체 profile/NSS 저장 구조를 사용한다. 이 영역은 추가 공식 Mozilla 보안 검토가 필요하다.&#x20;

“비인가 메모리 접근 자동 차단”은 사용자 모드만으로 모든 타사 프로세스에 투명하게 제공하기 어렵다. PPL·kernel callback·driver까지 확대하면 제품 난이도와 서명·호환성 비용이 크게 증가한다. 이 요구는 실제 합성 공격 시험 후 Windows 기본 방어로 부족한 구체적 gap이 증명될 때만 재검토해야 한다.&#x20;

“민감 내용 기반 네트워크 DLP”도 미해결이다. TLS interception 없이 payload 의미를 읽을 수 없는 경우가 많다. 소비자 PC에서 MITM proxy를 기본 설치하는 구조는 이 보고서의 복잡도·호환성·신뢰 목표와 맞지 않는다. 따라서 1차 범위는 process/destination/behavior 기반 egress control로 제한하는 것이 타당하다.&#x20;

상용 EDR·DLP는 기술 비교 대상으로는 가치가 있지만, 라이선스·API·재배포 계약 없이는 PC-Care에 포함하지 않는다. 특히 Defender for Endpoint의 고급 포털·관리 기능은 일반 Windows Defender 기능과 라이선스가 다르다. CFA 자체는 별도 E5가 없어도 동작할 수 있지만 고급 중앙 관리·분석 기능은 라이선스 차이가 있다.&#x20;

**추가 검증 우선순위**는 PC-Care 라이선스 확정, Windows edition/AV capability matrix, Chromium 파생 브라우저별 ABE/DBSC, Firefox 세션 보호, YARA-X C/C# 연동의 실제 배포·라이선스·성능, Sigma DRL 재배포 조건, App Control audit→enforce rollback, anti-cheat/WSL/VPN 호환성 순이다.

**근거 수준.** Microsoft Learn, RFC Editor, W3C, 브라우저 공식 문서, 공식 GitHub 릴리스를 우선 사용했다. 독립 보안 감사가 확인되지 않은 프로젝트는 그 사실을 보안 품질로 승격하지 않았다. 릴리스가 최신이라는 사실과 독립적으로 안전하다는 사실도 구분했다. 예를 들어 Velociraptor와 YARA는 최근 보안 수정 이력을 공개한다. 이는 프로젝트가 취약점이 없다는 뜻이 아니라 수정·공개 과정이 관찰 가능하다는 의미다.&#x20;

**최종 조건부 판정:** 현재 단계에서 특정 신규 EDR·DLP 제품이나 커널 보호 기술의 채택을 확정하지 않는다. 가장 타당한 후속 방향은 **Windows 네이티브 방어를 1차 집행 계층으로 사용하고, PC-Care는 기존 Aegis·AstraVault·Secure Delete·복구 계약을 보존한 채 자동 상태·정책·호환성 조정만 담당하는 A+ 구조**다. YARA-X와 Sigma는 선택적 관찰·진단 계층으로 검증할 가치가 높다. 신규 minifilter, PPL/ELAM, 자체 패킷 검사, TLS MITM DLP, 자체 AV, 자체 sandbox, 상시 클라우드 EDR은 현재 증거로는 기본 구조에 포함할 근거가 부족하다. 이 판정은 제품 범위 확대 승인이나 출시 승인이 아니며, 기존 `NO-GO / HOLD` 상태를 그대로 유지한다. 