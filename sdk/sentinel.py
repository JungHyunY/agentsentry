import requests
import traceback
from datetime import datetime

class Sentinel:
    def __init__(self, endpoint: str, api_key: str, project_id: str):
        self.endpoint = endpoint.rstrip('/')
        self.api_key = api_key
        self.project_id = project_id

    def capture_exception(self, ex: Exception, message: str = None):
        payload = {
            "apiKey": self.api_key,
            "projectId": self.project_id,
            "logs": [{
                "logLevel": "ERROR",
                "exceptionType": type(ex).__name__,
                "message": message or str(ex),
                "stackTrace": traceback.format_exc(),
                "timestamp": datetime.utcnow().isoformat() + "Z"
            }]
        }
        try:
            requests.post(f"{self.endpoint}/api/v1/ingest", json=payload, timeout=3)
        except Exception:
            pass
