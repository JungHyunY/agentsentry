import React, { useState, useEffect } from 'react';
import { Terminal, Code2, Server, Cpu, Shield, Copy, Check, Sparkles, Monitor, Layers, ArrowRight, Bell, Send, Trash2, Plus, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { fetchWebhooks, saveWebhook, deleteWebhook, testWebhook } from '../services/api';

export default function IntegrationHubView({ isLight, selectedProject }) {
  const [activeTab, setActiveTab] = useState('sdk'); // sdk, agent, curl, webhook
  const [copiedKey, setCopiedKey] = useState('');

  // Webhook state
  const [webhooks, setWebhooks] = useState([]);
  const [newWebhookName, setNewWebhookName] = useState('');
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  const [newWebhookSeverity, setNewWebhookSeverity] = useState('Critical');
  const [isSavingWebhook, setIsSavingWebhook] = useState(false);
  const [testingWebhookId, setTestingWebhookId] = useState(null);
  const [webhookMsg, setWebhookMsg] = useState(null);

  const projId = selectedProject?.id || 'PROJECT_ID';
  const apiKey = selectedProject?.apiKey || 'sk_sentinel_live_key';

  useEffect(() => {
    if (activeTab === 'webhook') {
      loadWebhooks();
    }
  }, [activeTab]);

  const loadWebhooks = async () => {
    try {
      const data = await fetchWebhooks();
      setWebhooks(data);
    } catch (err) {
      console.error('Failed to load webhooks:', err);
    }
  };

  const handleAddWebhook = async (e) => {
    e.preventDefault();
    if (!newWebhookUrl.trim()) return;
    setIsSavingWebhook(true);
    setWebhookMsg(null);
    try {
      await saveWebhook({
        name: newWebhookName.trim() || '모바일 알림 웹훅',
        url: newWebhookUrl.trim(),
        targetSeverity: newWebhookSeverity,
        isEnabled: true
      });
      setNewWebhookName('');
      setNewWebhookUrl('');
      setWebhookMsg({ type: 'success', text: '웹훅이 성공적으로 등록되었습니다.' });
      await loadWebhooks();
    } catch (err) {
      setWebhookMsg({ type: 'error', text: err.message || '웹훅 등록 실패' });
    } finally {
      setIsSavingWebhook(false);
    }
  };

  const handleDeleteWebhook = async (id) => {
    try {
      await deleteWebhook(id);
      await loadWebhooks();
    } catch (err) {
      alert('웹훅 삭제 실패: ' + err.message);
    }
  };

  const handleTestWebhook = async (id) => {
    setTestingWebhookId(id);
    setWebhookMsg(null);
    try {
      await testWebhook(id);
      setWebhookMsg({ type: 'success', text: '모바일/슬랙 테스트 알림이 성공적으로 발송되었습니다!' });
    } catch (err) {
      setWebhookMsg({ type: 'error', text: '테스트 발송 실패: ' + err.message });
    } finally {
      setTestingWebhookId(null);
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const csharpSdkCode = `// 1. NuGet 패키지 설치
// dotnet add package NexusSentinel.Client

// 2. Program.cs 설정 (1줄 등록)
builder.Services.AddNexusSentinel(options => {
    options.HubUrl = "http://localhost:5050";
    options.ProjectId = "${projId}";
    options.ApiKey = "${apiKey}";
});

// 3. 미들웨어 등록 (자동 예외 포착 & AIOps 전송)
app.UseNexusSentinel();`;

  const nodeSdkCode = `// 1. npm 패키지 설치
// npm install @nexus-sentinel/node-sdk

import { initNexusSentinel } from '@nexus-sentinel/node-sdk';

const sentinel = initNexusSentinel({
  hubUrl: 'http://localhost:5050',
  projectId: '${projId}',
  apiKey: '${apiKey}'
});

// 2. Express 에러 핸들러 미들웨어
app.use(sentinel.errorHandler());`;

  const osAgentCode = `# Windows / Mac 백그라운드 파일 감시 에이전트 실행
# 지정한 로그 파일(*.log)의 신규 에러를 실시간으로 센티넬 허브로 포워딩합니다.

# [Windows PowerShell]
cd D:\projects\agent-sentry\agent
python sentinel_agent.py --hub "http://localhost:5050" --project "${projId}" --watch "C:\logs\*.log"

# [Mac / Linux Terminal]
python3 sentinel_agent.py --hub "http://localhost:5050" --project "${projId}" --watch "/var/log/app/*.log"`;

  const curlCode = `curl -X POST "http://localhost:5050/api/ingest" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "${projId}",
    "logs": [
      {
        "timestamp": "2026-09-03T10:00:00Z",
        "logLevel": "ERROR",
        "serviceName": "PaymentService",
        "environment": "production",
        "message": "Database connection timeout after 3000ms",
        "exceptionType": "TimeoutException",
        "stackTrace": "at PaymentGateway.ProcessPayment() in /Payment.cs:line 88"
      }
    ]
  }'`;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className={`p-6 rounded-3xl border shadow-sm ${
        isLight ? 'bg-gradient-to-r from-[#6b7f42] via-[#556832] to-[#8a9a5b] text-white border-[#6b7f42]' : 'bg-gradient-to-r from-[#18181b] via-[#1e2024] to-[#0f1113] text-white border-slate-800'
      }`}>
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-2xl bg-white/20 backdrop-blur-md">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">Nexus Sentinel 텔레메트리 수집 연동 가이드</h2>
        </div>
        <p className="text-xs text-blue-100 max-w-2xl leading-relaxed">
          앱에 직접 심는 <strong>In-App SDK</strong>와 서버에 상주하는 <strong>OS 호스트 에이전트</strong>를 자유롭게 조합하여,
          시스템 중단 없이 0.1초 만에 분산 로그와 이상 징후를 실시간 수집하세요.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b pb-3 border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('sdk')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'sdk'
              ? 'bg-[#6b7f42] text-white shadow-md shadow-[#6b7f42]/25'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>1. 앱 내장 SDK (In-App SDK)</span>
        </button>

        <button
          onClick={() => setActiveTab('agent')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'agent'
              ? 'bg-[#6b7f42] text-white shadow-md shadow-[#6b7f42]/25'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <Monitor className="w-4 h-4" />
          <span>2. OS 호스트 에이전트 (Windows / Mac)</span>
        </button>

        <button
          onClick={() => setActiveTab('curl')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'curl'
              ? 'bg-[#6b7f42] text-white shadow-md shadow-[#6b7f42]/25'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>3. REST API / cURL</span>
        </button>

        <button
          onClick={() => setActiveTab('webhook')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'webhook'
              ? 'bg-[#6b7f42] text-white shadow-md shadow-[#6b7f42]/25'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>4. Webhook 알림 브리지 (Mobile/Slack)</span>
        </button>
      </div>

      {/* Content for SDK */}
      {activeTab === 'sdk' && (
        <div className="grid grid-cols-2 gap-6">
          {/* C# .NET SDK */}
          <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} space-y-4`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-indigo-500" />
                <h3 className="text-sm font-bold">C# / ASP.NET Core</h3>
              </div>
              <button
                onClick={() => copyToClipboard(csharpSdkCode, 'csharp')}
                className="text-xs text-[#6b7f42] dark:text-[#8a9a5b] flex items-center gap-1 font-semibold"
              >
                {copiedKey === 'csharp' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'csharp' ? '복사됨' : '코드 복사'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed">
              {csharpSdkCode}
            </pre>
          </div>

          {/* Node.js / React */}
          <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} space-y-4`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <h3 className="text-sm font-bold">Node.js / Express</h3>
              </div>
              <button
                onClick={() => copyToClipboard(nodeSdkCode, 'node')}
                className="text-xs text-[#6b7f42] dark:text-[#8a9a5b] flex items-center gap-1 font-semibold"
              >
                {copiedKey === 'node' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'node' ? '복사됨' : '코드 복사'}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed">
              {nodeSdkCode}
            </pre>
          </div>
        </div>
      )}

      {/* Content for OS Agent */}
      {activeTab === 'agent' && (
        <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} space-y-4`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Monitor className="w-4 h-4 text-[#6b7f42] dark:text-[#8a9a5b]" />
                <span>OS 백그라운드 파일 감시 에이전트 (Host Agent)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                소스코드를 수정할 수 없는 레거시 서버나 분산 VM에서 로그 파일(*.log)을 실시간 감시하여 센티넬로 전송합니다.
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(osAgentCode, 'agent')}
              className="text-xs text-[#6b7f42] dark:text-[#8a9a5b] flex items-center gap-1 font-semibold"
            >
              {copiedKey === 'agent' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'agent' ? '복사됨' : '명령어 복사'}</span>
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed">
            {osAgentCode}
          </pre>
        </div>
      )}

      {/* Content for cURL */}
      {activeTab === 'curl' && (
        <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Standard HTTP POST Telemetry Ingest</h3>
            <button
              onClick={() => copyToClipboard(curlCode, 'curl')}
              className="text-xs text-[#6b7f42] dark:text-[#8a9a5b] flex items-center gap-1 font-semibold"
            >
              {copiedKey === 'curl' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'curl' ? '복사됨' : 'cURL 복사'}</span>
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed">
            {curlCode}
          </pre>
        </div>
      )}

      {/* Content for Webhook Alert Bridge */}
      {activeTab === 'webhook' && (
        <div className="space-y-6">
          {/* Status Message */}
          {webhookMsg && (
            <div className={`p-4 rounded-2xl border flex items-center gap-3 text-xs ${
              webhookMsg.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-800 text-emerald-200'
                : 'bg-rose-950/80 border-rose-800 text-rose-200'
            }`}>
              {webhookMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
              <span>{webhookMsg.text}</span>
            </div>
          )}

          {/* Add Webhook Form */}
          <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} space-y-4`}>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#6b7f42] dark:text-[#8a9a5b]" />
              <h3 className="text-sm font-bold">신규 Webhook 채널 등록 (Mobile / Slack / Discord)</h3>
            </div>
            <p className="text-xs text-slate-500">
              Critical 인시던트 또는 이상 징후 급증(Anomaly Spike)이 발생할 때 스마트폰(Slack/Discord/Telegram/커스텀 푸시)으로 즉시 경보를 발송합니다.
            </p>

            <form onSubmit={handleAddWebhook} className="space-y-3 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">웹훅 이름</label>
                  <input
                    type="text"
                    value={newWebhookName}
                    onChange={(e) => setNewWebhookName(e.target.value)}
                    placeholder="예: SRE 모바일 슬랙 알림"
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none border transition ${
                      isLight ? 'bg-slate-50 border-slate-300 text-slate-800 focus:border-[#6b7f42]' : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-[#6b7f42]'
                    }`}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Webhook URL (Slack, Discord, Mobile Gateway)</label>
                  <input
                    type="url"
                    required
                    value={newWebhookUrl}
                    onChange={(e) => setNewWebhookUrl(e.target.value)}
                    placeholder="https://hooks.slack.com/services/... 또는 https://discord.com/api/webhooks/..."
                    className={`w-full rounded-xl px-3 py-2 text-xs outline-none border transition ${
                      isLight ? 'bg-slate-50 border-slate-300 text-slate-800 focus:border-[#6b7f42]' : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-[#6b7f42]'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold text-slate-500">발송 트리거 기준:</span>
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="severity"
                      value="Critical"
                      checked={newWebhookSeverity === 'Critical'}
                      onChange={() => setNewWebhookSeverity('Critical')}
                      className="accent-[#6b7f42]"
                    />
                    <span>Critical 인시던트 & Anomaly Spike 급증 시에만 발송</span>
                  </label>
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="severity"
                      value="All"
                      checked={newWebhookSeverity === 'All'}
                      onChange={() => setNewWebhookSeverity('All')}
                      className="accent-[#6b7f42]"
                    />
                    <span>모든 인시던트 발생 시 발송</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSavingWebhook}
                  className="px-4 py-2 bg-[#6b7f42] hover:bg-[#556832] text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isSavingWebhook ? '등록 중...' : 'Webhook 등록'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Webhook List */}
          <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'} space-y-4`}>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                등록된 Webhook 채널 목록 ({webhooks.length}개)
              </h4>
              <button
                onClick={loadWebhooks}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {webhooks.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs border border-dashed rounded-xl">
                등록된 알림 Webhook이 없습니다. 상단에서 Slack 또는 Discord 웹훅을 등록하세요.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {webhooks.map((wh) => (
                  <div key={wh.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs">{wh.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#6b7f42]/15 text-[#3d4b1f] dark:text-[#8a9a5b] border border-[#6b7f42]/30">
                          {wh.targetSeverity}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono truncate max-w-lg mt-0.5">
                        {wh.url}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleTestWebhook(wh.id)}
                        disabled={testingWebhookId === wh.id}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1"
                      >
                        <Send className={`w-3.5 h-3.5 ${testingWebhookId === wh.id ? 'animate-spin' : ''}`} />
                        <span>{testingWebhookId === wh.id ? '전송 중...' : '테스트 발송'}</span>
                      </button>

                      <button
                        onClick={() => handleDeleteWebhook(wh.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-xl transition"
                        title="웹훅 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
