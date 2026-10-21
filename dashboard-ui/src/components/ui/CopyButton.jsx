import React, { useState } from 'react';
import { CheckIcon, ClipboardIcon } from '@heroicons/react/24/outline';

/**
 * Copy to Clipboard Button Component with visual feedback
 */
export function CopyButton({ text, className = '', size = 'md' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  return (
    <button
      onClick={handleCopy}
      className={`
        btn-ghost inline-flex items-center gap-2 transition-all
        ${className}
        ${copied ? 'text-success-600 dark:text-success-400' : ''}
      `}
      title={copied ? 'Copied!' : 'Copy to clipboard'}
    >
      {copied ? (
        <>
          <CheckIcon className={sizeClasses[size]} />
          <span className="text-xs font-medium">Copied!</span>
        </>
      ) : (
        <ClipboardIcon className={sizeClasses[size]} />
      )}
    </button>
  );
}

/**
 * Code Block with Copy Button
 */
export function CodeBlock({ code, language = 'java', className = '' }) {
  return (
    <div className={`relative group ${className}`}>
      <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <CopyButton text={code} />
      </div>
      <pre className="rounded-lg bg-slate-900 dark:bg-slate-950 p-4 overflow-x-auto">
        <code className="text-sm text-slate-100 font-mono">
          {code}
        </code>
      </pre>
    </div>
  );
}

/**
 * Inline Code with Copy
 */
export function InlineCode({ children, copyable = true }) {
  return (
    <span className="inline-flex items-center gap-1 group">
      <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-mono">
        {children}
      </code>
      {copyable && (
        <span className="opacity-0 group-hover:opacity-100 transition-opacity">
          <CopyButton text={String(children)} size="sm" />
        </span>
      )}
    </span>
  );
}
