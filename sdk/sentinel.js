export class Sentinel {
  constructor({ endpoint, apiKey, projectId }) {
    this.endpoint = endpoint.replace(/\/$/, '');
    this.apiKey = apiKey;
    this.projectId = projectId;
  }

  async captureException(error, message = null) {
    const payload = {
      apiKey: this.apiKey,
      projectId: this.projectId,
      logs: [{
        logLevel: 'ERROR',
        exceptionType: error.name || 'Error',
        message: message || error.message,
        stackTrace: error.stack,
        timestamp: new Date().toISOString()
      }]
    };

    try {
      await fetch(`${this.endpoint}/api/v1/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {}
  }
}
