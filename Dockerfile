# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/ui
COPY src/sentinel-ui/package*.json ./
RUN npm install
COPY src/sentinel-ui/ ./
RUN npm run build

# Stage 2: Build and Publish .NET 10 Backend
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend-build
WORKDIR /app
COPY src/BluewardSentinel.Core/ src/BluewardSentinel.Core/
COPY src/BluewardSentinel.Infrastructure/ src/BluewardSentinel.Infrastructure/
COPY src/BluewardSentinel.Api/ src/BluewardSentinel.Api/
COPY BluewardSentinel.slnx ./

# Copy compiled frontend into Api/wwwroot
COPY --from=frontend-build /app/ui/dist src/BluewardSentinel.Api/wwwroot/

RUN dotnet publish src/BluewardSentinel.Api/BluewardSentinel.Api.csproj -c Release -o /app/publish

# Stage 3: Production Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=backend-build /app/publish ./

# Expose Sentinel Port
EXPOSE 5050
ENV ASPNETCORE_URLS=http://0.0.0.0:5050

# SQLite BigData Persistence Volume
VOLUME ["/root/.local/share/BluewardSentinel"]

ENTRYPOINT ["dotnet", "BluewardSentinel.Api.dll"]
