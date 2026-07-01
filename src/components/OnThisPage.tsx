'use client';

import React, { useState, useEffect } from 'react';

interface OnThisPageProps {
  sections: { id: string; title: string }[];
}

export function OnThisPage({ sections }: OnThisPageProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || '');

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height + 200) {
            setActiveId(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveId(id);
    }
  };

  if (!sections || sections.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
        <svg className="w-3.5 h-3.5 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h8m-8 6h16" />
        </svg>
        <span>On This Page</span>
      </div>
      <ul className="space-y-2 text-xs border-l border-border/80 pl-3">
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id}>
              <button
                onClick={() => scrollTo(section.id)}
                className={`text-left block w-full truncate transition-all duration-150 ${
                  isActive
                    ? 'text-cyan-500 font-semibold translate-x-1'
                    : 'text-muted-foreground hover:text-foreground hover:translate-x-0.5'
                }`}
              >
                {section.title}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="pt-4 border-t border-border/60">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
        >
          <span>↑ Back to top</span>
        </button>
      </div>
    </div>
  );
}
