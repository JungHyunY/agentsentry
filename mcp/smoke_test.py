"""E2E smoke test: start API, ingest errors, exercise MCP tool functions."""
import json, os, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.environ["AGENTSENTRY_API_URL"] = "http://localhost:5077"
sys.path.insert(0, os.path.join(ROOT, "mcp"))

api = subprocess.Popen(
    ["dotnet", "run", "--no-build", "--project", os.path.join(ROOT, "src", "AgentSentry.Api"), "--urls", "http://localhost:5077"],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
)
try:
    for _ in range(60):
        try:
            urllib.request.urlopen("http://localhost:5077/api/v1/incidents", timeout=2)
            break
        except Exception:
            time.sleep(1)
    else:
        raise SystemExit("API did not start")

    trace = "\n".join(f"   at Svc.Method{i}() in /src/Svc.cs:line {i * 10}" for i in range(20))
    body = {"logs": [{"logLevel": "ERROR", "message": "Object reference not set", "exceptionType": "NullReferenceException",
                      "stackTrace": trace, "source": "payment-api"} for _ in range(50)]}
    req = urllib.request.Request("http://localhost:5077/api/v1/ingest", json.dumps(body).encode(), {"Content-Type": "application/json"}, method="POST")
    print("ingest:", urllib.request.urlopen(req).read().decode()[:200])

    import agent_sentry_mcp as m
    listing = m.list_incidents(status="")
    print("--- list_incidents ---\n" + listing)
    short_id = listing.splitlines()[2].split("|")[1].strip()
    detail = m.inspect_incident(short_id, max_frames=3)
    print("--- inspect_incident ---\n" + detail)
    print("--- set_incident_status ---\n" + m.set_incident_status(short_id, "Resolved"))
    print("--- after resolve ---\n" + m.list_incidents(status="Resolved"))

    raw = urllib.request.urlopen("http://localhost:5077/api/v1/incidents").read().decode()
    print(f"\nTOKEN PROXY (chars): raw_api={len(raw)} mcp_list={len(listing)} mcp_detail={len(detail)}")
    assert "NullReferenceException" in listing and "more frames" in detail
    print("SMOKE TEST PASSED")
finally:
    api.terminate()
