'use client';

import React, { useCallback, useRef } from 'react';
import {
  FileText,
  Image as ImageIcon,
  File,
  X,
  Upload,
  Loader2,
} from 'lucide-react';

export interface DocumentSource {
  id: string;
  name: string;
  type: string;
  size: number;
  extractedText: string;
  isImage: boolean;
  base64Data?: string;
  uploadedAt: string;
}

interface SourcesSidebarProps {
  documents: DocumentSource[];
  onUpload: (file: File) => void;
  onRemove: (id: string) => void;
  isUploading: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(type: string, name: string) {
  if (type.startsWith('image/')) return <ImageIcon size={18} className="text-violet-400" />;
  if (type === 'application/pdf' || name.endsWith('.pdf'))
    return <FileText size={18} className="text-rose-400" />;
  if (name.endsWith('.docx'))
    return <FileText size={18} className="text-blue-400" />;
  return <File size={18} className="text-muted-foreground" />;
}

export function SourcesSidebar({
  documents,
  onUpload,
  onRemove,
  isUploading,
  isOpen,
  onToggle,
}: SourcesSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const file = e.dataTransfer.files[0];
      if (file) onUpload(file);
    },
    [onUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onUpload(file);
      e.target.value = '';
    },
    [onUpload]
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`fixed lg:relative z-40 top-0 left-0 h-full w-72 bg-card/95 backdrop-blur-xl border-r border-border flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-border/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center">
              <FileText size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Sources</h2>
              <p className="text-[10px] text-muted-foreground">
                {documents.length} document{documents.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onToggle}
            className="lg:hidden p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
          >
            <X size={16} />
          </button>
        </div>

        {/* Upload Zone */}
        <div className="p-3">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className="relative border-2 border-dashed border-border/80 hover:border-cyan-500/50 rounded-xl p-4 text-center cursor-pointer transition-all duration-200 hover:bg-cyan-500/5 group"
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <Loader2 size={24} className="text-cyan-500 animate-spin" />
                <span className="text-xs text-muted-foreground">Processing...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-2">
                <Upload
                  size={24}
                  className="text-muted-foreground group-hover:text-cyan-500 transition-colors"
                />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Upload a source
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    PDF, DOCX, Images, or Text
                  </p>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.docx,.doc,.txt,.md,.png,.jpg,.jpeg,.webp"
              className="hidden"
            />
          </div>
        </div>

        {/* Document List */}
        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5">
          {documents.length === 0 ? (
            <div className="text-center py-8 px-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Upload documents to start asking questions about them. Supports
                PDF, DOCX, images, and text files.
              </p>
            </div>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className="group flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-muted/60 transition-colors"
              >
                <div className="mt-0.5 shrink-0">
                  {doc.isImage && doc.base64Data ? (
                    <img
                      src={doc.base64Data}
                      alt={doc.name}
                      className="w-8 h-8 rounded-md object-cover border border-border"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-md bg-muted/80 border border-border flex items-center justify-center">
                      {getFileIcon(doc.type, doc.name)}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {doc.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatFileSize(doc.size)} •{' '}
                    {doc.isImage ? 'Image' : `${doc.extractedText.length.toLocaleString()} chars`}
                  </p>
                </div>
                <button
                  onClick={() => onRemove(doc.id)}
                  className="shrink-0 p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-muted text-muted-foreground hover:text-rose-400 transition-all"
                  aria-label={`Remove ${doc.name}`}
                >
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/60">
          <p className="text-[10px] text-muted-foreground text-center">
            Powered by DeepSeek AI
          </p>
        </div>
      </aside>
    </>
  );
}
