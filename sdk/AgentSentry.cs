using System.Net.Http.Json;

namespace AgentSentry.Client;

public class SentinelClient
{
    private readonly HttpClient _httpClient;
    private readonly string _endpoint;
    private readonly string _apiKey;
    private readonly string _projectId;

    public SentinelClient(string endpoint, string apiKey, string projectId)
    {
        _endpoint = endpoint.TrimEnd('/');
        _apiKey = apiKey;
        _projectId = projectId;
        _httpClient = new HttpClient();
    }

    public async Task CaptureExceptionAsync(Exception ex, string? customMessage = null)
    {
        var payload = new
        {
            apiKey = _apiKey,
            projectId = _projectId,
            logs = new[]
            {
                new
                {
                    logLevel = "ERROR",
                    exceptionType = ex.GetType().Name,
                    message = customMessage ?? ex.Message,
                    stackTrace = ex.StackTrace,
                    timestamp = DateTime.UtcNow
                }
            }
        };

        try
        {
            await _httpClient.PostAsJsonAsync($"{_endpoint}/api/v1/ingest", payload);
        }
        catch {}
    }
}
