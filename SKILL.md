---
name: agent-sentry
description: 실시간 장애 텔레메트리 모니터링, 에러 군집화(Clustering), AI 기반 근본 원인 분석(RCA) 및 자율 코드 패치 생성을 수행하는 AgentSentry 연동 스킬.
---

# AgentSentry: AI-Native Self-Healing Telemetry

AgentSentry는 AI 코딩 에이전트(Cursor, Claude Code, Antigravity)가 서버 크래시와 인시던트를 직접 감지하고, 소스코드를 분석하여 즉시 자율 수리(Self-Healing)할 수 있도록 지원하는 AIOps 플랫폼입니다.

## 1. 장애 인시던트 모니터링 및 트리아지 (Tier-1 Triage)
- 사용자가 "현재 발생한 에러 있어?", "서버 상태 확인해줘"라고 요청하면 `list_incidents()` 툴을 호출합니다.
- 토큰 절약을 위해 1줄 다이제스트 표 형태로 요약 확인합니다.

## 2. 에러 정밀 분석 (Tier-2 Inspection)
- 특정 에러의 원인을 분석할 때는 `inspect_incident(incident_id)`를 호출합니다.
- 프레임 단위로 슬라이싱된 스택트레이스를 통해 에러 발생 지점의 파일명과 라인 번호를 확인합니다.

## 3. 자율 원인 진단 및 코드 패치 생성 (Autonomous Healing)
- 에러 해결을 위해 `get_root_cause_and_patch(incident_id)`를 호출합니다.
- 제시된 근본 원인(RCA)과 Git Diff 패치를 확인하고, 로컬 워크스페이스의 실제 코드를 수정합니다.

## 4. 검증 후 인시던트 해결 처리 (Resolution)
- 수정된 코드의 단위 테스트나 빌드를 실행하여 정상 동작을 확인한 후, `resolve_incident(incident_id, commit_hash)`를 호출하여 인시던트를 종결합니다.
