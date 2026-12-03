# TECH-EXT-014 — ObRegisterCallbacks / kernel handle protection
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
관찰 및 한계: 커널 callback·서명·호환 필요. 임의 타사 프로세스의 사용자 모드 범용 차단 불가. 서명·HLK/HVCI·원복 미검증.
출처: W06; [R01 출처](../../20261203/SOURCES.md), [DR 원본](../../original-research/deep-research/REPORT.md), [통합 출처](../../references/SOURCE-REGISTER.md).
판정: HOLD; 제품 적용 HOLD. 공식 출처와 기준 버전은 원본에 기재된 범위만 보존하며, 미기재 commit/라이선스/유지보수/서명은 미확인. 통합은 기존 기능 및 공급업체 API의 관찰을 우선한다. 신규 작업은 지원·신원·권한·동의·복구·호환성 확인 후 설계한다. 절감 효과와 성능 미측정. 실제 실행 NOT RUN. 재검토: 해당 공급업체 지원 범위, 라이선스/공급망, 보호 효과, 기존 업무 호환성의 독립 증거를 확보한다. [검증](../../20261203/VALIDATION.md), [위협](../../security/THREAT-MODEL.md).
