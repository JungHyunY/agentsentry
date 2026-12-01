# Blueward Sentinel 1-Click Production Publish Script
Write-Host "[1/3] React 관제 대시보드(sentinel-ui) 빌드 중..." -ForegroundColor Cyan
Set-Location "src/sentinel-ui"
npm install
npm run build
New-Item -ItemType Directory -Path "../AgentSentry.Api/wwwroot" -Force | Out-Null
Copy-Item -Path "dist/*" -Destination "../AgentSentry.Api/wwwroot" -Recurse -Force

Write-Host "[2/3] .NET 10 백엔드 바이너리 릴리즈 배포(Publish) 중..." -ForegroundColor Cyan
Set-Location "../../"
dotnet publish src/AgentSentry.Api/AgentSentry.Api.csproj -c Release -o ./publish

Write-Host "[3/3] 배포 패키지 생성 완료!" -ForegroundColor Green
Write-Host "배포 폴더: C:\Users\tpp63\agent-sentry\publish" -ForegroundColor Yellow
Write-Host "실행 방법: cd publish; dotnet AgentSentry.Api.dll --urls 'http://0.0.0.0:5050'" -ForegroundColor Yellow
