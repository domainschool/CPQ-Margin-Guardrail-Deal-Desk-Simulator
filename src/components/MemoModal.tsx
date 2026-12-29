import { Check, Copy, FileText, X } from 'lucide-react';
import { useState } from 'react';

interface MemoModalProps {
  open: boolean;
  memoText: string;
  onClose: () => void;
}

export function MemoModal({ open, memoText, onClose }: MemoModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(memoText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback not needed in modern browsers
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-lg border border-white/15 bg-[#0F172A] p-4"
        style={{ boxShadow: '0 16px 32px -8px rgba(0, 0, 0, 0.65)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#3B82F6]" strokeWidth={1.5} />
            <h2 className="text-[14px] font-semibold text-[#F8FAFC]">
              Deal Desk Justification Memo (Slack / Salesforce Ready)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="terminal-focus rounded-md p-1 text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F8FAFC]"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <pre className="max-h-[60vh] overflow-y-auto rounded-md border border-white/10 bg-[#020617] p-3 font-mono text-[12px] leading-relaxed text-[#F8FAFC] whitespace-pre-wrap">
          {memoText}
        </pre>

        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="terminal-focus h-8 rounded-md border border-white/10 bg-[#111827] px-3 text-[12px] font-medium text-[#94A3B8] hover:bg-[#1E293B] hover:text-[#F8FAFC]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="terminal-focus inline-flex items-center gap-1.5 h-8 rounded-md bg-[#3B82F6] px-3 text-[12px] font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                Copied for Slack
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                Copy for Slack / CRM
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

