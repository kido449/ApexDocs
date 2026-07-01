'use client';

import React, { useState, useEffect } from 'react';
import { ApiEndpoint, API_ENDPOINTS } from '../data/docsData';

interface ApiPlaygroundProps {
  initialEndpoint?: ApiEndpoint;
}

export function ApiPlayground({ initialEndpoint }: ApiPlaygroundProps) {
  const [selectedId, setSelectedId] = useState(initialEndpoint?.id || API_ENDPOINTS[0].id);
  const endpoint = API_ENDPOINTS.find((ep) => ep.id === selectedId) || API_ENDPOINTS[0];

  const [activeTab, setActiveTab] = useState<'params' | 'headers' | 'body'>('params');
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [headerValues, setHeaderValues] = useState<Record<string, string>>({});
  const [requestBody, setRequestBody] = useState(endpoint.requestBody || '');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(endpoint.responseMock);
  const [latency, setLatency] = useState<number | null>(endpoint.latencyMs);
  const [statusCode, setStatusCode] = useState<number | null>(endpoint.statusCode);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    // Reset state when endpoint changes
    const initialParams: Record<string, string> = {};
    endpoint.queryParams?.forEach((p) => {
      initialParams[p.name] = p.defaultValue || '';
    });
    setParamValues(initialParams);

    const initialHeaders: Record<string, string> = {};
    endpoint.headers?.forEach((h) => {
      initialHeaders[h.name] = h.name === 'Authorization' ? 'Bearer apx_live_demo123' : 'application/json';
    });
    setHeaderValues(initialHeaders);
    setRequestBody(endpoint.requestBody || '');
    setResponse(endpoint.responseMock);
    setLatency(endpoint.latencyMs);
    setStatusCode(endpoint.statusCode);
  }, [endpoint]);

  const handleSendRequest = () => {
    setIsLoading(true);
    setResponse(null);
    setLatency(null);

    // Simulate real network latency
    const randomLatency = Math.floor(Math.random() * 80) + 60;
    setTimeout(() => {
      setIsLoading(false);
      setLatency(randomLatency);
      setStatusCode(endpoint.statusCode);
      setResponse(endpoint.responseMock);
    }, randomLatency + 300);
  };

  const handleCopyResponse = async () => {
    if (!response) return;
    try {
      await navigator.clipboard.writeText(response);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const methodColors = {
    GET: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
    POST: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
    PUT: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    DELETE: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  };

  return (
    <div className="rounded-2xl border border-border bg-card/90 shadow-2xl overflow-hidden glass-panel transition-all">
      {/* Header / Endpoint Selector */}
      <div className="p-4 bg-muted/70 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 rounded-full bg-cyan-500 animate-pulse" />
          <span className="text-sm font-bold tracking-tight">Interactive API Playground</span>
        </div>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="text-xs font-semibold bg-background text-foreground border border-border px-3 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer shadow-xs"
        >
          {API_ENDPOINTS.map((ep) => (
            <option key={ep.id} value={ep.id}>
              [{ep.method}] {ep.title}
            </option>
          ))}
        </select>
      </div>

      {/* URL / Method Bar */}
      <div className="p-4 bg-background flex flex-col sm:flex-row items-stretch sm:items-center gap-3 border-b border-border">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/60 border border-border font-mono text-xs sm:text-sm overflow-x-auto">
          <span className={`px-2 py-0.5 rounded text-xs font-bold border shrink-0 ${methodColors[endpoint.method]}`}>
            {endpoint.method}
          </span>
          <span className="text-muted-foreground shrink-0">https://api.apexdocs.dev</span>
          <span className="text-foreground font-semibold truncate">{endpoint.path}</span>
        </div>
        <button
          onClick={handleSendRequest}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-black" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Sending...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Send Request</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs for Request Builder */}
      <div className="flex border-b border-border bg-muted/40 px-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('params')}
          className={`py-2.5 px-3 border-b-2 transition-all ${
            activeTab === 'params'
              ? 'border-cyan-500 text-cyan-500'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Query Params ({endpoint.queryParams?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('headers')}
          className={`py-2.5 px-3 border-b-2 transition-all ${
            activeTab === 'headers'
              ? 'border-cyan-500 text-cyan-500'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Headers ({endpoint.headers?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('body')}
          className={`py-2.5 px-3 border-b-2 transition-all ${
            activeTab === 'body'
              ? 'border-cyan-500 text-cyan-500'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          JSON Body {endpoint.requestBody ? '(1)' : '(0)'}
        </button>
      </div>

      {/* Request Builder Content */}
      <div className="p-4 bg-background/50 border-b border-border min-h-[140px] max-h-[220px] overflow-y-auto text-xs">
        {activeTab === 'params' && (
          <div className="space-y-3">
            {!endpoint.queryParams || endpoint.queryParams.length === 0 ? (
              <p className="text-muted-foreground italic py-4 text-center">No query parameters required for this endpoint.</p>
            ) : (
              endpoint.queryParams.map((p) => (
                <div key={p.name} className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="w-1/3 flex items-center gap-1.5">
                    <span className="font-mono font-bold text-foreground">{p.name}</span>
                    {p.required ? (
                      <span className="text-[10px] text-rose-500 font-bold">*req</span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">opt</span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={paramValues[p.name] || ''}
                    onChange={(e) => setParamValues({ ...paramValues, [p.name]: e.target.value })}
                    placeholder={p.description}
                    className="flex-1 bg-muted px-3 py-1.5 rounded-lg border border-border font-mono text-foreground focus:outline-none focus:border-cyan-500"
                  />
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'headers' && (
          <div className="space-y-3">
            {!endpoint.headers || endpoint.headers.length === 0 ? (
              <p className="text-muted-foreground italic py-4 text-center">No headers required.</p>
            ) : (
              endpoint.headers.map((h) => (
                <div key={h.name} className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="w-1/3 font-mono font-bold text-foreground">{h.name}</div>
                  <input
                    type="text"
                    value={headerValues[h.name] || ''}
                    onChange={(e) => setHeaderValues({ ...headerValues, [h.name]: e.target.value })}
                    className="flex-1 bg-muted px-3 py-1.5 rounded-lg border border-border font-mono text-foreground focus:outline-none focus:border-cyan-500"
                  />
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'body' && (
          <div>
            {!endpoint.requestBody ? (
              <p className="text-muted-foreground italic py-4 text-center">This method does not accept a JSON body.</p>
            ) : (
              <textarea
                rows={5}
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                className="w-full font-mono bg-muted p-3 rounded-xl border border-border text-foreground focus:outline-none focus:border-cyan-500 resize-none text-xs leading-relaxed"
              />
            )}
          </div>
        )}
      </div>

      {/* Response Preview Section */}
      <div className="p-4 bg-[#0d1117] text-zinc-100 font-mono">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-zinc-400 font-sans font-semibold">Response Preview</span>
            {statusCode && (
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {statusCode} OK
              </span>
            )}
            {latency && (
              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-800 text-zinc-300">
                ⚡ {latency} ms
              </span>
            )}
          </div>
          <button
            onClick={handleCopyResponse}
            disabled={!response}
            className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-sans font-medium transition-colors"
          >
            {isCopied ? 'Copied JSON!' : 'Copy JSON'}
          </button>
        </div>

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-zinc-400 gap-3">
            <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-sans">Simulating gateway routing and SSL termination...</span>
          </div>
        ) : response ? (
          <pre className="text-xs text-cyan-300 overflow-x-auto leading-relaxed max-h-60 overflow-y-auto p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
            <code>{response}</code>
          </pre>
        ) : (
          <div className="py-8 text-center text-zinc-500 text-xs font-sans">
            Click &quot;Send Request&quot; above to execute live request against simulated gateway.
          </div>
        )}
      </div>
    </div>
  );
}
