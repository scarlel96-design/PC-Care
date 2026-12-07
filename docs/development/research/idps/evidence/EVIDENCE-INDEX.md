# 증거 색인
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
| ID | 증거 | 검증 상태 |
|---|---|---|
| EVID-01 | [DR Markdown](../original-research/deep-research/REPORT.md) 354줄, SHA-256 f0d7a5bfe2fe992d1564aa3fa3d2a06da2e4c9b6b5149ba3ca55e61ed2c7917d, Git blob 28b15c285852438b7a417e3a4c21d3c3a603a5d0 | 로컬 첨부와 Git blob 일치; 내용은 연구 주장 |
| EVID-02 | R01 5개 원본, commit aa28d60b4967f5b5e0e37c851120edaccafd3a81 | Git tree·파일 조회; [원본](../20261203/README.md) |
| EVID-03 | 통합 지시 첨부 674줄 SHA-256 9d90d2f4f6f963719e33497fcdd9a0280c9c29d1707953b93a3ed2c3c0c955b1, blob 40e08690e9dad81fece08ffa68c58aa781fa2c4f | CRLF 포함 Git blob 일치 |
| EVID-04 | 이번 채팅 지시 전문, blob efb3d371441c9626df2277774cf59692c0e49493 | 직접 전사, 원본 byte proof 없음 |
| EVID-05 | [출처 원장](../references/SOURCE-REGISTER.md) | R01 129 및 DR 106 URL, 정확 문자열 합집합 222; 원문 독립 재검증 아님 |
| EVID-06 | [기존 R01 소스 pin](../20261203/SOURCES.md) P/W/B/T/O | 역사적 정적 관찰·문서·메타데이터, actual product execution 아님 |
| EVID-07 | [작업 기록](WORK-RECORD.md) | 작업 범위 및 preflight |
| EVID-W0-ENV | [실행 보고서](W0-ENVIRONMENT-REPORT-20261207.md), [실제 명령 및 상태](W0-ENVIRONMENT-RESULT-20261207.json), [NuGet 목록](W0-RESOLVED-NUGET-20261207.json) | Windows 호스트 관찰과 빌드 환경 증거. 게스트·복구·W1 실행 증거 아님. |
| EVID-W0-GUEST | [게스트 실행 보고서](W0-GUEST-REPORT-20261207.md), [호스트 명령 결과](W0-GUEST-RESULT-20261207.json), [시험 입력](w0-guest-fixture-v1.bin) | 호스트 조회 및 합성 입력. Q1·Q2 BLOCKED. |
| EVID-W0-VM-PREP | [P0 보고서](W0-VM-PREP-REPORT-20261207.md), [호스트 조회 증거](W0-VM-PREP-RESULT-20261207.json) | 실제 호스트 조회. 기능 활성화와 VM 시험 미실행. |

증거 분류: D 공식 문서, S 고정 공개 소스, M 메타데이터, X 독립 자료, R 공개 시험 주장, A 실제 실행, E 기술적 추정, U 미검증. A 신규 Windows 시험 0. 시험 V01~15 NOT RUN. raw chat/session export 및 외부 자료 본문 미게시. 원본 보고서 안의 기술 주장에 대해 EVID-01/02 보존 성공을 실증 성공으로 해석하지 않는다.
