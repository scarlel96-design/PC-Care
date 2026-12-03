# GPT-IDPS-DOC-01 — 원격 게시 검증 기록
기준일 2026-12-03. 실제 GitHub 읽기 및 문서 검사. 제품 기능 실증 아님.

- 게시된 연구 커밋: 8bbc537c475e42245a66550a7db6c9c4ac88e217
- 작업 전 기준: aa28d60b4967f5b5e0e37c851120edaccafd3a81
- Git tree: c5f7d85d4d85e0df61775f6e334c41dd50a108db
- 사전 전체 비절단 tree 비교 및 GitHub compare: 신규 91개, 기존 수정/삭제 0개, 91개 서로 다른 blob, 이전 1,141개 blob 불변, 경로 위반 0개.
- 생성한 문서의 내부 상대 링크 검사 549건, 존재하지 않는 대상 0건. 원본 문서는 불변 보존하며 원본 외부 링크 접근성을 이 검사로 보증하지 않는다.
- 알려진 private key header / GitHub token / OpenAI key / AWS access key / 이메일 정규식 검사: 첨부 2개 및 생성 문서에서 검출 0건. 정규식 검사 한계가 있으므로 모든 비밀 탐지 보증은 아니다. 현재 지시서 직접 전사 및 기존 R01 원본은 별도 원문 보존 대상이다. 외부 코드, 제3자 문서 전문, 검색 스니펫, raw 내부 세션 export를 추가하지 않았다.
- 원격 branch HEAD를 다시 조회하여 8bbc537c475e42245a66550a7db6c9c4ac88e217 일치. commit tree 일치, recursive tree truncated=false. IDPS 전체 96개 파일(기존 5+신규 91). 후보 67개 파일 및 색인 67행, 출처 222행 확인.
- 원격 첨부 DR blob 28b15c285852438b7a417e3a4c21d3c3a603a5d0 및 통합 지시 blob 40e08690e9dad81fece08ffa68c58aa781fa2c4f: 로컬 원본 바이트에서 계산한 Git SHA-1과 일치. 현재 채팅 전사 blob efb3d371441c9626df2277774cf59692c0e49493 일치(채팅 원본 byte proof 아님).
- R01 원본 5개 모두 이전 blob과 일치: README d3945b137a1be9c8aded306f53d14dbf5d88197f, CANDIDATES 712c9ec4e84c862b02cab0fde752b71b22fe71c2, SOURCES 4e2c8c3efb45576769f48f23eab5fc2296a40819, VALIDATION d135c39c7192f0ab5751c83b182c5f3bd95cff03, STATE 95e797dea67a0e803ededd201f424a52ede21be1.
- main 5e0875e06e617841d0f8854a2151d169cbbffb65, product f1d4e7a4872aca8d1114183840441d687a8b5c5e, QA e61db33834770e42940f39ccb6c1714944925c0c, handoff aba4a06e6cf328b159b1ebca867e2b732aacc0e9 불변. 기존 PR #1~5 draft HEAD 불변.
- 요구 31개 직접 추출 및 추가 7개 구속/제한 항목. 미확보 원문에 있는 요구의 전수 확인은 미완료.
- 원본 연구의 출처·증거는 보존되었지만 모든 URL/버전/CVE/라이선스/서명을 현재 재검증하지 않았다. 출처 222개는 정확 URL 문자열 수이며 독립 검증 222건이 아니다. 실증 0, Codex 0.
- 이 문서와 색인/상태 링크 갱신은 게시 후 증거 기록이다. 최종 HEAD는 GitHub에서 확인한다. 이전 게시 commit 및 증거를 수정하지 않는다.

## 문서화 자체 감사
| 항목 | 판정 |
|---|---|
| 첨부 DR·통합 지시서 원본 | PASS — 2개 blob 일치 |
| GPT R01 원본 | PASS — 5개 불변 |
| 현재 보존 지시서 | PARTIAL — 전문 직접 전사, raw byte 미대조 |
| 최초 두 원본 지시서·기타 과거 지시 전수 | PARTIAL — ISSUE-01~03 |
| 통합 연구 종합 결과 | PARTIAL — 초기 보존판, 전면 최신 재검증 아님 |
| 후보/보류/제외 및 출처 색인 | PASS — 등록 범위 67개 및 222 URL; 전체 조사 완전성은 PARTIAL |
| 요구사항·기술 판단 추적 | PARTIAL — 직접 추출/ID 등록, 누락 원본 존재 |
| 내부 상대 링크 | PASS — 위 549개 생성 문서 링크 대상 확인 |
| 민감정보/저작권 | PARTIAL — 알려진 패턴 검사 통과, 라이선스 완전성·모든 비밀 검출 보증 없음 |
| 기존 제품/테스트/CI/출시 변경 | PASS — 없음 |
| 재개 가능성 | PASS — 저장소 진입점 및 다음 연구, 누락/보류 명시; 공식 AGENTS 링크는 승인 대기 |
| Windows 실행·성능·호환성 | NOT RUN |
| 전체 문서화 작업 | PARTIAL |
| 기술 채택/제품 통합/출시 | HOLD / HOLD / NO-GO |

다음: [RESEARCH-STATUS](../RESEARCH-STATUS.md), [누락 원장](../decisions/UNRESOLVED-ISSUES.md), [진입점 변경 제안](../planning/ENTRYPOINT-PROPOSAL.md). 
