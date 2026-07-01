'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_CATEGORIES } from '../data/docsData';

export function Sidebar() {
  const pathname = usePathname();
  const [openCategories, setOpenCategories] = useState<string[]>(
    NAV_CATEGORIES.map((c) => c.title)
  );
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleCategory = (title: string) => {
    if (openCategories.includes(title)) {
      setOpenCategories(openCategories.filter((t) => t !== title));
    } else {
      setOpenCategories([...openCategories, title]);
    }
  };

  return (
    <>
      {/* Mobile Sidebar Toggle Button */}
      <div className="lg:hidden sticky top-16 z-30 w-full bg-background/95 backdrop-blur border-b border-border px-4 py-2.5 flex items-center justify-between">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="flex items-center gap-2 text-sm font-medium text-foreground px-3 py-1.5 rounded-lg bg-muted border border-border"
        >
          <svg className="w-4 h-4 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
          </svg>
          <span>{isMobileOpen ? 'Close Navigation' : 'Browse Documentation'}</span>
        </button>
        <span className="text-xs font-mono text-muted-foreground">v2.4</span>
      </div>

      {/* Backdrop for mobile */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden animate-fadeIn"
        />
      )}

      {/* Sidebar Content */}
      <aside
        className={`fixed lg:sticky top-16 z-40 lg:z-10 h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-border/80 bg-background/95 lg:bg-transparent backdrop-blur-lg lg:backdrop-blur-none p-6 transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0 left-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="space-y-6 pb-12">
          {NAV_CATEGORIES.map((category) => {
            const isOpen = openCategories.includes(category.title);
            return (
              <div key={category.title} className="space-y-1.5">
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(category.title)}
                  className="w-full flex items-center justify-between py-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors group"
                >
                  <span className="group-hover:translate-x-0.5 transition-transform duration-200">{category.title}</span>
                  <svg
                    className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Category Items */}
                {isOpen && (
                  <div className="space-y-1 pl-2 border-l border-border/60 ml-1 mt-1 transition-all duration-300">
                    {category.items.map((item) => {
                      const href = item.slug.startsWith('http') || item.slug.startsWith('/') ? item.slug : `/docs/${item.slug}`;
                      const isActive = pathname === href || pathname === `/docs/${item.slug}`;

                      return (
                        <Link
                          key={item.slug}
                          href={href}
                          onClick={() => setIsMobileOpen(false)}
                          className={`group flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                            isActive
                              ? 'bg-cyan-500/10 text-cyan-500 font-semibold border border-cyan-500/20 shadow-sm translate-x-1'
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted/70 hover:translate-x-0.5'
                          }`}
                        >
                          <span className="truncate">{item.title}</span>
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            {item.isNew && (
                              <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-xs">
                                New
                              </span>
                            )}
                            {item.badge && !item.isNew && (
                              <span
                                className={`text-[10px] font-medium px-1.5 py-0.2 rounded border ${
                                  isActive
                                    ? 'bg-cyan-500/20 text-cyan-500 border-cyan-500/30'
                                    : 'bg-muted text-muted-foreground border-border'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Quick Help Card inside Sidebar */}
          <div className="mt-8 p-4 rounded-xl glass-card border border-border/80 bg-gradient-to-br from-cyan-500/5 via-transparent to-violet-500/5">
            <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-foreground">
              <span className="flex h-2 w-2 rounded-full bg-cyan-500 animate-ping" />
              <span>Need Assistance?</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              Join our interactive Discord community of 12,000+ developers or explore our OpenAPI schemas.
            </p>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full py-2 px-3 text-xs font-semibold rounded-lg bg-cyan-500 hover:bg-cyan-600 text-black shadow-md shadow-cyan-500/20 transition-all hover:scale-[1.02]"
            >
              Join Discord Community
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
