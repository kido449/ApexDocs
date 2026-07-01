'use client';

import React, { useState } from 'react';
import { Sidebar } from '../../components/Sidebar';
import { ApiPlayground } from '../../components/ApiPlayground';
import { API_ENDPOINTS, ApiEndpoint } from '../../data/docsData';
import { CodeBlock } from '../../components/CodeBlock';

export default function ApiReferencePage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiEndpoint>(API_ENDPOINTS[0]);

  const methodColors = {
    GET: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
    POST: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
    PUT: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    DELETE: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  };

  return (
    <div className="max-w-7xl mx-auto flex-1 flex flex-col lg:flex-row w-full">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 px-4 sm:px-8 py-10 lg:py-12 overflow-hidden">
        <div className="space-y-4 mb-8 pb-6 border-b border-border/80">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-500 text-xs font-semibold border border-cyan-500/20">
            <span>REST API Reference v2.4</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
            API Endpoints & <span className="gradient-text">Live Playground</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
            All requests require an OAuth2 Bearer token in the <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">Authorization</code> header. Select an endpoint below to inspect its schema and test it live against our simulated gateway.
          </p>
        </div>

        {/* Master - Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Endpoint List (Left 5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1 mb-2">
              Available Endpoints ({API_ENDPOINTS.length})
            </h2>
            {API_ENDPOINTS.map((ep) => {
              const isSelected = ep.id === selectedEndpoint.id;
              return (
                <div
                  key={ep.id}
                  onClick={() => setSelectedEndpoint(ep)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-cyan-500/10 border-cyan-500/40 shadow-lg shadow-cyan-500/10 translate-x-1'
                      : 'glass-card hover:bg-muted/60 border-border/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${methodColors[ep.method]}`}>
                      {ep.method}
                    </span>
                    <span className="text-[11px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border">
                      {ep.category}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-foreground mb-1">{ep.title}</div>
                  <div className="font-mono text-xs text-muted-foreground truncate mb-2">{ep.path}</div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {ep.description}
                  </p>
                </div>
              );
            })}

            {/* Authentication Notice Card */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 mt-6 space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-amber-500">
                <span>⚠️ Rate Limiting Notice</span>
              </div>
              <p className="text-xs leading-relaxed">
                Standard API keys are limited to 1,000 requests per minute per IP address. Exceeding this will return HTTP <code className="font-mono font-bold">429 Too Many Requests</code>.
              </p>
            </div>
          </div>

          {/* Schema & Playground (Right 7 cols) */}
          <div className="lg:col-span-7 space-y-6 lg:sticky lg:top-24">
            <div className="p-1">
              <h2 className="text-lg font-bold text-foreground flex items-center justify-between">
                <span>Testing: <code className="font-mono text-cyan-500">{selectedEndpoint.path}</code></span>
                <span className="text-xs font-mono text-muted-foreground font-normal">ID: {selectedEndpoint.id}</span>
              </h2>
            </div>

            {/* Live Interactive Playground */}
            <ApiPlayground key={selectedEndpoint.id} initialEndpoint={selectedEndpoint} />

            {/* Detailed Schema Info */}
            <div className="p-6 rounded-2xl glass-card border border-border space-y-4">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Specification Details
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {selectedEndpoint.description}
              </p>

              {/* cURL snippet equivalent */}
              <div className="pt-2">
                <div className="text-xs font-bold text-muted-foreground mb-2">Equivalent cURL Request:</div>
                <CodeBlock
                  language="bash"
                  label="cURL Command"
                  code={`curl -X ${selectedEndpoint.method} https://api.apexdocs.dev${selectedEndpoint.path} \\\n  -H "Authorization: Bearer apx_live_demo123"${
                    selectedEndpoint.requestBody
                      ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${selectedEndpoint.requestBody.replace(/\n/g, ' ')}'`
                      : ''
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
