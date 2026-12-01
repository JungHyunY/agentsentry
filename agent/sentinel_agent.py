#!/usr/bin/env python3
import argparse
import time
import os
import sys
import glob
import urllib.request
import json
import random
from datetime import datetime, timezone

def get_system_vitals():
    """Collects basic OS system health without heavy external dependencies"""
    vitals = {}
    try:
        # Memory / CPU approximation or basic platform info
        import platform
        vitals['os'] = f"{platform.system()} {platform.release()}"
        vitals['node'] = platform.node()
        vitals['python'] = platform.python_version()
    except Exception:
        pass
    return vitals

def tail_files_and_send(hub_url, project_id, pattern, interval=2.0, demo_mode=False):
    print("=" * 60)
    print("  [Nexus Sentinel] Autonomous OS Host Agent Active")
    print("=" * 60)
    print(f"* Hub Target URL : {hub_url}")
    print(f"* Project ID     : {project_id}")
    print(f"* File Watcher   : {pattern}")
    print(f"* Polling Cycle  : {interval}s")
    print(f"* System Host    : {get_system_vitals().get('node', 'localhost')} ({get_system_vitals().get('os', 'Unknown OS')})")
    print("-" * 60)
    print("Status: Actively monitoring system events and log files...")
    print("        (Press Ctrl+C in terminal to stop agent)\n")

    file_positions = {}
    demo_counter = 0

    while True:
        # 1. Demo Mode Generator (if enabled or no log files exist)
        if demo_mode:
            demo_counter += 1
            if demo_counter % 5 == 0:
                simulated_errors = [
                    ("DatabaseDeadlockException", "Transaction (Process ID 104) was deadlocked on lock resources with another process and has been chosen as the deadlock victim. Rerun the transaction.", "CRITICAL"),
                    ("RedisTimeoutException", "Timeout awaiting response for command: GET user_session_token_992 (timeout: 2500ms)", "ERROR"),
                    ("GrpcUnavailableException", "Status(StatusCode="Unavailable", Detail="failed to connect to all addresses target: auth-service-cluster.internal:50051")", "ERROR"),
                    ("OutOfMemoryError", "Java heap space / GC overhead limit exceeded during batch settlement job #4928", "CRITICAL")
                ]
                err_type, err_msg, err_level = random.choice(simulated_errors)
                logs_to_send = [{
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                    "logLevel": err_level,
                    "serviceName": "HostAgent-Daemon",
                    "environment": "os-agent-live",
                    "message": f"[Autonomous Alert] {err_msg}",
                    "exceptionType": err_type,
                    "stackTrace": f"at AutonomousSentinel.AgentWatcher.EmitTelemetry()\nat OS.Kernel.Diagnostics() in /Agent.cs:line {random.randint(40, 200)}"
                }]

                payload = json.dumps({"projectId": project_id, "logs": logs_to_send}).encode("utf-8")
                try:
                    req = urllib.request.Request(f"{hub_url}/api/ingest", data=payload, headers={"Content-Type": "application/json"})
                    with urllib.request.urlopen(req, timeout=5) as res:
                        print(f"[{datetime.now().strftime('%H:%M:%S')}] [DEMO EVENT] Sent {err_level} ({err_type}) -> Hub Status: {res.status}")
                except Exception as e:
                    print(f"[{datetime.now().strftime('%H:%M:%S')}] Failed to send demo event: {e}")

        # 2. File Tailer
        matched_files = glob.glob(pattern)
        for filepath in matched_files:
            if not os.path.isfile(filepath):
                continue

            last_pos = file_positions.get(filepath, os.path.getsize(filepath))
            current_size = os.path.getsize(filepath)

            if current_size > last_pos:
                with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                    f.seek(last_pos)
                    new_lines = f.readlines()
                    file_positions[filepath] = f.tell()

                logs_to_send = []
                for line in new_lines:
                    line_str = line.strip()
                    if not line_str:
                        continue

                    level = "INFO"
                    if any(k in line_str.upper() for k in ["ERROR", "EXCEPTION", "FATAL", "CRITICAL"]):
                        level = "ERROR"
                    elif "WARN" in line_str.upper():
                        level = "WARN"

                    logs_to_send.append({
                        "timestamp": datetime.now(timezone.utc).isoformat(),
                        "logLevel": level,
                        "serviceName": os.path.basename(filepath),
                        "environment": "host-agent",
                        "message": line_str,
                        "exceptionType": "HostAgentFileLog" if level == "ERROR" else None,
                        "stackTrace": line_str if level == "ERROR" else None
                    })

                if logs_to_send:
                    payload = json.dumps({"projectId": project_id, "logs": logs_to_send}).encode("utf-8")
                    try:
                        req = urllib.request.Request(f"{hub_url}/api/ingest", data=payload, headers={"Content-Type": "application/json"})
                        with urllib.request.urlopen(req, timeout=5) as res:
                            print(f"[{datetime.now().strftime('%H:%M:%S')}] Forwarded {len(logs_to_send)} log lines from {os.path.basename(filepath)} -> Sentinel Hub Status: {res.status}")
                    except Exception as e:
                        print(f"[{datetime.now().strftime('%H:%M:%S')}] Failed to send logs to hub: {e}")

        time.sleep(interval)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Nexus Sentinel Autonomous OS Host Agent")
    parser.add_argument("--hub", default="http://localhost:5050", help="Nexus Sentinel Hub URL")
    parser.add_argument("--project", default="proj-sentinel-demo", help="Target Project ID")
    parser.add_argument("--watch", default="./logs/*.log", help="Glob pattern for log files to watch")
    parser.add_argument("--interval", type=float, default=2.0, help="Polling interval in seconds")
    parser.add_argument("--demo", action="store_true", help="Enable demo telemetry pulse generation")
    args = parser.parse_args()

    tail_files_and_send(args.hub, args.project, args.watch, args.interval, args.demo)
