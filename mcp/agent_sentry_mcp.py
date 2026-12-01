#!/usr/bin/env python3
"""
AgentSentry MCP Server.
Token-optimized MCP bridge for AI coding agents.
Pattern: compact list -> sliced detail -> on-demand diagnosis.
"""
import json
import os
import urllib.error
import urllib.request

from fastmcp import FastMCP

mcp = FastMCP("agent-sentry")

API_BASE = os.environ.get("AGENTSENTRY_API_URL", "http://localhost:5050").rstrip("/") + "/api/v1"


def _request(method: str, path: str, body: dict | None = None, timeout: int = 15):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(
        f"{API_BASE}{path}",
        data=data,
        method=method,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            raw = res.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        return {"error": f"HTTP {e.code}: {e.read().decode('utf-8', 'ignore')[:200]}"}
    except urllib.error.URLError as e:
        return {"error": f"Cannot reach AgentSentry at {API_BASE}: {e.reason}"}


def _one_line(text: str | None, limit: int) -> str:
    return (text or "").replace("\n", " ").replace("|", "/").strip()[:limit]


@mcp.tool()
def list_incidents(status: str = "Open", severity: str = "", limit: int = 10) -> str:
    """Tier 1: compact table of incident clusters (~150 tokens). Call this first.
    status: Open | Investigating | Resolved | Ignored | "" (all). severity: Critical | High | Medium | Low | "".
    """
    query = "&".join(f"{k}={v}" for k, v in (("status", status), ("severity", severity)) if v)
    data = _request("GET", f"/incidents{'?' + query if query else ''}")
    if isinstance(data, dict) and "error" in data:
        return data["error"]
    if not data:
        return "No incidents."

    rows = ["| id | sev | type | title | count | last_seen_utc |", "|---|---|---|---|---|---|"]
    for inc in data[:limit]:
        rows.append(
            f"| {inc['id'][:8]} | {inc.get('severity')} | {_one_line(inc.get('exceptionType'), 30)} "
            f"| {_one_line(inc.get('title'), 60)} | {inc.get('occurrenceCount', 1)} | {str(inc.get('lastSeenUtc', ''))[:19]} |"
        )
    if len(data) > limit:
        rows.append(f"... {len(data) - limit} more")
    return "\n".join(rows)


def _resolve_id(short_id: str) -> str | None:
    if len(short_id) >= 32:
        return short_id
    data = _request("GET", "/incidents")
    if isinstance(data, dict):
        return None
    matches = [i["id"] for i in data if i["id"].startswith(short_id)]
    return matches[0] if len(matches) == 1 else None


@mcp.tool()
def inspect_incident(incident_id: str, max_frames: int = 5) -> str:
    """Tier 2: one incident with stack trace sliced to top frames. Accepts the 8-char id from list_incidents."""
    full_id = _resolve_id(incident_id)
    if not full_id:
        return f"Incident '{incident_id}' not found or ambiguous."
    inc = _request("GET", f"/incidents/{full_id}")
    if "error" in inc:
        return inc["error"]

    frames = [l.strip() for l in (inc.get("sampleStackTrace") or "").splitlines() if l.strip()]
    out = [
        f"id: {full_id}",
        f"project: {inc.get('projectName')} ({inc.get('environment')})",
        f"type: {inc.get('exceptionType')} | severity: {inc.get('severity')} | status: {inc.get('status')}",
        f"count: {inc.get('occurrenceCount')} | velocity/min: {inc.get('recentVelocityPerMin')}",
        f"message: {_one_line(inc.get('sampleMessage') or inc.get('title'), 300)}",
        "stack (top frames):",
        *[f"  {f}" for f in frames[:max_frames]],
    ]
    if len(frames) > max_frames:
        out.append(f"  ... {len(frames) - max_frames} more frames")
    diag = inc.get("diagnosis")
    if diag:
        out.append(f"cached_root_cause: {_one_line(diag.get('rootCause'), 300)}")
    return "\n".join(out)


@mcp.tool()
def diagnose_incident(incident_id: str) -> str:
    """Tier 3: run server-side AI root-cause analysis. Returns root cause, steps and suggested fix."""
    full_id = _resolve_id(incident_id)
    if not full_id:
        return f"Incident '{incident_id}' not found or ambiguous."
    diag = _request("POST", f"/incidents/{full_id}/diagnose", timeout=60)
    if "error" in diag:
        return diag["error"]

    out = [
        f"root_cause: {diag.get('rootCause')}",
        f"impact: {diag.get('impactScope')}",
        f"confidence: {diag.get('confidencePercentage')}% ({diag.get('modelUsed')})",
        "steps:",
        *[f"  {i + 1}. {s}" for i, s in enumerate(diag.get("remediationSteps") or [])],
    ]
    if diag.get("suggestedCodeFix"):
        out += ["suggested_fix:", diag["suggestedCodeFix"]]
    return "\n".join(out)


@mcp.tool()
def set_incident_status(incident_id: str, status: str = "Resolved") -> str:
    """Update status after a verified fix. status: Open | Investigating | Resolved | Ignored."""
    full_id = _resolve_id(incident_id)
    if not full_id:
        return f"Incident '{incident_id}' not found or ambiguous."
    res = _request("PATCH", f"/incidents/{full_id}/status", {"status": status})
    return res.get("error") or f"{full_id[:8]} -> {status}"


if __name__ == "__main__":
    mcp.run()
