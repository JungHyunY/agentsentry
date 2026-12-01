import ApiKeyModal from './components/ApiKeyModal';
import SponsoredCard from './components/SponsoredCard';
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import IncidentsView from './components/IncidentsView';
import AnalyticsView from './components/AnalyticsView';
import LogStreamView from './components/LogStreamView';
import IntegrationHubView from './components/IntegrationHubView';
import AiDiagnosisDrawer from './components/AiDiagnosisDrawer';
import {
  fetchProjects,
  createProject,
  fetchIncidents,
  fetchIncidentById,
  updateIncidentStatus,
  diagnoseIncident,
  fetchLogs,
  fetchAnalyticsOverview,
  ingestLogs,
  ingestLogFile
} from './services/api';
import { AlertCircle, BarChart3, Terminal, Code2, ShieldCheck, RefreshCw, UploadCloud } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState('incidents'); // incidents, analytics, logs, integration

  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  const isLight = theme === 'light';

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedProject?.id) {
      loadProjectData(selectedProject.id);
    }
  }, [selectedProject?.id]);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const projList = await fetchProjects();
      setProjects(projList);
      if (projList.length > 0) {
        setSelectedProject(projList[0]);
      }
    } catch (e) {
      console.error('Failed to load projects:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const loadProjectData = async (projId) => {
    try {
      const [incs, rawLogs, overview] = await Promise.all([
        fetchIncidents(projId),
        fetchLogs(projId, null, 100),
        fetchAnalyticsOverview(projId)
      ]);
      setIncidents(incs);
      setLogs(rawLogs);
      setMetrics(overview);
    } catch (e) {
      console.error('Failed to load project data:', e);
    }
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSimulateError = async () => {
    if (!selectedProject) return;
    setIsSimulating(true);
    try {
      const simulatedErrors = [
        {
          logLevel: 'ERROR',
          exceptionType: 'SqliteException',
          message: `SQLite Error 19: 'FOREIGN KEY constraint failed' at DocumentStore.CommitChunk(docId: ${Math.floor(Math.random() * 1000)})`,
          stackTrace: 'at Microsoft.Data.Sqlite.SqliteCommand.ExecuteNonQuery()\nat NoCodeRag.Infrastructure.SqliteVectorStore.IndexChunksAsync() in /SqliteVectorStore.cs:line 128',
          source: 'NexusRAG.VectorStore'
        },
        {
          logLevel: 'ERROR',
          exceptionType: 'HttpRequestException',
          message: 'Gemini API 429: Resource Exhausted (Quota limit reached for model gemini-2.5-flash)',
          stackTrace: 'at System.Net.Http.HttpClient.SendAsync()\nat NoCodeRag.Infrastructure.GeminiRagService.QueryRagAsync() in /GeminiRagService.cs:line 204',
          source: 'NexusRAG.AiClient'
        }
      ];
      await ingestLogs(selectedProject.id, simulatedErrors);
      await loadProjectData(selectedProject.id);
    } catch (e) {
      alert('시뮬레이션 에러 전송 실패: ' + e.message);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleDiagnose = async (incidentId, modelName) => {
    setIsDiagnosing(true);
    try {
      const diag = await diagnoseIncident(incidentId, modelName);
      if (selectedIncident && selectedIncident.id === incidentId) {
        setSelectedIncident((prev) => (prev ? { ...prev, diagnosis: diag } : null));
      }
      await loadProjectData(selectedProject.id);
    } catch (e) {
      alert('AI 진단 실패: ' + e.message);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleUpdateStatus = async (incidentId, newStatus) => {
    await updateIncidentStatus(incidentId, newStatus);
    if (selectedIncident && selectedIncident.id === incidentId) {
      setSelectedIncident((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    await loadProjectData(selectedProject.id);
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${
      isLight ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-slate-100'
    }`}>
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        onOpenCreateProject={() => setIsCreateProjectOpen(true)}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        onSimulateError={handleSimulateError}
        isSimulating={isSimulating}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
      />

      {/* Main Tab Navigation */}
      <div className={`border-b px-8 py-3 flex items-center justify-between sticky top-16 z-30 backdrop-blur-md ${
        isLight ? 'bg-white/80 border-slate-200' : 'bg-slate-900/80 border-slate-800'
      }`}>
        <div className="flex items-center gap-2">
          {[
            { id: 'incidents', label: '1. 인시던트 실시간 관제', icon: AlertCircle, count: incidents.length },
            { id: 'analytics', label: '2. 빅데이터 통계 & 히트맵', icon: BarChart3 },
            { id: 'logs', label: '3. 원시 로그 스트림 (Raw Logs)', icon: Terminal, count: logs.length },
            { id: 'integration', label: '4. 1줄 SDK 연동 허브', icon: Code2 }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  active
                    ? 'bg-[#6b7f42] text-white shadow-md shadow-[#6b7f42]/25'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    active ? 'bg-[#556832] text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => selectedProject && loadProjectData(selectedProject.id)}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#6b7f42] font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          데이터 갱신
        </button>
      </div>

      {/* Main Content Area */}
      <ApiKeyModal
        theme={theme}
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto p-8">
        {activeTab === 'incidents' && (
          <IncidentsView
            theme={theme}
            incidents={incidents}
            onSelectIncident={setSelectedIncident}
            selectedIncident={selectedIncident}
            onUpdateStatus={handleUpdateStatus}
            onDiagnose={handleDiagnose}
            isDiagnosing={isDiagnosing}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView theme={theme} metrics={metrics} />
        )}

        {activeTab === 'logs' && (
          <LogStreamView
            theme={theme}
            logs={logs}
            onRefresh={() => selectedProject && loadProjectData(selectedProject.id)}
            isRefreshing={isLoading}
          />
        )}

        {activeTab === 'integration' && (
          <IntegrationHubView theme={theme} selectedProject={selectedProject} />
        )}
      </main>

      {/* AI Diagnosis Slide-over Drawer */}
      <AiDiagnosisDrawer
        theme={theme}
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
        onDiagnose={handleDiagnose}
        isDiagnosing={isDiagnosing}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
