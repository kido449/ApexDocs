import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Sidebar } from '../../../components/Sidebar';
import { OnThisPage } from '../../../components/OnThisPage';
import { CodeBlock } from '../../../components/CodeBlock';
import { getDocBySlug, getAllDocs, DOC_ARTICLES } from '../../../data/docsData';

interface DocPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams() {
  const docs = getAllDocs();
  return docs.map((doc) => ({
    slug: doc.slug.split('/'),
  }));
}

export default async function DocReaderPage({ params }: DocPageProps) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);

  if (!doc) {
    return (
      <div className="max-w-7xl mx-auto flex-1 flex flex-col lg:flex-row w-full">
        <Sidebar />
        <div className="flex-1 px-8 py-20 text-center max-w-3xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto text-muted-foreground">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-foreground">Document Not Found</h1>
          <p className="text-sm text-muted-foreground">The documentation page you are looking for does not exist or has been moved.</p>
          <div className="pt-4">
            <Link
              href="/docs/getting-started/quickstart"
              className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider shadow-md transition-all inline-block"
            >
              Go to Quickstart
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Find next/prev pagination articles
  const allDocs = getAllDocs();
  const currentIndex = allDocs.findIndex((d) => d.id === doc.id);
  const prevDoc = currentIndex > 0 ? allDocs[currentIndex - 1] : null;
  const nextDoc = currentIndex < allDocs.length - 1 ? allDocs[currentIndex + 1] : null;

  const calloutStyles = {
    info: {
      bg: 'bg-blue-500/10 dark:bg-blue-950/40 border-blue-500/30 text-blue-900 dark:text-blue-200',
      iconText: 'text-blue-500',
      label: 'Note',
      icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    tip: {
      bg: 'bg-emerald-500/10 dark:bg-emerald-950/40 border-emerald-500/30 text-emerald-900 dark:text-emerald-200',
      iconText: 'text-emerald-500',
      label: 'Pro Tip',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    warning: {
      bg: 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500/30 text-amber-900 dark:text-amber-200',
      iconText: 'text-amber-500',
      label: 'Warning',
      icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
    },
    important: {
      bg: 'bg-violet-500/10 dark:bg-violet-950/40 border-violet-500/30 text-violet-900 dark:text-violet-200',
      iconText: 'text-violet-500',
      label: 'Important',
      icon: 'M13 10V3L4 14h7v7l9-11h-7z'
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex-1 flex flex-col lg:flex-row w-full">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Reader Content */}
      <div className="flex-1 px-4 sm:px-8 py-10 lg:py-12 max-w-4xl overflow-hidden">
        {/* Breadcrumb and Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Link href="/docs" className="hover:text-foreground transition-colors">Docs</Link>
            <span>/</span>
            <span className="font-semibold text-foreground">{doc.category}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>🕒 {doc.readTime}</span>
            <span>Updated: {doc.updatedAt}</span>
          </div>
        </div>

        {/* Article Title and Description */}
        <div className="space-y-4 pb-8 border-b border-border/80">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {doc.title}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {doc.description}
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-12 py-8">
          {doc.sections.map((sec) => {
            return (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-4">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2 group">
                  <a href={`#${sec.id}`} className="hover:text-cyan-500 transition-colors">
                    {sec.title}
                  </a>
                  <span className="opacity-0 group-hover:opacity-100 text-cyan-500 transition-opacity text-base">#</span>
                </h2>

                {/* Paragraph */}
                {sec.type === 'paragraph' && (
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {sec.content}
                  </p>
                )}

                {/* Callouts */}
                {sec.type === 'callout' && sec.calloutType && (
                  <div className={`p-4 sm:p-5 rounded-2xl border flex items-start gap-3.5 shadow-sm ${calloutStyles[sec.calloutType].bg}`}>
                    <svg className={`w-5 h-5 shrink-0 mt-0.5 ${calloutStyles[sec.calloutType].iconText}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={calloutStyles[sec.calloutType].icon} />
                    </svg>
                    <div className="space-y-1">
                      <div className={`text-xs font-bold uppercase tracking-wider ${calloutStyles[sec.calloutType].iconText}`}>
                        {calloutStyles[sec.calloutType].label}
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed font-medium">
                        {sec.content}
                      </p>
                    </div>
                  </div>
                )}

                {/* Steps */}
                {sec.type === 'steps' && (
                  <div className="space-y-4 pt-2">
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {sec.content}
                    </p>
                    <div className="space-y-3 pl-2 sm:pl-4 border-l-2 border-cyan-500/40 my-4">
                      {sec.steps?.map((step, idx) => (
                        <div key={idx} className="p-4 rounded-xl glass-card border border-border/80 space-y-1">
                          <h3 className="text-sm font-bold text-foreground">{step.title}</h3>
                          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Code Snippets */}
                {sec.type === 'code' && (
                  <div className="space-y-3">
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {sec.content}
                    </p>
                    {sec.codeSnippet && <CodeBlock snippets={sec.codeSnippet} />}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Pagination Buttons */}
        <div className="mt-16 pt-8 border-t border-border/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prevDoc ? (
            <Link
              href={`/docs/${prevDoc.slug}`}
              className="p-4 rounded-xl glass-card hover:bg-muted/70 flex flex-col justify-between group transition-all"
            >
              <span className="text-xs font-medium text-muted-foreground group-hover:text-cyan-500 transition-colors">
                ← Previous Guide
              </span>
              <span className="text-sm font-bold text-foreground mt-1 truncate">
                {prevDoc.title}
              </span>
            </Link>
          ) : <div />}

          {nextDoc ? (
            <Link
              href={`/docs/${nextDoc.slug}`}
              className="p-4 rounded-xl glass-card hover:bg-muted/70 flex flex-col justify-between text-right group transition-all sm:ml-auto w-full"
            >
              <span className="text-xs font-medium text-muted-foreground group-hover:text-cyan-500 transition-colors">
                Next Guide →
              </span>
              <span className="text-sm font-bold text-foreground mt-1 truncate">
                {nextDoc.title}
              </span>
            </Link>
          ) : <div />}
        </div>
      </div>

      {/* Right Table of Contents Sidebar */}
      <div className="hidden xl:block w-64 shrink-0 px-6 py-12 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        <OnThisPage sections={doc.sections.map((s) => ({ id: s.id, title: s.title }))} />
      </div>
    </div>
  );
}
