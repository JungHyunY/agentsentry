Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Nexus Sentinel - OS Host Agent 1-Click Launcher         " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$hubUrl = "http://localhost:5050"
$projId = "proj-sentinel-demo"
$watchPath = "C:\logs\*.log"

Write-Host "1. 일반 로그 파일 실시간 감시 모드 실행" -ForegroundColor Yellow
Write-Host "2. 실시간 에러 자동 생성 데모 모드 (Demo Telemetry Pulse)" -ForegroundColor Yellow
Write-Host ""
$choice = Read-Host "실행할 모드를 선택하세요 (1 또는 2, 기본값 2)"

if ($choice -eq "1") {
    python D:\projects\agent-sentry\agent\sentinel_agent.py --hub $hubUrl --project $projId --watch $watchPath
} else {
    python D:\projects\agent-sentry\agent\sentinel_agent.py --hub $hubUrl --project $projId --watch $watchPath --demo
}
