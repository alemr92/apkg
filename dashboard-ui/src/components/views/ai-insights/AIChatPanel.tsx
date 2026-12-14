/**
 * Chat panel for AIInsightsView (FE-05 split).
 *
 * Presentational extract: message rendering (assistant markdown-lite:
 * headings, code fences, bullet lists; user bubbles verbatim) plus the
 * input row. State and sending logic stay in AIInsightsView.
 */
import { Send, Sparkles } from 'lucide-react';
import { PremiumCard } from '@/components/premium';
import type { Translator } from './config';

export interface ChatMessage {
  role: string;
  text: string;
  /** INT27-07: how the answer was produced ("openai" | "local-fallback"). */
  mode?: string;
  modeReason?: string;
}

interface AIChatPanelProps {
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  t: Translator;
}

function AssistantText({ text }: { text: string }) {
  return (
    <div className="max-w-[95%] space-y-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
      {text.split('\n\n').map((paragraph, pIdx) => {
        if (paragraph.startsWith('### ')) {
          return (
            <h4 key={pIdx} className="mt-2 text-xs font-semibold text-[var(--foreground)]">
              {paragraph.replace('### ', '')}
            </h4>
          );
        }
        if (paragraph.startsWith('```')) {
          const lines = paragraph.split('\n').filter((l) => !l.startsWith('```'));
          return (
            <pre
              key={pIdx}
              className="overflow-x-auto rounded border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 font-mono text-[10px] text-[var(--foreground)]"
            >
              <code>{lines.join('\n')}</code>
            </pre>
          );
        }
        if (paragraph.startsWith('- ')) {
          return (
            <ul key={pIdx} className="list-disc space-y-1 pl-4">
              {paragraph.split('\n').map((li, liIdx) => (
                <li key={liIdx}>{li.replace('- ', '')}</li>
              ))}
            </ul>
          );
        }
        return <p key={pIdx}>{paragraph}</p>;
      })}
    </div>
  );
}

export function AIChatPanel({ messages, input, onInputChange, onSend, t }: AIChatPanelProps) {
  return (
    <PremiumCard className="sticky top-20 flex h-[520px] flex-col overflow-hidden p-0">
      <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
        <Sparkles size={16} className="text-[var(--gold)]" aria-hidden="true" />
        <span className="text-sm font-semibold text-[var(--foreground)]">
          {t.get('aiInsights.chatTitle')}
        </span>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
        {messages.map((msg, i) => {
          const isAssistant = msg.role === 'assistant';
          return (
            <div key={i} className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
              {isAssistant ? (
                <div className="max-w-[95%]">
                  <AssistantText text={msg.text} />
                  {msg.mode === 'openai' && (
                    <p className="mt-1.5 text-[10px] font-semibold text-[var(--emerald)]" data-testid="chat-mode">
                      {t.get('aiInsights.modeProvider')}
                    </p>
                  )}
                  {msg.mode === 'local-fallback' && (
                    <p className="mt-1.5 text-[10px] font-semibold text-[var(--gold)]" data-testid="chat-mode">
                      {t.get('aiInsights.modeLocalFallback')}
                      {msg.modeReason ? ` · ${msg.modeReason}` : ''}
                    </p>
                  )}
                </div>
              ) : (
                <div className="max-w-[85%] rounded-xl border border-[color-mix(in_oklch,var(--gold)_25%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_10%,transparent)] px-3 py-2 text-xs font-medium text-[var(--foreground)]">
                  {msg.text}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 border-t border-[var(--border)] px-4 py-3">
        <input
          type="text"
          aria-label={t.get('aiInsights.chatInputAria')}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSend()}
          placeholder={t.get('aiInsights.chatPlaceholder')}
          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
        />
        <button
          type="button"
          aria-label={t.get('aiInsights.sendMessageAria')}
          onClick={onSend}
          className="rounded-lg bg-[var(--gold)] p-2 text-[#07110f] transition-opacity hover:opacity-90"
        >
          <Send aria-hidden="true" size={16} />
        </button>
      </div>
    </PremiumCard>
  );
}
