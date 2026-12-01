Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  AgentSentry - 1-Click Update & Hot-Deploy Pipeline" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# Step 1: Rebuild Frontend
Write-Host "`n[1/4] Rebuilding Sentinel React UI..." -ForegroundColor Yellow
cd D:\projects\agent-sentry\src\sentinel-ui
npm run build
if ($LASTEXITCODE -ne 0) { Write-Host "프론트엔드 빌드 실패" -ForegroundColor Red; exit 1 }

# Step 2: Deploy to wwwroot
Write-Host "[2/4] Deploying static assets to wwwroot..." -ForegroundColor Yellow
Copy-Item -Path dist\* -Destination ..\AgentSentry.Api\wwwroot -Recurse -Force

# Step 3: Compile Backend
Write-Host "[3/4] Compiling .NET 10.0 AIOps Backend Engine..." -ForegroundColor Yellow
cd D:\projects\agent-sentry\src\AgentSentry.Api
dotnet build -c Release
if ($LASTEXITCODE -ne 0) { Write-Host "백엔드 컴파일 실패" -ForegroundColor Red; exit 1 }

# Step 4: Graceful Service Restart
Write-Host "[4/4] Gracefully restarting Sentinel on http://localhost:5050..." -ForegroundColor Yellow
Stop-Process -Name AgentSentry.Api -Force -ErrorAction SilentlyContinue
Start-Process dotnet -ArgumentList 'run --urls http://localhost:5050'

Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host "  [성공] AgentSentry이 최신 버전으로 업데이트되었습니다!" -ForegroundColor Green
Write-Host "  포털 주소: http://localhost:5050" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
