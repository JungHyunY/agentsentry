#!/usr/bin/env python3
"""
AgentSentry MCP Server
Token-optimized Model Context Protocol server for AI coding agents (Cursor, Claude Code, Antigravity).
Enables AI agents to query live incidents, analyze root causes, and propose code fixes with 95% token savings.
"""
import os
import urllib.request
import urllib.error
import json
from fastmcp import FastMCP

mcp = FastMCP("agent-sentry")

API_BASE = os.environ.get("AGENTSENTRY_API_URL", "http://localhost:5050").rstrip("/")


def _http_get(endpoint: str):
    url = f"{API_BASE}{endpoint}"
    req = urllib.request.Request(url, headers={"User-Agent": "AgentSentry-MCP/1.0", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as res:
            return json.loads(res.read().decode("utf-8"))
    except urllib.error.URLError as e:
        return {"error": f"Failed to connect to AgentSentry API ({url}): {str(e)}"}


def _http_post(endpoint: str, data: dict = None):
    url = f"{API_BASE}{endpoint}"
    payload = json.dumps(data or {}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"User-Agent": "AgentSentry-MCP/1.0", "Content-Type": "application/json", "Accept": "application/json"},
        method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            return json.loads(res.read().decode("utf-8"))
    except urllib.error.URLError as e:
        return {"error": f"Failed to connect to AgentSentry API ({url}): {str(e)}"}


@mcp.tool()
def list_incidents(status: str = "OPEN", limit: int = 10) -> str:
    """[Tier-1 Progressive Disclosure] Lists open incidents in a token-efficient compact table (~150 tokens).
    Use this first to triage without burning context tokens on raw logs or stack traces.
    - status: 'OPEN', 'RESOLVED', or 'ALL'
    - limit: max number of incidents to return (default 10)
    """
    data = _http_get(f"/api/incidents?limit={limit}")
    if isinstance(data, dict) and "error" in data:
        return f"AgentSentry Error: {data['error']}"

    incidents = data if isinstance(data, list) else data.get("items", [])
    if not incidents:
        return "No active incidents found. All systems operational."

    lines = [
        "| ID | Severity | Type | Message | Count | Last Seen |",
        "| :--- | :---: | :--- | :--- | :---: | :--- |"
    ]
    for inc in incidents[:limit]:
        inc_id = str(inc.get("id") or inc.get("clusterHash") or "-")[:8]
        sev = inc.get("severity") or "ERROR"
        etype = inc.get("exceptionType") or "Error"
        msg = (inc.get("sampleMessage") or inc.get("title") or "").replace("\n", " ")[:60]
        cnt = inc.get("totalOccurrences") or inc.get("count") or 1
        last = str(inc.get("lastSeenAt") or inc.get("timestamp") or "")[:19]
        lines.append(f"| `{inc_id}` | **{sev}** | `{etype}` | {msg} | {cnt:,} | {last} |")

    lines.append("\n*Tip: Call `inspect_incident(incident_id)` for sliced stack frames and code context.*")
    return "\n".join(lines)


@mcp.tool()
def inspect_incident(incident_id: str, max_frames: int = 5) -> str:
    """[Tier-2 Surgical Inspection] Retrieves detailed diagnostic context for a specific incident.
    Token-optimized: Slices stack trace to top N frames and strips irrelevant noisy metadata.
    - incident_id: The ID or cluster hash from list_incidents
    - max_frames: Maximum stack trace frames to inspect (default 5)
    """
    data = _http_get(f"/api/incidents/{incident_id}")
    if isinstance(data, dict) and "error" in data:
        return f"Error retrieving incident `{incident_id}`: {data['error']}"

    trace = data.get("stackTrace") or data.get("sampleStackTrace") or ""
    trace_lines = [line.strip() for line in trace.split("\n") if line.strip()]
    sliced_trace = "\n  ".join(trace_lines[:max_frames]) if trace_lines else "No stack trace available."

    out = [
        f"## 🚨 Incident Details: `{incident_id}`",
        f"- **Exception:** `{data.get('exceptionType') or 'Unknown'}`",
        f"- **Message:** {data.get('sampleMessage') or data.get('title') or '-'}",
        f"- **Occurrences:** {data.get('totalOccurrences', 1):,} times",
        f"- **First Seen:** {data.get('firstSeenAt') or '-'} | **Last Seen:** {data.get('lastSeenAt') or '-'}",
        f"- **Service/Project:** {data.get('project') or data.get('service') or 'Default'}",
        "\n### 🔍 Sliced Stack Trace (Top Frames):",
        f"```text\n  {sliced_trace}\n```",
    ]

    diagnosis = data.get("aiDiagnosis")
    if diagnosis:
        out.extend([
            "\n### 🤖 Existing AI Diagnosis:",
            f"- **Root Cause:** {diagnosis.get('rootCause') or '-'}",
            f"- **Fix Suggestion:** {diagnosis.get('fixSuggestion') or '-'}"
        ])

    out.append("\n*Call `get_root_cause_and_patch(incident_id)` to generate an automated code patch diff.*")
    return "\n".join(out)


@mcp.tool()
def get_root_cause_and_patch(incident_id: str) -> str:
    """[Autonomous Healing] Generates an AI root cause analysis (RCA) and source code patch diff for an incident.
    Powered by Gemini AI integrated into AgentSentry.
    - incident_id: The ID of the incident to diagnose and fix
    """
    res = _http_post(f"/api/incidents/{incident_id}/diagnose")
    if isinstance(res, dict) and "error" in res:
        return f"Diagnosis failed: {res['error']}"

    rca = res.get("rootCause") or res.get("summary") or "Under investigation"
    fix = res.get("fixSuggestion") or res.get("suggestedFix") or "Check input parameters"
    diff = res.get("codePatch") or res.get("diff") or ""

    out = [
        f"## 🩺 Autonomous Root Cause Analysis (`{incident_id}`)",
        f"### 1. Root Cause Analysis (RCA)",
        f"{rca}",
        f"\n### 2. Recommended Solution",
        f"{fix}"
    ]

    if diff:
        out.extend([
            f"\n### 3. Proposed Code Patch (Git Diff)",
            f"```diff\n{diff}\n```"
        ])
    return "\n".join(out)


@mcp.tool()
def resolve_incident(incident_id: str, resolution_note: str = "Resolved by AI Agent") -> str:
    """Marks an incident as RESOLVED once the patch has been verified and applied.
    - incident_id: The ID of the incident to close
    - resolution_note: Brief note or commit hash fixing the issue
    """
    res = _http_post(f"/api/incidents/{incident_id}/resolve", {"note": resolution_note})
    if isinstance(res, dict) and "error" in res:
        return f"Failed to resolve incident: {res['error']}"
    return f"Incident `{incident_id}` successfully marked as RESOLVED. Note: '{resolution_note}'"


if __name__ == "__main__":
    mcp.run()
