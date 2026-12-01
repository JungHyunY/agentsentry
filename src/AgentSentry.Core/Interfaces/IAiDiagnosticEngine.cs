using AgentSentry.Core.Models;

namespace AgentSentry.Core.Interfaces;

public interface IAiDiagnosticEngine
{
    Task<AiDiagnosis> DiagnoseIncidentAsync(IncidentCluster incident, List<LogEntry> recentLogs, string? modelName = null);
}
