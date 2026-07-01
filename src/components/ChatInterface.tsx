'use client';

import React, { useEffect, useRef } from 'react';
import { Bot, User, Sparkles } from 'lucide-react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingContent: string;
}

function MessageBubble({
  message,
  isLatestAssistant,
  streamingContent,
  isStreaming,
}: {
  message: ChatMessage;
  isLatestAssistant: boolean;
  streamingContent: string;
  isStreaming: boolean;
}) {
  const isUser = message.role === 'user';
  const displayContent =
    isLatestAssistant && isStreaming ? streamingContent : message.content;

  return (
    <div
      className={`flex gap-3 px-4 py-4 sm:px-6 ${
        isUser ? '' : 'bg-muted/30'
      }`}
    >
      {/* Avatar */}
      <div
        className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
          isUser
            ? 'bg-gradient-to-br from-cyan-500 to-blue-600'
            : 'bg-gradient-to-br from-violet-500 to-purple-600'
        }`}
      >
        {isUser ? (
          <User size={16} className="text-white" />
        ) : (
          <Sparkles size={16} className="text-white" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-xs font-semibold text-muted-foreground">
          {isUser ? 'You' : 'AI Assistant'}
        </p>
        <div className="prose-chat text-sm text-foreground leading-relaxed">
          {isUser ? (
            <p className="whitespace-pre-wrap">{displayContent}</p>
          ) : (
            <MarkdownContent content={displayContent} />
          )}
          {isLatestAssistant && isStreaming && (
            <span className="inline-block w-2 h-4 bg-cyan-500 animate-blink ml-0.5 rounded-sm" />
          )}
        </div>
      </div>
    </div>
  );
}

function MarkdownContent({ content }: { content: string }) {
  // Simple markdown rendering — handles headers, bold, italic, code, lists, links
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let codeLang = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${i}`}
            className="bg-[#0d1117] text-cyan-300 text-xs p-3 rounded-xl my-2 overflow-x-auto border border-border/50 font-mono"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    // Empty line
    if (!line.trim()) {
      elements.push(<div key={`br-${i}`} className="h-2" />);
      continue;
    }

    // Headers
    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${i}`} className="text-base font-bold text-foreground mt-3 mb-1">
          {line.slice(4)}
        </h3>
      );
      continue;
    }
    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${i}`} className="text-lg font-bold text-foreground mt-3 mb-1">
          {line.slice(3)}
        </h2>
      );
      continue;
    }
    if (line.startsWith('# ')) {
      elements.push(
        <h1 key={`h1-${i}`} className="text-xl font-bold text-foreground mt-3 mb-1">
          {line.slice(2)}
        </h1>
      );
      continue;
    }

    // Unordered list
    if (line.match(/^[-*]\s/)) {
      elements.push(
        <div key={`li-${i}`} className="flex gap-2 ml-1">
          <span className="text-cyan-500 shrink-0">•</span>
          <span>{renderInline(line.slice(2))}</span>
        </div>
      );
      continue;
    }

    // Ordered list
    const olMatch = line.match(/^(\d+)\.\s/);
    if (olMatch) {
      elements.push(
        <div key={`ol-${i}`} className="flex gap-2 ml-1">
          <span className="text-cyan-500 shrink-0 font-medium">{olMatch[1]}.</span>
          <span>{renderInline(line.slice(olMatch[0].length))}</span>
        </div>
      );
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="border-l-2 border-cyan-500/50 pl-3 italic text-muted-foreground my-1"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={`p-${i}`} className="my-0.5">
        {renderInline(line)}
      </p>
    );
  }

  // Handle unclosed code block
  if (inCodeBlock && codeLines.length > 0) {
    elements.push(
      <pre
        key="code-unclosed"
        className="bg-[#0d1117] text-cyan-300 text-xs p-3 rounded-xl my-2 overflow-x-auto border border-border/50 font-mono"
      >
        <code>{codeLines.join('\n')}</code>
      </pre>
    );
  }

  return <>{elements}</>;
}

function renderInline(text: string): React.ReactNode {
  // Handle inline code, bold, italic, and links
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyCounter = 0;

  while (remaining.length > 0) {
    // Inline code
    const codeMatch = remaining.match(/`([^`]+)`/);
    // Bold
    const boldMatch = remaining.match(/\*\*([^*]+)\*\*/);
    // Italic
    const italicMatch = remaining.match(/(?<!\*)\*([^*]+)\*(?!\*)/);

    // Find the earliest match
    const matches = [
      codeMatch ? { m: codeMatch, type: 'code' } : null,
      boldMatch ? { m: boldMatch, type: 'bold' } : null,
      italicMatch ? { m: italicMatch, type: 'italic' } : null,
    ]
      .filter(Boolean)
      .sort((a, b) => (a!.m!.index ?? 0) - (b!.m!.index ?? 0));

    if (matches.length === 0) {
      parts.push(remaining);
      break;
    }

    const earliest = matches[0]!;
    const idx = earliest.m!.index ?? 0;

    if (idx > 0) {
      parts.push(remaining.slice(0, idx));
    }

    if (earliest.type === 'code') {
      parts.push(
        <code
          key={`ic-${keyCounter++}`}
          className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono text-cyan-400"
        >
          {earliest.m![1]}
        </code>
      );
    } else if (earliest.type === 'bold') {
      parts.push(
        <strong key={`b-${keyCounter++}`} className="font-semibold">
          {earliest.m![1]}
        </strong>
      );
    } else if (earliest.type === 'italic') {
      parts.push(
        <em key={`i-${keyCounter++}`}>{earliest.m![1]}</em>
      );
    }

    remaining = remaining.slice(idx + earliest.m![0].length);
  }

  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : <>{parts}</>;
}

function WelcomeScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-violet-600 flex items-center justify-center mb-6 shadow-xl shadow-cyan-500/20">
        <Bot size={32} className="text-white" />
      </div>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground mb-3">
        Document <span className="gradient-text">Assistant</span>
      </h1>
      <p className="text-muted-foreground text-sm sm:text-base max-w-md leading-relaxed mb-8">
        Upload PDFs, DOCX files, images, or text documents — then ask questions
        about them. I&apos;ll answer based on your document content.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg w-full">
        {[
          {
            icon: '📄',
            title: 'Upload Documents',
            desc: 'PDF, DOCX, TXT, MD',
          },
          {
            icon: '🖼️',
            title: 'Analyze Images',
            desc: 'JPG, PNG, WebP',
          },
          {
            icon: '💬',
            title: 'Ask Questions',
            desc: 'Get contextual answers',
          },
        ].map((item, i) => (
          <div
            key={i}
            className="p-3 rounded-xl border border-border/50 bg-card/50 text-center"
          >
            <div className="text-xl mb-1">{item.icon}</div>
            <p className="text-xs font-semibold text-foreground">{item.title}</p>
            <p className="text-[10px] text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChatInterface({
  messages,
  isStreaming,
  streamingContent,
}: ChatInterfaceProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  if (messages.length === 0) {
    return <WelcomeScreen />;
  }

  // Find the latest assistant message for streaming
  const lastAssistantIdx = [...messages]
    .reverse()
    .findIndex((m) => m.role === 'assistant');
  const latestAssistantId =
    lastAssistantIdx >= 0
      ? messages[messages.length - 1 - lastAssistantIdx].id
      : null;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto py-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isLatestAssistant={msg.id === latestAssistantId}
            streamingContent={streamingContent}
            isStreaming={isStreaming}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
