'use client';

import React, { useState } from 'react';
import { CodeSnippet } from '../data/docsData';

interface CodeBlockProps {
  snippets?: CodeSnippet[];
  code?: string;
  language?: string;
  label?: string;
}

export function CodeBlock({ snippets, code, language = 'typescript', label }: CodeBlockProps) {
  const normalizedSnippets: CodeSnippet[] = snippets || [
    { language: language as any, code: code || '', label: label || language }
  ];

  const [activeTab, setActiveTab] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  const currentSnippet = normalizedSnippets[activeTab] || normalizedSnippets[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentSnippet.code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const lines = currentSnippet.code.split('\n');

  return (
    <div className="my-6 rounded-2xl border border-border/80 bg-[#0d1117] text-zinc-100 shadow-xl overflow-hidden font-mono transition-all duration-300 hover:shadow-2xl hover:border-cyan-500/40 group">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#161b22] border-b border-border/40 text-xs">
        {/* Language Tabs or Label */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {normalizedSnippets.length > 1 ? (
            normalizedSnippets.map((snip, idx) => {
              const isActive = idx === activeTab;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  className={`px-3 py-1 rounded-lg font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                  }`}
                >
                  {snip.label || snip.language}
                </button>
              );
            })
          ) : (
            <div className="flex items-center gap-2 px-2 py-0.5 text-zinc-300 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
              <span>{currentSnippet.label || currentSnippet.language.toUpperCase()}</span>
            </div>
          )}
        </div>

        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition-all duration-200 active:scale-95"
          aria-label="Copy code to clipboard"
        >
          {isCopied ? (
            <>
              <svg className="w-3.5 h-3.5 text-emerald-400 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-emerald-400 font-sans font-semibold text-[11px]">Copied!</span>
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="font-sans text-[11px]">Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body with Line Numbers */}
      <div className="p-4 overflow-x-auto text-xs sm:text-sm leading-relaxed">
        <pre className="inline-block min-w-full">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="table-row hover:bg-white/[0.02] transition-colors">
                <span className="table-cell select-none text-right pr-4 text-zinc-600 font-mono text-xs w-8">
                  {idx + 1}
                </span>
                <span className="table-cell whitespace-pre text-zinc-200 font-mono">
                  {line || ' '}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
