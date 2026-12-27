import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Download, Plus, Save, Search, ShieldCheck, Trash2 } from 'lucide-react';
import {
  ADMIN_ROLES,
  BOOTSTRAP_ADMIN_EMAIL,
  DEFAULT_ORG_SETTINGS,
  type AdminRole,
  type AdminUserDoc,
  type AuditLog,
  type OrgSettings,
  formatTimestamp,
  humanizeEnum,
} from '../../types/paymentAdmin';
import {
  deleteEntity,
  exportRowsToCsv,
  saveOrgSettings,
  savePortalAdmin,
} from '../../services/paymentAdminService';
import { AdminModal, ConfirmDialog, StatusBadge } from './AdminUiPrimitives';

// ------------------------------------------------------------------
// Audit Logs (Read-Only)
// ------------------------------------------------------------------
export function AuditLogsSection({ logs }: { logs: AuditLog[] }) {
  const [search, setSearch] = useState('');
  const [flagFilter, setFlagFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (flagFilter && l.actionFlag !== flagFilter) return false;
      if (!q) return true;
      return [l.modelName, l.objectRepr, l.changeMessage, l.actorEmail, l.actionFlag]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [logs, search, flagFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-semibold text-slate-900">Audit logs</h1>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-[3px]">
              /admin/admin/logentry/
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable admin action trail. Entries cannot be modified or deleted.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportRowsToCsv(
              'studiescorner_audit_logs',
              ['Action', 'Model', 'Object', 'Message', 'Actor Email', 'Time'],
              filtered.map((l) => [
                l.actionFlag,
                l.modelName,
                l.objectRepr,
                l.changeMessage,
                l.actorEmail,
                formatTimestamp(l.createdAt),
              ]),
            )
          }
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-[4px] p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, model, object, or message…"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-[4px]"
          />
        </div>
        <select
          value={flagFilter}
          onChange={(e) => setFlagFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
        >
          <option value="">All actions</option>
          {['ADD', 'CHANGE', 'DELETE', 'VERIFY', 'REFUND', 'BULK', 'SEED'].map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <span className="text-[11px] text-slate-500 ml-auto tabular-nums">
          {filtered.length} entries
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f1f5f9] text-[11px] uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Timestamp</th>
                <th className="px-3.5 py-2.5 font-semibold">Action</th>
                <th className="px-3.5 py-2.5 font-semibold">Model</th>
                <th className="px-3.5 py-2.5 font-semibold">Object</th>
                <th className="px-3.5 py-2.5 font-semibold">Message</th>
                <th className="px-3.5 py-2.5 font-semibold">Actor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-400">
                    No audit entries recorded yet.
                  </td>
                </tr>
              ) : (
                filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {formatTimestamp(l.createdAt)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="inline-block px-1.5 py-0.5 rounded-[3px] bg-slate-100 border border-slate-200 font-mono text-[10px] font-semibold text-slate-700">
                        {l.actionFlag}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 font-medium text-slate-800">{l.modelName}</td>
                    <td className="px-3.5 py-2.5 text-slate-700">{l.objectRepr}</td>
                    <td className="px-3.5 py-2.5 text-slate-600">{l.changeMessage}</td>
                    <td className="px-3.5 py-2.5 text-slate-500 font-mono text-[11px]">
                      {l.actorEmail}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Org Settings (/settings/org_config)
// ------------------------------------------------------------------
export function OrgSettingsSection({
  settings,
  onSaved,
  onSuccess,
  onError,
}: {
  settings: OrgSettings | null;
  onSaved: (next: OrgSettings) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [form, setForm] = useState<Omit<OrgSettings, 'ownerId' | 'updatedAt'>>(
    () => settings || DEFAULT_ORG_SETTINGS,
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      const { ownerId: _o, updatedAt: _u, ...rest } = settings;
      void _o;
      void _u;
      setForm(rest);
    }
  }, [settings]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveOrgSettings(form);
      onSaved({ ...form, ownerId: settings?.ownerId || '', updatedAt: new Date().toISOString() });
      onSuccess('Organization settings saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-lg font-semibold text-slate-900">Org settings</h1>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-[3px]">
            /admin/studiescorner/orgsettings/
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Company billing metadata, GST defaults, FX conversion rates, and refund SLA policy.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-[4px] p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Company Name *
            </label>
            <input
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">GSTIN</label>
            <input
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">SAC Code</label>
            <input
              value={form.sacCode}
              onChange={(e) => setForm({ ...form, sacCode: e.target.value })}
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Default GST %
            </label>
            <input
              type="number"
              min={0}
              max={28}
              value={form.defaultGstPercent}
              onChange={(e) => setForm({ ...form, defaultGstPercent: Number(e.target.value) })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Invoice Prefix
            </label>
            <input
              value={form.invoicePrefix}
              onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })}
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Support Email *
            </label>
            <input
              type="email"
              required
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Support Phone
            </label>
            <input
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Enquiry Phone
            </label>
            <input
              value={form.enquiryPhone}
              onChange={(e) => setForm({ ...form, enquiryPhone: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Refund SLA (Days)
            </label>
            <input
              type="number"
              min={1}
              max={180}
              value={form.refundSlaDays}
              onChange={(e) => setForm({ ...form, refundSlaDays: Number(e.target.value) })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Jurisdiction
            </label>
            <input
              value={form.jurisdiction}
              onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                USD→INR
              </label>
              <input
                type="number"
                step="0.01"
                min={1}
                value={form.usdToInr}
                onChange={(e) => setForm({ ...form, usdToInr: Number(e.target.value) })}
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                AED→INR
              </label>
              <input
                type="number"
                step="0.01"
                min={1}
                value={form.aedToInr}
                onChange={(e) => setForm({ ...form, aedToInr: Number(e.target.value) })}
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                GBP→INR
              </label>
              <input
                type="number"
                step="0.01"
                min={1}
                value={form.gbpToInr}
                onChange={(e) => setForm({ ...form, gbpToInr: Number(e.target.value) })}
                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
          </div>
        </div>
        <div className="pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[4px] bg-[#417690] hover:bg-[#205067] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving…' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

// ------------------------------------------------------------------
// Admin Users Directory (/admins/{uid})
// ------------------------------------------------------------------
export function AdminUsersSection({
  admins,
  currentUid,
  currentEmail,
  onSuccess,
  onError,
}: {
  admins: AdminUserDoc[];
  currentUid: string;
  currentEmail: string;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<AdminRole>('finance_admin');
  const [isActive, setIsActive] = useState(true);
  const [isEdit, setIsEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserDoc | null>(null);

  const isBootstrap = currentEmail.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

  function openAdd() {
    setIsEdit(false);
    setUid('');
    setEmail('');
    setDisplayName('');
    setRole('finance_admin');
    setIsActive(true);
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await savePortalAdmin({ uid, email, displayName, role, isActive, isEdit });
      setModalOpen(false);
      onSuccess(`${isEdit ? 'Updated' : 'Added'} admin ${email}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save admin user.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-semibold text-slate-900">Admin users</h1>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-[3px]">
              /admin/auth/adminuser/
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Root admin ({BOOTSTRAP_ADMIN_EMAIL}) is always authorized. Add additional Firebase UIDs below.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#417690] hover:bg-[#205067] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Admin user</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f1f5f9] text-[11px] uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Display Name</th>
                <th className="px-3.5 py-2.5 font-semibold">Email</th>
                <th className="px-3.5 py-2.5 font-semibold">UID</th>
                <th className="px-3.5 py-2.5 font-semibold">Role</th>
                <th className="px-3.5 py-2.5 font-semibold">Active</th>
                <th className="px-3.5 py-2.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="bg-[#f8fbfd]">
                <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                  <div className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#417690] shrink-0" />
                    <span>Bootstrap Root Admin</span>
                  </div>
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-700">
                  {BOOTSTRAP_ADMIN_EMAIL}
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-400">system-root</td>
                <td className="px-3.5 py-2.5">
                  <StatusBadge value="super_admin" />
                </td>
                <td className="px-3.5 py-2.5">
                  <StatusBadge value="active" />
                </td>
                <td className="px-3.5 py-2.5 text-right text-[10px] text-slate-400">Protected</td>
              </tr>
              {admins.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2.5 font-medium text-slate-800">{a.displayName}</td>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-700">{a.email}</td>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-500">{a.id}</td>
                  <td className="px-3.5 py-2.5">
                    <StatusBadge value={a.role} />
                  </td>
                  <td className="px-3.5 py-2.5">
                    <StatusBadge value={a.isActive === false ? 'inactive' : 'active'} />
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    {(isBootstrap || !a.isPortalFormat) && a.id !== currentUid && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(a)}
                        className="p-1.5 rounded-[3px] text-[#ba2121] hover:bg-rose-50 cursor-pointer"
                        title="Remove admin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        open={modalOpen}
        title="Add Admin user"
        onClose={() => !saving && setModalOpen(false)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Firebase UID *
            </label>
            <input
              required
              disabled={isEdit}
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="e.g. abc123XYZ..."
              className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Google Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Display Name *
            </label>
            <input
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
            >
              {ADMIN_ROLES.map((r) => (
                <option key={r} value={r}>
                  {humanizeEnum(r)}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#417690]"
            />
            <span>Active</span>
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-[4px] bg-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#417690] rounded-[4px] cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Admin"
        message={`Revoke portal access for ${deleteTarget?.email || ''}?`}
        confirmLabel="Remove"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void deleteEntity('admins', deleteTarget.id, 'AdminUser', deleteTarget.email)
            .then(() => {
              onSuccess(`Removed admin ${deleteTarget.email}.`);
              setDeleteTarget(null);
            })
            .catch((err) => onError(err instanceof Error ? err.message : 'Failed to remove admin.'));
        }}
      />
    </div>
  );
}
