'use client';

/**
 * RadiantPromptInput Component
 *
 * A high-fidelity, kinetic input interface featuring a continuously rotating
 * conic gradient border. Adapted for the AI Document Assistant with file upload.
 */

import React, { useState, useRef } from 'react';
import { Plus, ArrowUp, Paperclip } from 'lucide-react';
import { cn } from '../lib/utils';

export interface RadiantPromptInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onFileUpload?: (file: File) => void;
  className?: string;
  disabled?: boolean;
}

export function RadiantPromptInput({
  placeholder = 'Ask anything...',
  value: propValue,
  onChange: propOnChange,
  onSubmit,
  onFileUpload,
  className,
  disabled
}: RadiantPromptInputProps) {
  const [internalValue, setInternalValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isControlled = propValue !== undefined;
  const value = isControlled ? propValue : internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    propOnChange?.(e.target.value);
  };

  const handleSubmit = () => {
    if (value && !disabled) {
      onSubmit?.(value);
      if (!isControlled) setInternalValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileUpload) {
      onFileUpload(file);
    }
    e.target.value = '';
  };

  return (
    <div className={cn('relative w-full max-w-3xl mx-auto', className)}>
      <div className="radiant-input-wrapper relative rounded-2xl bg-card group transition-all duration-300 hover:shadow-lg hover:shadow-primary/5">
        {/* Animated Gradient Border */}
        <div className="radiant-input-border rounded-2xl" />

        {/* Inner Content */}
        <div className="relative z-10 flex items-end gap-2 p-2 pl-3 pr-2 min-h-[56px] md:min-h-[64px]">
          {/* Attach File Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center w-9 h-9 mb-0.5 rounded-xl text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors shrink-0"
            aria-label="Upload document"
            title="Upload PDF, DOCX, Image, or Text file"
          >
            <Paperclip size={19} strokeWidth={2} />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            accept=".pdf,.docx,.doc,.txt,.md,.png,.jpg,.jpeg,.webp"
            className="hidden"
          />

          {/* Text Input — using textarea for multi-line */}
          <textarea
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/70 text-sm md:text-base font-light tracking-wide resize-none min-h-[36px] max-h-[120px] py-2 w-full min-w-0 overflow-y-auto"
            style={{ lineHeight: '1.5' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = Math.min(target.scrollHeight, 120) + 'px';
            }}
          />

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!value || disabled}
            className={cn(
              'flex items-center justify-center w-9 h-9 mb-0.5 rounded-xl transition-all duration-300 shrink-0',
              value
                ? 'bg-foreground text-background hover:scale-105 active:scale-95 shadow-md'
                : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
            )}
            aria-label="Send message"
          >
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default RadiantPromptInput;
