# PC-Care 데이터 보호 시스템 — 전체 연구 자료 및 개발 지시서 영구 보존

## 1. 작업 목적

현재까지 신규 데이터 보호 시스템과 관련하여 작성하거나 수집한 모든 지시서, 연구 자료, 기술 분석, 설계 문서, 판단 근거 및 검증 증거를 PC-Care GitHub 저장소에 체계적으로 정리하라.



대상 저장소:



[https://github.com/scarlel96-design/PC-Care](https://github.com/scarlel96-design/PC-Care)



GitHub를 프로젝트의 단일 기술 기준점(Single Source of Truth)으로 활용할 수 있도록 구성하라.



향후 GPT, Codex, DOT 및 기타 개발 에이전트가 기존 채팅 기록이나 메모리에 의존하지 않고 작업을 이어갈 수 있어야 한다.

## 2. 원본 지시서 보존

현재까지 작성된 다음 지시서를 원본 그대로 보존하라.

- 최초 데이터 보호 시스템 심층 리서치 지시서
- GPT 독립 기술 조사 및 사전 타당성 검증 지시서
- 통합 연구 분석 및 최적 기술 선정 지시서
- 이번 전체 연구 자료 및 개발 지시서 영구 보존 지시서
- 기타 관련 추가 지시사항
- 사용자가 직접 제시한 요구사항
- 기술 선정 및 개발 방향에 관한 사용자 결정 사항

지시서를 임의로 요약하거나 수정하지 마라.



원본 지시서와 정리된 통합 요구사항을 별도의 문서로 관리하라.



원본 자료에 접근할 수 없는 경우 임의로 복원하지 마라. 누락 상태와 확보 필요 여부를 기록하라.

## 3. 전체 연구 자료 보존

다음 자료를 가능한 범위에서 빠짐없이 보존하라.

- 심층 리서치 전체 원본 보고서
- GPT 독립 조사 전체 원본 보고서
- 통합 연구 종합 보고서
- 추가 기술 조사 결과
- 교차 검증 결과
- 오픈소스 프로젝트 조사 자료
- Windows 네이티브 보안 기술 조사 자료
- 브라우저 및 AI 세션 보호 기술 조사 자료
- 보안 위협 모델
- 기술별 보호 범위 분석
- 공격자 권한별 방어 한계
- 기술 후보 평가 매트릭스
- 성능 및 호환성 분석
- 라이선스 검토 결과
- 공급망 보안 분석
- 보안 취약점 조사 결과
- 기술 채택 및 제외 근거
- 대안 기술 비교 자료
- 아키텍처 설계 자료
- 기존 PC-Care 기능 재사용 분석
- 외부 오픈소스 재사용 분석
- 신규 개발 필요 범위
- Codex 사용량 절감 전략
- 개발 및 검증 로드맵
- 미해결 기술적 문제
- 보류 및 제외된 기술의 조사 결과
- 모든 관련 공식 출처 및 참고 자료
- 실제 확보한 검증 증거

최종 채택 후보뿐 아니라 보류 및 제외된 기술의 조사 자료도 보존하라.



향후 기술 발전이나 프로젝트 업데이트에 따라 재평가할 수 있도록 구성하라.



외부 자료는 라이선스 및 저작권 조건을 준수하라. 원문 재배포가 허용되지 않는 자료는 출처, 조사 내용 및 판단 근거를 기록하라.

## 4. 권장 디렉터리 구조

기존 AGENTS.md와 저장소 문서 관리 규칙을 우선 확인하라.



기존 규칙과 충돌하지 않는 경우 다음 구조를 기준으로 정리하라.
```
docs/
└── research/
    └── intelligent-data-protection/
        ├── README.md
        ├── RESEARCH-STATUS.md
        ├── MASTER-INDEX.md
        ├── REQUIREMENTS.md
        ├── CHANGELOG.md
        │
        ├── instructions/
        │   ├── 01-DEEP-RESEARCH.md
        │   ├── 02-GPT-INDEPENDENT-RESEARCH.md
        │   ├── 03-INTEGRATED-RESEARCH.md
        │   └── 04-DOCUMENTATION.md
        │
        ├── original-research/
        │   ├── deep-research/
        │   └── gpt-independent/
        │
        ├── integrated-research/
        │   ├── CONSOLIDATED-REPORT.md
        │   ├── CROSS-VALIDATION.md
        │   ├── CONTRADICTIONS.md
        │   └── RESEARCH-GAPS.md
        │
        ├── technologies/
        │   ├── windows-native/
        │   ├── open-source/
        │   ├── commercial-reference/
        │   ├── browser-security/
        │   ├── session-protection/
        │   └── data-loss-prevention/
        │
        ├── evaluation/
        │   ├── TECHNOLOGY-CATALOG.md
        │   ├── EVALUATION-MATRIX.md
        │   ├── ADOPTION-CANDIDATES.md
        │   ├── CONDITIONAL-CANDIDATES.md
        │   ├── REJECTED-TECHNOLOGIES.md
        │   └── DEPENDENCY-ANALYSIS.md
        │
        ├── security/
        │   ├── THREAT-MODEL.md
        │   ├── PROTECTION-MATRIX.md
        │   ├── TRUST-BOUNDARIES.md
        │   ├── PRIVILEGE-BOUNDARIES.md
        │   ├── SECURITY-LIMITATIONS.md
        │   ├── LICENSE-REGISTER.md
        │   └── SUPPLY-CHAIN-REGISTER.md
        │
        ├── architecture/
        │   ├── ARCHITECTURE-OPTIONS.md
        │   ├── RECOMMENDED-ARCHITECTURE.md
        │   ├── COMPONENT-REGISTER.md
        │   ├── DATA-FLOW.md
        │   ├── INTEGRATION-POINTS.md
        │   └── REUSE-STRATEGY.md
        │
        ├── planning/
        │   ├── DEVELOPMENT-ROADMAP.md
        │   ├── DEVELOPMENT-SCOPE.md
        │   ├── GPT-CODEX-RESPONSIBILITIES.md
        │   ├── CODEX-USAGE-OPTIMIZATION.md
        │   ├── COMPATIBILITY-PLAN.md
        │   ├── PERFORMANCE-PLAN.md
        │   └── VERIFICATION-PLAN.md
        │
        ├── decisions/
        │   ├── DECISION-REGISTER.md
        │   ├── USER-DECISIONS.md
        │   ├── ASSUMPTIONS.md
        │   └── UNRESOLVED-ISSUES.md
        │
        ├── evidence/
        │   ├── EVIDENCE-INDEX.md
        │   ├── DOCUMENTATION/
        │   ├── SOURCE-ANALYSIS/
        │   └── VERIFICATION/
        │
        └── references/
            ├── SOURCE-REGISTER.md
            ├── OFFICIAL-DOCUMENTATION.md
            ├── REPOSITORIES.md
            ├── SECURITY-RESEARCH.md
            └── STANDARDS.md
```

위 구조는 초기 권장안이다.



기존 PC-Care 문서 구조에 더 적합한 방식이 있다면 이를 적용하라. 구조 변경 사유를 기록하라.



불필요한 빈 문서나 중복 문서를 생성하지 마라.

## 5. 기술 후보별 독립 문서 작성

주요 기술 및 오픈소스 프로젝트마다 독립적인 평가 문서를 작성하라.



각 문서에 다음 정보를 포함하라.

- 프로젝트 명칭
- 공식 저장소 및 홈페이지
- 조사 일자
- 조사 기준 버전 및 커밋
- 라이선스
- 유지보수 상태
- 실제 지원 기능
- 핵심 동작 원리
- 기술적 한계
- 보안 위험
- 기존 PC-Care와의 통합 가능성
- 재사용 가능한 구성 요소
- 필요한 신규 개발 범위
- 예상 개발 절감 효과
- Codex 사용량 절감 가능성
- 호환성 및 성능 영향
- 검증 상태
- 채택 판정
- 판정 근거
- 공식 출처
- 관련 문서 참조

향후 개별 기술의 상태만 독립적으로 갱신할 수 있도록 구성하라.

## 6. 기술적 판단 및 변경 이력 관리

모든 주요 기술적 판단에 추적 가능한 식별자를 부여하라.



다음 식별자 체계를 참고하되 기존 프로젝트 규칙을 우선 적용하라.

- REQ: 요구사항
- TECH: 기술 후보
- ADR: 아키텍처 결정
- RISK: 보안 및 개발 위험
- ISSUE: 미해결 문제
- EVID: 검증 증거
- TEST: 검증 항목
- SRC: 참고 출처

각 기술적 판단에 다음 내용을 기록하라.

- 판단 일자
- 판단 배경
- 고려한 대안
- 관련 요구사항
- 판단 근거
- 채택 또는 제외 사유
- 예상 영향
- 관련 증거
- 검증 상태
- 재검토 조건

기존 결정을 변경할 경우 이전 기록을 삭제하지 마라.



변경 전후의 내용과 변경 사유를 추적할 수 있도록 구성하라.

## 7. 증거 및 출처 관리

모든 주요 주장에 확인 가능한 출처를 연결하라.



가능한 범위에서 다음 정보를 기록하라.

- 원본 URL
- 문서 및 자료 제목
- 발행 기관
- 발행 일자
- 조사 일자
- 관련 버전
- Git 커밋 SHA
- 관련 릴리스 태그
- CVE 식별자
- 적용 라이선스
- 실제 확인한 내용
- 관련 기술적 판단

다음 증거 수준을 명확히 구분하라.

- 공식 문서 확인
- 공개 소스코드 확인
- 독립 자료 교차 확인
- 공개 시험 결과 확인
- 실제 실행 검증 완료
- 기술적 추정
- 미검증

동일한 원본 자료를 사용하는 여러 보고서를 독립적인 검증 증거로 중복 계산하지 마라.



개인정보, 실제 인증 토큰, 비밀번호, API Key, SSH 개인 키 및 기타 민감한 정보를 저장소에 업로드하지 마라.

## 8. 연구 자료 탐색 및 작업 재개 체계

README.md와 MASTER-INDEX.md를 통해 전체 연구 자료를 쉽게 탐색할 수 있도록 구성하라.



RESEARCH-STATUS.md에는 다음 정보를 기록하라.

- 현재 연구 단계
- 완료된 작업
- 진행 중인 작업
- 미완료 작업
- 현재 승인 상태
- 채택 후보
- 보류 기술
- 미해결 문제
- 필수 후속 검증
- 다음 작업
- 관련 문서 위치
- 최근 제출 커밋

새로운 GPT 채팅 세션이나 개발 에이전트가 해당 문서를 읽는 것만으로 현재 상태를 파악할 수 있어야 한다.



기존 AGENTS.md 또는 공식 개발 문서에서 신규 연구 자료의 위치를 참조할 수 있는 방법을 검토하라.



기존 개발 지침 변경이 필요한 경우 별도의 변경 제안으로 제출하라. 사용자 승인 없이 기존 지침을 변경하지 마라.

## 9. GPT 및 Codex 사용량 절감

문서화 작업은 GPT가 직접 수행할 수 있는 범위에서 최대한 직접 수행하라.



단순한 문서 작성, 정리, 분류, 비교 및 GitHub 제출을 위해 Codex를 불필요하게 사용하지 마라.



향후 동일한 기술 조사와 분석을 반복하지 않도록 충분한 근거를 보존하라.



후속 작업자는 기존 연구 문서를 우선 참조하고 변경되거나 검증되지 않은 사항만 추가로 조사하도록 구성하라.

## 10. GitHub 제출 및 검증

저장소의 기존 브랜치 정책과 개발 지침을 준수하라.



별도의 연구 문서 전용 작업 브랜치를 사용하라.



다음 작업을 수행하라.

1. 기존 저장소 구조를 확인하라.
2. 원본 연구 자료를 수집하라.
3. 모든 관련 지시서를 보존하라.
4. 연구 자료를 분류하라.
5. 통합 문서를 작성하라.
6. 문서 간 상호 참조를 연결하라.
7. 중복 및 누락 여부를 검사하라.
8. 민감 정보 포함 여부를 검사하라.
9. 외부 자료의 재배포 조건을 검사하라.
10. 연구 자료를 GitHub에 제출하라.
11. 원격 저장소의 실제 파일을 대조하라.
12. 변경 범위를 검증하라.
13. 최종 제출 보고서를 작성하라.

기존 제품 소스코드, 테스트 코드, CI 구성, 의존성, 보안 계약 및 출시 판정 파일을 임의로 변경하지 마라.



main에 임의로 병합하지 마라.



필요한 경우 연구 문서 전용 PR을 생성하라.



저장소 접근 또는 쓰기 권한 문제로 제출하지 못한 경우 해당 상태를 명시하라. 실제 업로드 없이 제출을 완료했다고 주장하지 마라.

## 11. 최종 문서화 감사

다음 항목을 최종적으로 검사하라.

- 모든 원본 지시서 보존 여부
- 심층 리서치 원본 보존 여부
- GPT 독립 조사 원본 보존 여부
- 통합 연구 결과 보존 여부
- 기술 후보 조사 자료 누락 여부
- 채택 및 제외 근거 보존 여부
- 공식 출처 연결 여부
- 검증 증거 보존 여부
- 사용자 요구사항 누락 여부
- 기술적 판단의 추적 가능성
- 문서 간 일관성
- 내부 링크 유효성
- 미검증 사항 표시 여부
- 개인정보 및 민감 정보 노출 여부
- 저작권 및 라이선스 준수 여부
- 기존 제품 코드 변경 여부
- 신규 에이전트의 작업 재개 가능 여부

확인된 문제를 수정하라.

## 12. 최종 제출 보고

최종 보고에는 다음 내용을 포함하라.

- 작업 판정: PASS / PARTIAL / HOLD
- GitHub 연구 문서 위치
- 작업 브랜치
- 제출 커밋 SHA
- PR 링크
- 생성 및 수정한 문서 수
- 보존한 원본 지시서 수
- 정리한 기술 후보 수
- 보존한 출처 및 증거 수
- 누락된 자료
- 미검증 사항
- 기존 제품 코드 변경 여부
- Codex 사용 여부
- 후속 작업 권장 사항

실제 확인한 수치만 기록하라.



연구 자료의 정리 및 보존 완료 판정과 기술 채택 및 제품 출시 승인 판정을 구분하라.



이번 작업의 목적은 단순한 연구 보고서 작성이 아니다.



PC-Care 신규 데이터 보호 시스템의 전체 연구 및 개발 과정을 영구적으로 추적할 수 있는 기술 지식 기반을 구축하는 것이다.



지금부터 전체 연구 자료와 개발 지시서의 GitHub 문서화 및 보존 작업을 수행하라.