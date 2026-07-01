'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { searchAll, DocArticle, ApiEndpoint } from '../data/docsData';

export function SearchModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setQuery('');
    setSelectedIndex(0);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    const handleCustomOpen = (e: Event) => {
      const customEvent = e as CustomEvent<{ query?: string }>;
      handleOpen();
      if (customEvent.detail?.query) {
        setQuery(customEvent.detail.query);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-search-modal', handleCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-search-modal', handleCustomOpen);
    };
  }, [isOpen, handleClose, handleOpen]);

  const { docs, endpoints } = searchAll(query);
  const totalResults = docs.length + endpoints.length;

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (index: number) => {
    if (index < docs.length) {
      const doc = docs[index];
      router.push(`/docs/${doc.slug}`);
    } else {
      router.push(`/api-ref`);
    }
    handleClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (totalResults || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (totalResults || 1)) % (totalResults || 1));
    } else if (e.key === 'Enter' && totalResults > 0) {
      e.preventDefault();
      handleSelect(selectedIndex);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4">
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-300"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl overflow-hidden animate-fadeIn transform transition-all">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-border/80">
          <svg className="w-5 h-5 text-cyan-500 mr-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search documentation, API endpoints, guides, and SDKs..."
            className="w-full py-4 text-sm bg-transparent text-foreground placeholder-muted-foreground focus:outline-none"
            autoFocus
          />
          <button
            onClick={handleClose}
            className="px-2 py-1 text-[10px] font-mono font-bold uppercase rounded bg-muted text-muted-foreground hover:text-foreground border border-border"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {!query.trim() && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              <p className="font-semibold text-foreground mb-1">Quick Recommendations</p>
              <p className="text-xs">Try searching for <span className="font-mono text-cyan-500 bg-cyan-500/10 px-1.5 py-0.5 rounded">Quickstart</span>, <span className="font-mono text-violet-500 bg-violet-500/10 px-1.5 py-0.5 rounded">Authentication</span>, or <span className="font-mono text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded">/v1/schemas</span></p>
            </div>
          )}

          {query.trim() && totalResults === 0 && (
            <div className="py-12 text-center">
              <svg className="w-10 h-10 mx-auto text-muted-foreground/50 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-semibold text-foreground">No matches found for &quot;{query}&quot;</p>
              <p className="text-xs text-muted-foreground mt-1">Check for typos or try a broader search term.</p>
            </div>
          )}

          {docs.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Documentation Guides
              </div>
              {docs.map((doc, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={doc.id}
                    onClick={() => handleSelect(idx)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'bg-cyan-500/15 text-cyan-500 border border-cyan-500/30 shadow-xs translate-x-1'
                        : 'hover:bg-muted/70 text-foreground'
                    }`}
                  >
                    <div className="space-y-0.5 pr-4">
                      <div className="text-sm font-semibold flex items-center gap-2">
                        <span>{doc.title}</span>
                        <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-muted text-muted-foreground border border-border">
                          {doc.category}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">{doc.description}</p>
                    </div>
                    <svg className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'translate-x-1 text-cyan-500' : 'text-muted-foreground'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                );
              })}
            </div>
          )}

          {endpoints.length > 0 && (
            <div className="space-y-1 mt-2">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                API Reference Endpoints
              </div>
              {endpoints.map((ep, idx) => {
                const globalIdx = docs.length + idx;
                const isSelected = globalIdx === selectedIndex;
                const methodColors = {
                  GET: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
                  POST: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
                  PUT: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
                  DELETE: 'bg-rose-500/10 text-rose-500 border-rose-500/30',
                };
                return (
                  <div
                    key={ep.id}
                    onClick={() => handleSelect(globalIdx)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'bg-cyan-500/15 text-cyan-500 border border-cyan-500/30 shadow-xs translate-x-1'
                        : 'hover:bg-muted/70 text-foreground'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${methodColors[ep.method]}`}>
                        {ep.method}
                      </span>
                      <div>
                        <div className="text-sm font-semibold">{ep.title}</div>
                        <div className="text-xs font-mono text-muted-foreground">{ep.path}</div>
                      </div>
                    </div>
                    <svg className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'translate-x-1 text-cyan-500' : 'text-muted-foreground'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-muted/60 border-t border-border flex items-center justify-between text-xs text-muted-foreground font-medium">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px]">↓</kbd>
              <span>to navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[10px]">ENTER</kbd>
              <span>to select</span>
            </span>
          </div>
          <span>Powered by ApexSearch Engine</span>
        </div>
      </div>
    </div>
  );
}
