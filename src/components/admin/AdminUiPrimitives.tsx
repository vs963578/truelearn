import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  X,
} from 'lucide-react';
import { humanizeEnum } from '../../types/paymentAdmin';

export function isSafeHttpUrl(raw: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function StatusBadge({ value }: { value: string }) {
  const key = (value || '').toLowerCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (
    ['paid', 'active', 'verified', 'completed', 'approved', 'processed', 'present', 'converted', 'true', 'yes'].includes(key)
  ) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (
    ['pending', 'partially_paid', 'trial', 'requested', 'under_review', 'pending_signature', 'scheduled', 'demo_scheduled', 'contacted', 'late', 'rescheduled', 'paused'].includes(key)
  ) {
    cls = 'bg-amber-50 text-amber-800 border-amber-200';
  } else if (
    ['failed', 'overdue', 'rejected', 'cancelled', 'terminated', 'absent', 'churned', 'closed'].includes(key)
  ) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (['live', 'new', 'refunded', 'excused'].includes(key)) {
    cls = 'bg-sky-50 text-sky-700 border-sky-200';
  }
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-[3px] border text-[11px] font-semibold tracking-wide whitespace-nowrap ${cls}`}
    >
      {humanizeEnum(value)}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'teal',
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: 'teal' | 'emerald' | 'amber' | 'rose' | 'slate';
}) {
  const iconCls =
    accent === 'emerald'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : accent === 'amber'
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : accent === 'rose'
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : accent === 'slate'
            ? 'bg-slate-100 text-slate-700 border-slate-200'
            : 'bg-[#eef5f9] text-[#205067] border-[#cfe0ea]';

  return (
    <div className="bg-white border border-slate-200 rounded-[4px] p-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums truncate">
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-slate-500 truncate">{hint}</p>}
      </div>
      <div className={`p-2 rounded-[4px] border shrink-0 ${iconCls}`}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-2xl',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-[4px] shadow-xl border border-slate-300 overflow-hidden my-auto max-h-[90vh] flex flex-col`}
      >
        <div className="bg-[#417690] text-white px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold truncate">{title}</h3>
            {subtitle && (
              <p className="text-[11px] text-[#dcebf2] truncate mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <AdminModal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <p className="text-sm text-slate-700 leading-relaxed">{message}</p>
      <div className="mt-5 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-[4px] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#ba2121] hover:bg-[#991b1b] rounded-[4px] cursor-pointer disabled:opacity-50"
        >
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </AdminModal>
  );
}

export function ImagePreviewModal({
  open,
  title,
  imageUrl,
  meta,
  onClose,
}: {
  open: boolean;
  title: string;
  imageUrl: string;
  meta?: string;
  onClose: () => void;
}) {
  if (!open) return null;
  const safe = isSafeHttpUrl(imageUrl);
  return (
    <AdminModal open={open} title={title} subtitle={meta} onClose={onClose} maxWidth="max-w-3xl">
      {safe ? (
        <div className="space-y-3">
          <div className="bg-slate-100 border border-slate-200 rounded-[4px] p-2 flex items-center justify-center min-h-[240px]">
            <img
              src={imageUrl}
              alt={title}
              className="max-h-[60vh] w-auto object-contain rounded-[2px]"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-mono truncate">{imageUrl}</span>
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#205067] font-semibold hover:underline shrink-0"
            >
              <span>Open link</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <div className="rounded-[4px] border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          No valid HTTP/HTTPS preview URL is attached to this record.
        </div>
      )}
    </AdminModal>
  );
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { type: 'success' | 'error'; message: string } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isErr = toast.type === 'error';
  return (
    <div
      role={isErr ? 'alert' : 'status'}
      className={`fixed bottom-4 right-4 z-[60] max-w-md flex items-start gap-2.5 px-4 py-3 rounded-[4px] shadow-lg border text-xs font-medium ${
        isErr
          ? 'bg-[#fff5f5] border-[#ba2121] text-[#8a1818]'
          : 'bg-[#f0fdf4] border-emerald-500 text-emerald-900'
      }`}
    >
      {isErr ? (
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#ba2121]" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
      )}
      <span className="flex-1 leading-relaxed">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
