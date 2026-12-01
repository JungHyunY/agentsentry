# AgentSentry (유니콘 센티넬)

> **대용량 텔레메트리 실시간 수집, 장애 에러 군집화 및 Gemini AI 자율 진단 AIOps 플랫폼**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Engine: .NET 10](https://img.shields.io/badge/.NET-10.0-512BD4.svg)](https://dotnet.microsoft.com/)
[![AIOps Hub](https://img.shields.io/badge/AIOps-Gemini_2.5_Flash-cyan.svg)](http://localhost:5050)

---

## 1. 개요 (Overview)

**AgentSentry**은 마이크로서비스, 클라우드, 온프레미스 서버에서 발생하는 대용량 에러 로그와 텔레메트리를 실시간으로 수집하고, **유사 에러를 단일 인시던트로 자동 군집화(Clustering)**하여 AI가 **근본 원인(RCA)과 소스코드 수정안을 1초 만에 제시**하는 차세대 지능형 AIOps 플랫폼입니다.

---

## 2. 듀얼 텔레메트리 수집 아키텍처

1. **앱 내장 SDK (In-App SDK):** C#, Node.js, Python 애플리케이션 내부에서 정확한 호출 스택 및 요청 컨텍스트 전송
2. **OS 호스트 감시 에이전트 (Host Agent):** Windows/Mac 백그라운드에서 `*.log` 파일 실시간 테일링 및 시스템 메트릭 전송
3. **REST Ingest API:** `POST /api/ingest` 표준 JSON-RPC 및 cURL 호환

---

## 3. 빠른 시작

```bash
# 1. 백엔드 API 실행
cd src/AgentSentry.Api
dotnet run --urls http://localhost:5050

# 2. OS 호스트 에이전트 실행
cd agent
python sentinel_agent.py --watch "C:/logs/*.log"
```
