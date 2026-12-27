import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { humanizeEnum } from '../../types/paymentAdmin';
import { exportRowsToCsv } from '../../services/paymentAdminService';
import { AdminModal, ConfirmDialog, StatusBadge } from './AdminUiPrimitives';

export interface FieldOption {
  value: string;
  label: string;
}

export type FieldType =
  | 'text'
  | 'email'
  | 'number'
  | 'date'
  | 'select'
  | 'textarea'
  | 'checkbox'
  | 'tags';

export interface CrudFieldDef {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  options?: (string | FieldOption)[];
  min?: number;
  max?: number;
  step?: number;
  fullWidth?: boolean;
  disabledOnEdit?: boolean;
}

export interface CrudColumnDef<T> {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  isBadge?: boolean;
  mono?: boolean;
  render?: (row: T) => React.ReactNode;
}

export interface CrudFilterDef<T> {
  key: string;
  label: string;
  options: (string | FieldOption)[];
  match?: (row: T, filterValue: string) => boolean;
}

interface GenericCrudSectionProps<T extends { id: string }> {
  title: string;
  singularLabel: string;
  description: string;
  routePath: string;
  rows: T[];
  columns: CrudColumnDef<T>[];
  fields: CrudFieldDef[];
  filters?: CrudFilterDef<T>[];
  searchPlaceholder?: string;
  getSearchText: (row: T) => string;
  getRowTitle: (row: T) => string;
  defaultValues: () => Record<string, unknown>;
  toFormValues: (row: T) => Record<string, unknown>;
  onSave: (values: Record<string, unknown>, existingId?: string) => Promise<void>;
  onDelete: (row: T) => Promise<void>;
  onFieldChange?: (
    key: string,
    value: unknown,
    currentValues: Record<string, unknown>,
  ) => Record<string, unknown>;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
  initialCreateValues?: Record<string, unknown> | null;
  onInitialCreateConsumed?: () => void;
  renderRowActions?: (row: T) => React.ReactNode;
  csvFilename?: string;
}

function normalizeOptions(options?: (string | FieldOption)[]): FieldOption[] {
  if (!options) return [];
  return options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: humanizeEnum(opt) } : opt,
  );
}

export function GenericCrudSection<T extends { id: string }>({
  title,
  singularLabel,
  description,
  routePath,
  rows,
  columns,
  fields,
  filters = [],
  searchPlaceholder = 'Search records…',
  getSearchText,
  getRowTitle,
  defaultValues,
  toFormValues,
  onSave,
  onDelete,
  onFieldChange,
  onSuccess,
  onError,
  initialCreateValues,
  onInitialCreateConsumed,
  renderRowActions,
  csvFilename,
}: GenericCrudSectionProps<T>) {
  const [search, setSearch] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<T | null>(null);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (initialCreateValues) {
      setEditingRow(null);
      setFormError(null);
      setFormValues({ ...defaultValues(), ...initialCreateValues });
      setModalOpen(true);
      onInitialCreateConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCreateValues]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (q && !getSearchText(row).toLowerCase().includes(q)) return false;
      for (const f of filters) {
        const selected = activeFilters[f.key];
        if (!selected) continue;
        if (f.match) {
          if (!f.match(row, selected)) return false;
        } else {
          const val = String((row as Record<string, unknown>)[f.key] ?? '');
          if (val !== selected) return false;
        }
      }
      return true;
    });
  }, [rows, search, activeFilters, filters, getSearchText]);

  function openCreate() {
    setEditingRow(null);
    setFormError(null);
    setFormValues(defaultValues());
    setModalOpen(true);
  }

  function openEdit(row: T) {
    setEditingRow(row);
    setFormError(null);
    setFormValues(toFormValues(row));
    setModalOpen(true);
  }

  function handleChange(key: string, value: unknown) {
    setFormValues((prev) => {
      const next = { ...prev, [key]: value };
      return onFieldChange ? onFieldChange(key, value, next) : next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await onSave(formValues, editingRow?.id);
      setModalOpen(false);
      onSuccess?.(
        editingRow
          ? `Updated ${singularLabel} "${getRowTitle(editingRow)}".`
          : `Created ${singularLabel} successfully.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : `Failed to save ${singularLabel}.`;
      setFormError(msg);
      onError?.(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget);
      onSuccess?.(`Deleted ${singularLabel} "${getRowTitle(deleteTarget)}".`);
      setDeleteTarget(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : `Failed to delete ${singularLabel}.`;
      onError?.(msg);
    } finally {
      setDeleting(false);
    }
  }

  function handleExportCsv() {
    const headers = columns.map((c) => c.label);
    const data = filteredRows.map((row) =>
      columns.map((c) => {
        const val = (row as Record<string, unknown>)[c.key];
        return Array.isArray(val) ? val.join('; ') : String(val ?? '');
      }),
    );
    exportRowsToCsv(csvFilename || title.toLowerCase().replace(/\s+/g, '_'), headers, data);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-[3px]">
              {routePath}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#417690] hover:bg-[#205067] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add {singularLabel}</span>
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-[4px] p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#417690] focus:border-[#417690]"
          />
        </div>
        {filters.map((f) => {
          const opts = normalizeOptions(f.options);
          return (
            <select
              key={f.key}
              value={activeFilters[f.key] || ''}
              onChange={(e) =>
                setActiveFilters((prev) => ({ ...prev, [f.key]: e.target.value }))
              }
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#417690]"
            >
              <option value="">All {f.label}</option>
              {opts.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          );
        })}
        <span className="text-[11px] text-slate-500 ml-auto tabular-nums">
          {filteredRows.length} of {rows.length} shown
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f1f5f9] text-[11px] uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3.5 py-2.5 font-semibold whitespace-nowrap ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
                <th className="px-3.5 py-2.5 font-semibold text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="px-4 py-10 text-center text-xs text-slate-400"
                  >
                    No {title.toLowerCase()} match your current view. Click “Add {singularLabel}” to create one.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#f6fafc] transition-colors">
                    {columns.map((col) => {
                      const raw = (row as Record<string, unknown>)[col.key];
                      const alignCls =
                        col.align === 'right'
                          ? 'text-right tabular-nums'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left';
                      return (
                        <td
                          key={col.key}
                          className={`px-3.5 py-2.5 text-slate-700 align-middle ${alignCls} ${
                            col.mono ? 'font-mono text-[11px]' : ''
                          }`}
                        >
                          {col.render ? (
                            col.render(row)
                          ) : col.isBadge ? (
                            <StatusBadge value={String(raw ?? '')} />
                          ) : Array.isArray(raw) ? (
                            raw.length ? raw.join(', ') : '—'
                          ) : typeof raw === 'boolean' ? (
                            <StatusBadge value={raw ? 'Yes' : 'No'} />
                          ) : (
                            String(raw ?? '—') || '—'
                          )}
                        </td>
                      );
                    })}
                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap align-middle">
                      <div className="inline-flex items-center gap-1">
                        {renderRowActions?.(row)}
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="p-1.5 rounded-[3px] text-[#205067] hover:bg-[#e5f0f5] cursor-pointer"
                          title={`Edit ${singularLabel}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          className="p-1.5 rounded-[3px] text-[#ba2121] hover:bg-rose-50 cursor-pointer"
                          title={`Delete ${singularLabel}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <AdminModal
        open={modalOpen}
        title={editingRow ? `Change ${singularLabel}` : `Add ${singularLabel}`}
        subtitle={editingRow ? getRowTitle(editingRow) : `Create new record in ${routePath}`}
        onClose={() => !saving && setModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-[4px] bg-[#fff5f5] border border-[#ba2121] px-3 py-2 text-xs text-[#ba2121] font-medium"
            >
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {fields.map((f) => {
              const val = formValues[f.key];
              const isDisabled = Boolean(editingRow && f.disabledOnEdit);
              const opts = normalizeOptions(f.options);
              return (
                <div key={f.key} className={f.fullWidth ? 'sm:col-span-2' : ''}>
                  {f.type === 'checkbox' ? (
                    <label className="flex items-center gap-2 pt-4 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        disabled={isDisabled}
                        onChange={(e) => handleChange(f.key, e.target.checked)}
                        className="w-4 h-4 accent-[#417690]"
                      />
                      <span className="text-xs font-medium text-slate-800">{f.label}</span>
                    </label>
                  ) : (
                    <>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        {f.label}
                        {f.required && <span className="text-[#ba2121] ml-0.5">*</span>}
                      </label>
                      {f.type === 'select' ? (
                        <select
                          required={f.required}
                          disabled={isDisabled}
                          value={String(val ?? '')}
                          onChange={(e) => handleChange(f.key, e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#417690] disabled:bg-slate-100"
                        >
                          {!f.required && <option value="">— Select —</option>}
                          {opts.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : f.type === 'textarea' ? (
                        <textarea
                          required={f.required}
                          disabled={isDisabled}
                          rows={3}
                          value={String(val ?? '')}
                          placeholder={f.placeholder}
                          onChange={(e) => handleChange(f.key, e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#417690] disabled:bg-slate-100"
                        />
                      ) : f.type === 'tags' ? (
                        <input
                          type="text"
                          required={f.required}
                          disabled={isDisabled}
                          value={Array.isArray(val) ? val.join(', ') : String(val ?? '')}
                          placeholder={f.placeholder || 'Comma-separated (e.g. Maths, Science)'}
                          onChange={(e) => handleChange(f.key, e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#417690] disabled:bg-slate-100"
                        />
                      ) : (
                        <input
                          type={f.type}
                          required={f.required}
                          disabled={isDisabled}
                          min={f.min}
                          max={f.max}
                          step={f.step}
                          value={String(val ?? '')}
                          placeholder={f.placeholder}
                          onChange={(e) =>
                            handleChange(
                              f.key,
                              f.type === 'number' ? Number(e.target.value) : e.target.value,
                            )
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#417690] disabled:bg-slate-100"
                        />
                      )}
                    </>
                  )}
                  {f.helpText && (
                    <p className="text-[10px] text-slate-500 mt-1">{f.helpText}</p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-[4px] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#417690] hover:bg-[#205067] rounded-[4px] cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${singularLabel}`}
        message={`Are you sure you want to permanently delete "${
          deleteTarget ? getRowTitle(deleteTarget) : ''
        }"? This action is logged in the audit trail.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
