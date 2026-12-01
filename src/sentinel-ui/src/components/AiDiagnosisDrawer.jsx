import React, { useState } from 'react';
import { Sparkles, X, CheckCircle2, AlertOctagon, Code2, RefreshCw, Copy, Check, Shield, Database, Download } from 'lucide-react';
import { exportIncidentToRag } from '../services/api';

export default function AiDiagnosisDrawer({
  theme = 'light',
  incident,
  onClose,
  onDiagnose,
  isDiagnosing,
  onUpdateStatus
}) {
  const isLight = theme === 'light';
  const [modelName, setModelName] = useState('gemini-2.5-flash');
  const [copiedFix, setCopiedFix] = useState(false);
  const [isExportingRag, setIsExportingRag] = useState(false);
  const [ragExportResult, setRagExportResult] = useState(null);
  const [ragExportError, setRagExportError] = useState(null);

  if (!incident) return null;

  const diag = incident.diagnosis;

  const handleCopyFix = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedFix(true);
    setTimeout(() => setCopiedFix(false), 2000);
  };

  const handleDownloadPatch = (codeFix) => {
    const filename = `sentinel_patch_${incident.id.substring(0, 8)}.patch`;
    const patchContent = `# AgentSentry AI Generated Unified Patch
# Incident Title: ${incident.title}
# Incident ID: ${incident.id}
# Fingerprint: ${incident.fingerprint}
# Generated: ${new Date().toISOString()}
--- a/src/FixTarget.cs
+++ b/src/FixTarget.cs
@@ -0,0 +1,${codeFix.split('\n').length} @@
${codeFix.split('\n').map(line => `+ ${line}`).join('\n')}
`;
    const blob = new Blob([patchContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportToRag = async () => {
    if (!incident || !diag || isExportingRag) return;
    setIsExportingRag(true);
    setRagExportError(null);
    setRagExportResult(null);
    try {
      const res = await exportIncidentToRag(incident, diag);
      setRagExportResult(res);
    } catch (err) {
      setRagExportError(err.message || 'RAG 색인 중 오류가 발생했습니다.');
    } finally {
      setIsExportingRag(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div className={`w-full max-w-2xl h-full shadow-2xl flex flex-col border-l overflow-hidden ${
        isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
      }`}>
        {/* Drawer Header */}
        <div className={`p-5 border-b flex items-center justify-between ${
          isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-950/60'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/25">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-md">
                AI 장애 심층 진단 & 원인 분석
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">
                Fingerprint: {incident.fingerprint} (총 {incident.occurrenceCount}회 발생)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Incident Overview Card */}
          <div className={`p-4 rounded-2xl border space-y-2 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
          }`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white">{incident.title}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                incident.severity === 'Critical' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {incident.severity}
              </span>
            </div>
            <p className="font-mono text-[11px] text-slate-500">{incident.sampleMessage}</p>
          </div>

          {/* AI Trigger Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-semibold text-[11px]">진단 모델:</span>
              <select
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className={`rounded-xl px-2.5 py-1 text-xs font-mono border outline-none ${
                  isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-200'
                }`}
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (실시간 고속)</option>
                <option value="gemini-3.7-flash">Gemini 3.7 Flash (심층 추론)</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (플래그십)</option>
              </select>
            </div>

            <button
              onClick={() => onDiagnose(incident.id, modelName)}
              disabled={isDiagnosing}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-semibold shadow-md flex items-center gap-1.5 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDiagnosing ? 'animate-spin' : ''}`} />
              <span>{isDiagnosing ? 'AI 분석 중...' : 'AI 원인 분석 재실행'}</span>
            </button>
          </div>

          {/* Diagnosis Result View */}
          {diag ? (
            <div className="space-y-4">
              {/* RAG Knowledge Base Export Card */}
              <div className={`p-3.5 rounded-2xl border flex items-center justify-between transition ${
                isLight ? 'bg-gradient-to-r from-[#6b7f42]/10 to-emerald-500/10 border-[#6b7f42]/30' : 'bg-gradient-to-r from-[#6b7f42]/20 to-slate-900 border-[#6b7f42]/40'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#6b7f42] text-white flex items-center justify-center shadow-md shrink-0">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      AgentSentry RAG 지식 베이스 연동
                    </h5>
                    <p className="text-[10px] text-slate-500">
                      진단 분석 결과와 조치 코드를 RAG 지식 베이스로 즉시 전송하여 벡터 색인합니다.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleExportToRag}
                  disabled={isExportingRag}
                  className="px-3.5 py-1.5 bg-[#6b7f42] hover:bg-[#556832] text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5 transition disabled:opacity-50 shrink-0"
                >
                  <Database className={`w-3.5 h-3.5 ${isExportingRag ? 'animate-spin' : ''}`} />
                  <span>{isExportingRag ? 'RAG 색인 중...' : 'RAG 지식 베이스로 색인'}</span>
                </button>
              </div>

              {ragExportResult && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-800/80 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>[{ragExportResult.kbName}]</strong> 지식 베이스에 성공적으로 색인되었습니다! ({ragExportResult.chunkCount || 1}개 벡터 청크)
                  </span>
                </div>
              )}

              {ragExportError && (
                <div className="p-3 bg-rose-950/80 border border-rose-800/80 rounded-xl text-xs text-rose-200 flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{ragExportError}</span>
                </div>
              )}
              {/* Root Cause */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                isLight ? 'bg-purple-50/60 border-purple-200' : 'bg-purple-950/30 border-purple-800/40'
              }`}>
                <h4 className="font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  기술적 근본 원인 (Root Cause)
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  {diag.rootCause}
                </p>
              </div>

              {/* Impact Scope */}
              <div className={`p-4 rounded-2xl border space-y-1.5 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
              }`}>
                <h4 className="font-bold text-slate-800 dark:text-slate-200">영향 범위 (Impact Scope)</h4>
                <p className="text-slate-600 dark:text-slate-400">{diag.impactScope}</p>
              </div>

              {/* Step by step remediation */}
              {diag.remediationSteps && diag.remediationSteps.length > 0 && (
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">단계별 조치 가이드</h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {diag.remediationSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suggested Source Code Fix */}
              {diag.suggestedCodeFix && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-[#6b7f42] dark:text-[#8a9a5b]" />
                      제안 소스코드 수정 패치
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDownloadPatch(diag.suggestedCodeFix)}
                        className="text-[11px] px-2.5 py-1 bg-[#6b7f42]/15 text-[#3d4b1f] dark:text-[#8a9a5b] hover:bg-[#6b7f42]/25 rounded-lg flex items-center gap-1 font-semibold transition"
                        title="Unified Diff 형식의 .patch 파일 다운로드 (git apply 가능)"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>.patch 다운로드</span>
                      </button>
                      <button
                        onClick={() => handleCopyFix(diag.suggestedCodeFix)}
                        className="text-[11px] px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg flex items-center gap-1 font-semibold transition"
                      >
                        {copiedFix ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedFix ? '복사 완료' : '패치 복사'}</span>
                      </button>
                    </div>
                  </div>
                  <pre className="p-4 bg-slate-950 text-cyan-300 rounded-2xl font-mono text-[11px] overflow-x-auto shadow-md leading-relaxed">
                    {diag.suggestedCodeFix}
                  </pre>
                </div>
              )}

              {/* AgentSentry RAG Knowledge Base Sync */}
              <div className={`p-4 rounded-2xl border transition-all ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
              }`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        AgentSentry RAG 지식 베이스 동기화
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        장애 원인 분석 및 코드 패치 리포트를 RAG 벡터 저장소에 영구 보관합니다.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleExportToRag}
                    disabled={isExportingRag}
                    className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-500/20 flex items-center gap-1.5 transition shrink-0 cursor-pointer"
                  >
                    {isExportingRag ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>RAG 저장 중...</span>
                      </>
                    ) : (
                      <>
                        <Database className="w-3.5 h-3.5" />
                        <span>RAG 지식 저장</span>
                      </>
                    )}
                  </button>
                </div>

                {ragExportResult && (
                  <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      RAG 저장 완료! <strong>{ragExportResult.kbName}</strong> 지식 베이스에 색인되었습니다.
                    </span>
                  </div>
                )}

                {ragExportError && (
                  <div className="mt-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2 animate-in fade-in">
                    <AlertOctagon className="w-4 h-4 shrink-0" />
                    <span>{ragExportError}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 space-y-2 border border-dashed rounded-2xl">
              <Sparkles className="w-6 h-6 mx-auto text-purple-500 opacity-60" />
              <p>아직 AI 진단이 수행되지 않았습니다.</p>
              <p className="text-[11px]">상단의 [AI 원인 분석] 버튼을 눌러 근본 원인과 소스코드 패치를 확인하세요.</p>
            </div>
          )}

          {/* Raw StackTrace */}
          {incident.sampleStackTrace && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-slate-800 dark:text-slate-200">원본 스택 트레이스 (Stack Trace)</h4>
              <pre className="p-3 bg-slate-950 text-rose-300 font-mono text-[10px] rounded-xl overflow-x-auto max-h-48 leading-relaxed">
                {incident.sampleStackTrace}
              </pre>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className={`p-4 border-t flex items-center justify-between ${
          isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-950/60'
        }`}>
          <div className="flex gap-2">
            <button
              onClick={() => onUpdateStatus(incident.id, 'Resolved')}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              해결 완료(Resolved) 처리
            </button>
            <button
              onClick={() => onUpdateStatus(incident.id, 'Investigating')}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold shadow transition"
            >
              조사중으로 변경
            </button>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
