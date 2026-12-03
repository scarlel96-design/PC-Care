# 검증·호환성·성능 계획
기준일 2026-12-03 | 문서화 및 사전 연구 | 제품 실행 검증 아님.
원본 [15개 V01~V15](../20261203/VALIDATION.md)는 모두 NOT RUN. TEST-V01~V15는 동일 항목 alias이며 중복 시험 수가 아니다. DR 시험 범주는 [DR 원본](../original-research/deep-research/REPORT.md) 마지막 절에 유지한다.

필수 업무: Chrome/Firefox/Edge/파생 브라우저 로그인·확장·동기화·업데이트·DevTools, AI 앱 및 로컬 LLM/GPU, 게임·런처·anti-cheat, IDE/Codex/Git/GitHub/컴파일러/Android, WSL/Docker/VM, VPN/원격접속, Windows Update, Defender 및 타사 AV, 백업·동기화. 합성 파일과 계정·격리 VM만 사용한다. 실제 비밀·개인 데이터 사용 금지. checkpoint/복구 검증을 먼저 한다. 지원 안 됨·손실·정책 충돌은 BLOCKED/DEGRADED.

성능: 동일 Windows SKU/빌드, CPU/RAM/GPU/driver, workload, baseline과 후보 단계, cold/warm, 반복 측정. idle/work CPU, RSS/commit, disk IOPS/bytes, p50/p95/p99 access latency, boot/browser start, FPS/1% low/frame time, build, throughput/latency, GPU 및 VM. 임계값은 사용자·제품 owner 승인 전 미확정. 실측 0건. 영향이 없다고 주장 금지.

증거: source SHA, 정책 세대/환경, 실행 명령/exit code, 기대값, 실제 결과 PASS/FAIL/SKIP, 로그/해시, 데이터 보존과 원복 대조. 기존 회귀 기준 약화 금지. 보안 시험 실패를 평균 성능으로 상쇄하지 않는다.
