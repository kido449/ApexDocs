'use client';

import React, { useState, useCallback } from 'react';
import { SourcesSidebar, DocumentSource } from '../components/SourcesSidebar';
import { ChatInterface, ChatMessage } from '../components/ChatInterface';
import { RadiantPromptInput } from '../components/RadiantPromptInput';
import { Menu } from 'lucide-react';

export default function Home() {
  const [documents, setDocuments] = useState<DocumentSource[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Upload a file to the server for text extraction
  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Failed to upload file');
        return;
      }

      setDocuments((prev) => [...prev, data.document as DocumentSource]);
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload file. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, []);

  // Remove a document from sources
  const handleRemoveDocument = useCallback((id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  }, []);

  // Send a chat message
  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return;

      // Add user message
      const userMessage: ChatMessage = {
        id: `msg_${Date.now()}_user`,
        role: 'user',
        content: content.trim(),
        timestamp: new Date(),
      };

      // Create placeholder assistant message
      const assistantMessage: ChatMessage = {
        id: `msg_${Date.now()}_assistant`,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setIsStreaming(true);
      setStreamingContent('');

      try {
        // Build document context from all uploaded documents
        const documentContext = documents
          .map((doc) => {
            if (doc.isImage) {
              return `[Image: ${doc.name}] — Image content will be sent for visual analysis.`;
            }
            return `--- Document: ${doc.name} ---\n${doc.extractedText}\n--- End: ${doc.name} ---`;
          })
          .join('\n\n');

        // Collect image data for vision
        const imageData = documents
          .filter((d) => d.isImage && d.base64Data)
          .map((d) => ({ base64: d.base64Data!, name: d.name }));

        // Build conversation history (without the placeholder)
        const history = [...messages, userMessage].map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: history,
            documentContext,
            imageData: imageData.length > 0 ? imageData : undefined,
          }),
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to get response');
        }

        // Read the SSE stream
        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') continue;

                try {
                  const parsed = JSON.parse(data);
                  if (parsed.content) {
                    fullContent += parsed.content;
                    setStreamingContent(fullContent);
                  }
                  if (parsed.error) {
                    throw new Error(parsed.error);
                  }
                } catch (e) {
                  // Skip malformed JSON lines
                }
              }
            }
          }
        }

        // Finalize — update the assistant message with full content
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessage.id
              ? { ...m, content: fullContent || 'I couldn\'t generate a response. Please try again.' }
              : m
          )
        );
      } catch (error) {
        console.error('Chat error:', error);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessage.id
              ? {
                  ...m,
                  content: `⚠️ Error: ${error instanceof Error ? error.message : 'Failed to get response'}. Please check your API key and try again.`,
                }
              : m
          )
        );
      } finally {
        setIsStreaming(false);
        setStreamingContent('');
      }
    },
    [documents, messages, isStreaming]
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sources Sidebar */}
      <SourcesSidebar
        documents={documents}
        onUpload={handleUpload}
        onRemove={handleRemoveDocument}
        isUploading={isUploading}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border/60 bg-card/40 backdrop-blur-sm">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-muted text-muted-foreground"
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-bold text-sm text-foreground">
              Apex<span className="gradient-text">Docs</span>
            </span>
          </div>
          {documents.length > 0 && (
            <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
              {documents.length} source{documents.length !== 1 ? 's' : ''} loaded
            </span>
          )}
        </div>

        {/* Chat Messages */}
        <ChatInterface
          messages={messages}
          isStreaming={isStreaming}
          streamingContent={streamingContent}
        />

        {/* Input Area */}
        <div className="border-t border-border/40 bg-background/80 backdrop-blur-sm px-4 py-3">
          <RadiantPromptInput
            placeholder={
              documents.length > 0
                ? 'Ask about your documents...'
                : 'Upload a document first, or ask me anything...'
            }
            onSubmit={handleSendMessage}
            onFileUpload={handleUpload}
            disabled={isStreaming}
          />
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            AI can make mistakes. Verify important information from your source documents.
          </p>
        </div>
      </div>
    </div>
  );
}
