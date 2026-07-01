import React from 'react';
import Link from 'next/link';
import { Sidebar } from '../../components/Sidebar';
import { NAV_CATEGORIES, DOC_ARTICLES } from '../../data/docsData';

export default function DocsIndexPage() {
  return (
    <div className="max-w-7xl mx-auto flex-1 flex flex-col lg:flex-row w-full">
      {/* Left Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 px-4 sm:px-8 py-10 lg:py-12 max-w-4xl">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-500 text-xs font-semibold border border-cyan-500/20">
            <span>Documentation Portal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground">
            Welcome to Apex<span className="gradient-text">Docs</span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Everything you need to integrate, monitor, and deploy with our developer platform. Explore our comprehensive guides, interactive code snippets, and SDK specifications below.
          </p>

          <div className="p-6 rounded-2xl glass-card border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 via-transparent to-blue-500/10 my-8">
            <h2 className="text-lg font-bold text-foreground mb-2">🚀 New here? Start in 10 minutes</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mb-4">
              Our Quickstart Guide walks you through obtaining your API keys, initializing the SDK, and making your very first authenticated health check request.
            </p>
            <Link
              href="/docs/getting-started/quickstart"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider shadow-md shadow-cyan-500/20 transition-all"
            >
              <span>Go to Quickstart Guide</span>
              <span>→</span>
            </Link>
          </div>

          <div className="space-y-8 pt-6">
            {NAV_CATEGORIES.map((cat) => (
              <div key={cat.title} className="space-y-3">
                <h2 className="text-xl font-bold tracking-tight text-foreground border-b border-border/60 pb-2">
                  {cat.title}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  {cat.items.map((item) => {
                    const doc = DOC_ARTICLES.find(d => d.slug === item.slug);
                    const href = item.slug.startsWith('/') || item.slug.startsWith('http') ? item.slug : `/docs/${item.slug}`;
                    return (
                      <Link
                        key={item.slug}
                        href={href}
                        className="p-4 rounded-xl glass-card hover:bg-muted/70 flex flex-col justify-between group transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-bold text-sm text-foreground group-hover:text-cyan-500 transition-colors">
                              {item.title}
                            </span>
                            {item.badge && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          {doc && (
                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                              {doc.description}
                            </p>
                          )}
                        </div>
                        <div className="mt-3 text-[11px] font-semibold text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                          <span>Explore</span>
                          <span>→</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
