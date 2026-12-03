# 두 연구 대조·상충·누락 원장 (예비)
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
원본은 [DR](../original-research/deep-research/REPORT.md) / [R01](../20261203/README.md). 이 단계는 보고서 간 비교이며 upstream 독립 재검증은 R02 이후다. 같은 공식 자료를 사용한 결론은 독립 증거가 아니다.

| ID | 공통/차이 | DR | R01 | 처리 |
|---|---|---|---|---|
| CV-01 | 구조 | A+ OS 중심+선택 YARA-X/Sigma | H 단계형 혼합+기존 TraceEvent 우선 | 공통 기반; 선택 엔진은 검증 후 |
| CV-02 | YARA-X | OSS 우선 후보 v1.25.0 주장 | HOLD; metadata만 | release/commit/라이선스/CVE/성능 확인 |
| CV-03 | osquery | 조건부 높음, 5.24.1 | inventory 참고 | 기존 중복 확인 후 필요성 판단 |
| CV-04 | Harden Windows Security | v1.0.98.0 Oct22 | v1.0.108.0 Nov25 API | 시점·제품 태그 차이 확인, 두 기록 유지 |
| CV-05 | Kestrel | 실험 후보 | HOLD RC·privacy/WFP 원복 위험 | 실제 소스·독립 감사 검토 |
| CV-06 | Sysmon | 별도 도구 선택 | 내장 Sysmon 지원 여부도 조사 | SKU/빌드/standalone 충돌 확인 |
| CV-07 | 라이선스 | 제품 LICENSE 미확인 | 동일 | 실제 루트/계약 확인; 재배포 보류 |
| CV-08 | 저장소 | README v51.0.2 | 최신 개발 문서와 HEAD 별도 | 최신 개발 원장은 v51.0.4 공개 릴리스 기록, 원본 수정 금지 |
| CV-09 | 보호 | ABE/DBSC·CFA·WFP·격리 한계 | 동일 SID 읽기·첫 전송·권한별 명시 | 보호 등급을 절대 방어로 해석 금지 |
| CV-10 | 추가 후보 | Falco | Manara/Fibratus/Fort/Dokan/WinFsp/Elkeid/GCM/MyDLP 등 | 개별 TECH 문서 유지 |
| CV-11 | 소스 검토 | 문서/공개 저장소 중심 | 고정 PC-Care/외부 선택 소스 | call graph, license, runtime은 미완료 |
| CV-12 | 실증 | 미실시 | 미실시 | 두 보고서 모두 제품 적용 HOLD |

DR의 106개 URL과 R01 URL의 동일 주소는 [출처 원장](../references/SOURCE-REGISTER.md)에서 중복 제거했다. 개별 claim-to-source citation 위치, 독립 감사 및 최신 release 재확인은 미완료. 최종 통합 연구 PASS 아님. 원본 보고서의 점수·기술 주장을 덮어쓰지 않는다.
