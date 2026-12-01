# AgentSentry 🛡️

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Engine: .NET 10](https://img.shields.io/badge/.NET-10.0-512BD4.svg)](https://dotnet.microsoft.com/)
[![Protocol: FastMCP](https://img.shields.io/badge/Protocol-FastMCP-orange.svg)](https://github.com/jlowin/fastmcp)
[![Frontend: React + Vite](https://img.shields.io/badge/UI-Vite_%2B_Tailwind-646CFF.svg)](https://vitejs.dev/)

> **Lightweight, AI-Native Telemetry & Autonomous Incident Diagnosis Platform.**
> Real-time crash ingestion, deterministic error clustering, and autonomous code patch generation via Model Context Protocol (MCP).

---

## Overview

Traditional crash logging solutions were designed for manual inspection via browser dashboards. When modern AI coding agents (Cursor, Claude Code, Antigravity) are connected to raw logs, verbose stack traces and repeated error entries quickly exhaust context budgets.

**AgentSentry is engineered agent-first:**
- **Compact Architecture:** Runs on a single .NET 10 service backed by SQLite. Starts in seconds with less than 100MB memory.
- **Token-Optimized MCP Design:** Two-tier progressive disclosure returns compact tables and sliced stack traces instead of raw JSON (measured ~7x smaller for a single incident; the gap grows with stack depth and incident count).
- **Autonomous Healing Loop:** Groups high-frequency errors into unique incidents and generates root cause analysis (RCA) along with git diff suggestions.

---

## Architecture Overview

```mermaid
flowchart LR
    App[Applications & Host Logs] -->|SDK / Log Tail| Ingest[AgentSentry Ingest API\n.NET 10 Engine]
    Ingest --> Cluster[Deterministic Error Clustering\nFingerprint Hashing]
    Cluster --> DB[(SQLite / In-Memory)]
    DB --> UI[Linear-Style Web Dashboard\nReact + Tailwind]
    DB --> MCP[AgentSentry MCP Server\nFastMCP Protocol]
    MCP -->|Progressive Disclosure| Agent[AI Coding Agents\nCursor / Claude Code / Antigravity]
    Agent -->|Autonomous Patch| Codebase[Source Code Repository]
```

---

## Token-Optimized MCP Design

AgentSentry solves the context bloat problem with a **two-tier progressive disclosure pattern**:

### 1. Tier-1 Triage (`list_incidents`)
Instead of flooding the agent with raw JSON logs, the MCP server returns a condensed markdown table:
```text
| ID | Severity | Type | Message | Count | Last Seen |
| `a8f102c4` | CRITICAL | NullReferenceException | Object reference not set to an instance... | 14,230 | 2026-12-01 11:00:23 |
| `b92d77e1` | ERROR | TimeoutException | Database query timed out after 30s | 512 | 2026-12-01 10:58:11 |
```
*Measured: 200 chars vs 1,482 chars of raw API JSON for one incident.*

### 2. Tier-2 Surgical Inspection (`inspect_incident`)
The agent requests details only for the incident it investigates. The server slices the stack trace to the top relevant frames and omits repetitive noisy metadata.

### 3. On-Demand Diagnosis (`diagnose_incident`)
Generates an AI root cause diagnosis and git diff patch directly inside the agent session:
```diff
--- a/src/Services/PaymentService.cs
+++ b/src/Services/PaymentService.cs
@@ -42,3 +42,4 @@
- return account.Balance;
+ return account?.Balance ?? 0m;
```

---

## Quickstart

### Option 1: Docker (Recommended)
```bash
git clone https://github.com/JungHyunY/agentsentry.git
cd agentsentry
docker compose up -d
```
Access the web dashboard at `http://localhost:5050`.

### Option 2: Local .NET CLI
```bash
# 1. Start the API
dotnet run --project src/AgentSentry.Api --urls http://localhost:5050

# 2. (Optional) Run the host log monitoring agent
python agent/sentinel_agent.py --watch "C:/logs/*.log"
```

---

## Connecting Your AI Coding Agent

### 1. Cursor (`.cursor/mcp.json`)
Add to your project's `.cursor/mcp.json`:
```json
{
  "mcpServers": {
    "agent-sentry": {
      "command": "python",
      "args": ["/path/to/agentsentry/mcp/agent_sentry_mcp.py"],
      "env": {
        "AGENTSENTRY_API_URL": "http://localhost:5050"
      }
    }
  }
}
```

### 2. Claude Code / Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "agent-sentry": {
      "command": "python",
      "args": ["/path/to/agentsentry/mcp/agent_sentry_mcp.py"]
    }
  }
}
```

### 3. Google Antigravity
Mount `SKILL.md` or register the MCP server in `mcp_config.json`.

---

## Available MCP Tools

| Tool | Purpose | Avg Tokens |
| :--- | :--- | :---: |
| `list_incidents(status, severity, limit)` | Compact table of incident clusters (accepts 8-char ids downstream) | ~50 tokens/row |
| `inspect_incident(id, max_frames)` | One incident, stack trace cut to top N frames | ~100 tokens |
| `diagnose_incident(id)` | Server-side AI root cause, remediation steps, suggested fix | varies |
| `set_incident_status(id, status)` | Open / Investigating / Resolved / Ignored | ~10 tokens |

---

## Application SDKs

Send exceptions and logs directly from your applications:

```csharp
// C# / .NET
using AgentSentry.Sdk;
AgentSentryClient.Initialize("http://localhost:5050", "my-service");
AgentSentryClient.CaptureException(ex);
```

```javascript
// Node.js
const { AgentSentry } = require('./sdk/sentinel.js');
AgentSentry.init('http://localhost:5050', 'web-api');
AgentSentry.captureException(err);
```

```python
# Python
from sdk.sentinel import AgentSentry
AgentSentry.init("http://localhost:5050", "worker-service")
AgentSentry.capture_exception(e)
```

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
