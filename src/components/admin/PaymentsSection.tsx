import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  BOARDS,
  CURRENCIES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type Board,
  type Currency,
  type OrgSettings,
  type Payment,
  type PaymentMethod,
  type PaymentStatus,
  type Student,
  type TuitionPackage,
  addDaysIso,
  computePaymentTotals,
  formatCurrency,
  getExchangeRate,
  humanizeEnum,
  todayIso,
} from '../../types/paymentAdmin';
import {
  type PaymentInput,
  deleteEntity,
  exportRowsToCsv,
  markPaymentStatus,
  savePayment,
  verifyPaymentToggle,
} from '../../services/paymentAdminService';
import { AdminModal, ConfirmDialog, StatusBadge } from './AdminUiPrimitives';

interface PaymentsSectionProps {
  payments: Payment[];
  students: Student[];
  packages: TuitionPackage[];
  orgSettings: OrgSettings | null;
  onCreateRefundForPayment: (payment: Payment) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

function buildDefaultPaymentForm(
  students: Student[],
  packages: TuitionPackage[],
  orgSettings: OrgSettings | null,
): PaymentInput {
  const firstStudent = students[0];
  const firstPkg =
    packages.find((p) => p.id === firstStudent?.activePackageId) || packages[0];
  const currency: Currency = 'INR';
  const rate = getExchangeRate(currency, orgSettings);
  const today = todayIso();
  const subtotal = firstPkg ? firstPkg.baseAmountInr : 0;
  const gstPct = orgSettings?.defaultGstPercent ?? 18;
  const totals = computePaymentTotals({
    subtotalAmount: subtotal,
    discountAmount: 0,
    gstEnabled: true,
    gstPercent: gstPct,
    amountPaid: 0,
    refundedAmount: 0,
    exchangeRateToInr: rate,
  });
  const suffix = Date.now().toString().slice(-5);
  return {
    paymentCode: `PAY-${new Date().getFullYear()}-${suffix}`,
    invoiceNumber: `${orgSettings?.invoicePrefix || 'SC-INV'}/${new Date().getFullYear()}/${suffix}`,
    studentId: firstStudent?.id || '',
    studentName: firstStudent?.fullName || '',
    parentName: firstStudent?.parentName || '',
    parentEmail: firstStudent?.parentEmail || '',
    parentPhone: firstStudent?.parentPhone || '',
    gradeClass: firstStudent?.gradeClass || 'Class 8',
    board: firstStudent?.board || 'CBSE',
    tutorName: firstStudent?.tutorName || '',
    packageId: firstPkg?.id || '',
    packageName: firstPkg?.name || 'Custom Term Plan',
    totalClasses: firstPkg?.totalClasses ?? 36,
    ratePerClassInr: firstPkg?.ratePerClassInr ?? 0,
    currency,
    exchangeRateToInr: rate,
    subtotalAmount: totals.subtotalAmount,
    discountAmount: totals.discountAmount,
    gstEnabled: true,
    gstPercent: totals.gstPercent,
    gstAmount: totals.gstAmount,
    totalAmount: totals.totalAmount,
    amountPaid: totals.amountPaid,
    refundedAmount: totals.refundedAmount,
    balanceDue: totals.balanceDue,
    amountInr: totals.amountInr,
    status: 'pending',
    paymentMethod: 'upi',
    gatewayPaymentId: '',
    gatewayOrderId: '',
    utrReference: '',
    paymentDate: today,
    dueDate: addDaysIso(today, 7),
    billingStart: today,
    billingEnd: addDaysIso(today, 90),
    isVerified: false,
    verifiedBy: '',
    notes: '',
  };
}

export function PaymentsSection({
  payments,
  students,
  packages,
  orgSettings,
  onCreateRefundForPayment,
  onSuccess,
  onError,
}: PaymentsSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [form, setForm] = useState<PaymentInput>(() =>
    buildDefaultPaymentForm(students, packages, orgSettings),
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [invoicePayment, setInvoicePayment] = useState<Payment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (methodFilter && p.paymentMethod !== methodFilter) return false;
      if (!q) return true;
      return [
        p.paymentCode,
        p.invoiceNumber,
        p.studentName,
        p.parentName,
        p.parentEmail,
        p.utrReference,
        p.gatewayPaymentId,
        p.packageName,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [payments, search, statusFilter, methodFilter]);

  function recalc(next: PaymentInput): PaymentInput {
    const totals = computePaymentTotals({
      subtotalAmount: next.subtotalAmount,
      discountAmount: next.discountAmount,
      gstEnabled: next.gstEnabled,
      gstPercent: next.gstPercent,
      amountPaid: next.amountPaid,
      refundedAmount: next.refundedAmount,
      exchangeRateToInr: next.exchangeRateToInr,
    });
    return { ...next, ...totals };
  }

  function openCreate() {
    setEditingPayment(null);
    setFormError(null);
    setForm(buildDefaultPaymentForm(students, packages, orgSettings));
    setModalOpen(true);
  }

  function openEdit(p: Payment) {
    setEditingPayment(p);
    setFormError(null);
    const { id: _id, ownerId: _o, createdAt: _c, updatedAt: _u, ...rest } = p;
    void _id;
    void _o;
    void _c;
    void _u;
    setForm({ ...rest });
    setModalOpen(true);
  }

  function handleStudentChange(studentId: string) {
    const s = students.find((st) => st.id === studentId);
    if (!s) {
      setForm((prev) => ({ ...prev, studentId }));
      return;
    }
    const pkg = packages.find((p) => p.id === s.activePackageId);
    setForm((prev) =>
      recalc({
        ...prev,
        studentId: s.id,
        studentName: s.fullName,
        parentName: s.parentName,
        parentEmail: s.parentEmail,
        parentPhone: s.parentPhone,
        gradeClass: s.gradeClass,
        board: s.board,
        tutorName: s.tutorName,
        packageId: pkg?.id || prev.packageId,
        packageName: pkg?.name || prev.packageName,
        totalClasses: pkg?.totalClasses ?? prev.totalClasses,
        ratePerClassInr: pkg?.ratePerClassInr ?? prev.ratePerClassInr,
        subtotalAmount: pkg ? pkg.baseAmountInr : prev.subtotalAmount,
      }),
    );
  }

  function handlePackageChange(packageId: string) {
    const pkg = packages.find((p) => p.id === packageId);
    if (!pkg) {
      setForm((prev) => ({ ...prev, packageId }));
      return;
    }
    setForm((prev) =>
      recalc({
        ...prev,
        packageId: pkg.id,
        packageName: pkg.name,
        totalClasses: pkg.totalClasses,
        ratePerClassInr: pkg.ratePerClassInr,
        gstPercent: pkg.gstPercent,
        subtotalAmount: pkg.baseAmountInr,
      }),
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await savePayment(recalc(form), editingPayment?.id);
      setModalOpen(false);
      onSuccess(
        editingPayment
          ? `Updated payment ${form.paymentCode}.`
          : `Created payment ${form.paymentCode}.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save payment.';
      setFormError(msg);
      onError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkMarkPaid() {
    const targets = payments.filter((p) => selectedIds.includes(p.id));
    if (!targets.length) return;
    try {
      for (const p of targets) {
        await markPaymentStatus(p, 'paid');
      }
      setSelectedIds([]);
      onSuccess(`Marked ${targets.length} payment(s) as Paid.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Bulk update failed.');
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      'studiescorner_payments',
      [
        'Payment Code',
        'Invoice',
        'Student',
        'Parent Email',
        'Package',
        'Currency',
        'Total',
        'Paid',
        'Balance Due',
        'Refunded',
        'Status',
        'Method',
        'UTR',
        'Verified',
        'Date',
      ],
      filtered.map((p) => [
        p.paymentCode,
        p.invoiceNumber,
        p.studentName,
        p.parentEmail,
        p.packageName,
        p.currency,
        p.totalAmount,
        p.amountPaid,
        p.balanceDue,
        p.refundedAmount,
        p.status,
        p.paymentMethod,
        p.utrReference,
        p.isVerified ? 'Yes' : 'No',
        p.paymentDate,
      ]),
    );
  }

  const allSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-semibold text-slate-900">Payments</h1>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-[3px]">
              /admin/studiescorner/payment/
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track invoices, GST calculations, multi-currency FX totals, verification, and refunds.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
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
            <span>Add Payment</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-[4px] p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payment code, invoice, student, UTR…"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#417690]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
        >
          <option value="">All statuses</option>
          {PAYMENT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {humanizeEnum(st)}
            </option>
          ))}
        </select>
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
        >
          <option value="">All methods</option>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {humanizeEnum(m)}
            </option>
          ))}
        </select>
        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => void handleBulkMarkPaid()}
            className="px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-[4px] hover:bg-emerald-100 cursor-pointer"
          >
            Mark {selectedIds.length} Paid
          </button>
        )}
        <span className="text-[11px] text-slate-500 ml-auto tabular-nums">
          {filtered.length} of {payments.length} shown
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f1f5f9] text-[11px] uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5 w-8">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])
                    }
                    className="accent-[#417690]"
                  />
                </th>
                <th className="px-3 py-2.5 font-semibold">Code / Invoice</th>
                <th className="px-3 py-2.5 font-semibold">Student</th>
                <th className="px-3 py-2.5 font-semibold text-right">Total</th>
                <th className="px-3 py-2.5 font-semibold text-right">Paid / Due</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Method</th>
                <th className="px-3 py-2.5 font-semibold text-center">Verified</th>
                <th className="px-3 py-2.5 font-semibold">Date</th>
                <th className="px-3 py-2.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-xs text-slate-400">
                    {students.length === 0
                      ? 'Add a Student first, then record your first payment.'
                      : 'No payments found matching your filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#f6fafc] transition-colors">
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                          )
                        }
                        className="accent-[#417690]"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-mono font-semibold text-[#205067]">
                        {p.paymentCode}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {p.invoiceNumber}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-slate-800">{p.studentName}</div>
                      <div className="text-[10px] text-slate-500">{p.packageName}</div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {formatCurrency(p.totalAmount, p.currency)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      <div className="text-emerald-700 font-medium">
                        {formatCurrency(p.amountPaid, p.currency)}
                      </div>
                      {p.balanceDue > 0 && (
                        <div className="text-[10px] text-amber-700">
                          Due: {formatCurrency(p.balanceDue, p.currency)}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge value={p.status} />
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {humanizeEnum(p.paymentMethod)}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          void verifyPaymentToggle(p, !p.isVerified)
                            .then(() =>
                              onSuccess(
                                !p.isVerified
                                  ? `Verified ${p.paymentCode}.`
                                  : `Removed verification from ${p.paymentCode}.`,
                              ),
                            )
                            .catch((err) =>
                              onError(err instanceof Error ? err.message : 'Verification failed.'),
                            )
                        }
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10px] font-semibold border cursor-pointer ${
                          p.isVerified
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                        }`}
                        title="Toggle verification"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{p.isVerified ? 'Yes' : 'No'}</span>
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500 tabular-nums whitespace-nowrap">
                      {p.paymentDate}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setInvoicePayment(p)}
                          className="p-1.5 rounded-[3px] text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="View Invoice"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onCreateRefundForPayment(p)}
                          className="p-1.5 rounded-[3px] text-amber-700 hover:bg-amber-50 cursor-pointer"
                          title="Create Refund Request"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded-[3px] text-[#205067] hover:bg-[#e5f0f5] cursor-pointer"
                          title="Edit Payment"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="p-1.5 rounded-[3px] text-[#ba2121] hover:bg-rose-50 cursor-pointer"
                          title="Delete Payment"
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

      {/* Add / Edit Payment Modal */}
      <AdminModal
        open={modalOpen}
        title={editingPayment ? 'Change Payment' : 'Add Payment'}
        subtitle={
          editingPayment
            ? `${editingPayment.paymentCode} · ${editingPayment.invoiceNumber}`
            : 'Requires an existing Student record'
        }
        onClose={() => !saving && setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-[4px] bg-[#fff5f5] border border-[#ba2121] px-3 py-2 text-xs text-[#ba2121] font-medium">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Payment Code *
              </label>
              <input
                required
                value={form.paymentCode}
                onChange={(e) => setForm({ ...form, paymentCode: e.target.value.toUpperCase() })}
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Invoice Number *
              </label>
              <input
                required
                value={form.invoiceNumber}
                onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value.toUpperCase() })}
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Student *
              </label>
              <select
                required
                value={form.studentId}
                onChange={(e) => handleStudentChange(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
              >
                <option value="">— Select Student —</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.studentCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Package
              </label>
              <select
                value={form.packageId}
                onChange={(e) => handlePackageChange(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
              >
                <option value="">— Custom Plan —</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Board *
              </label>
              <select
                value={form.board}
                onChange={(e) => setForm({ ...form, board: e.target.value as Board })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
              >
                {BOARDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Parent Email *
              </label>
              <input
                type="email"
                required
                value={form.parentEmail}
                onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Currency
              </label>
              <select
                value={form.currency}
                onChange={(e) => {
                  const currency = e.target.value as Currency;
                  const exchangeRateToInr = getExchangeRate(currency, orgSettings);
                  setForm((prev) => recalc({ ...prev, currency, exchangeRateToInr }));
                }}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Subtotal ({form.currency})
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.subtotalAmount}
                onChange={(e) =>
                  setForm((prev) => recalc({ ...prev, subtotalAmount: Number(e.target.value) }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Discount ({form.currency})
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.discountAmount}
                onChange={(e) =>
                  setForm((prev) => recalc({ ...prev, discountAmount: Number(e.target.value) }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input
                type="checkbox"
                id="gstEnabled"
                checked={form.gstEnabled}
                onChange={(e) =>
                  setForm((prev) => recalc({ ...prev, gstEnabled: e.target.checked }))
                }
                className="w-4 h-4 accent-[#417690]"
              />
              <label htmlFor="gstEnabled" className="text-xs font-medium text-slate-800">
                Apply GST
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                GST %
              </label>
              <input
                type="number"
                min={0}
                max={28}
                disabled={!form.gstEnabled}
                value={form.gstPercent}
                onChange={(e) =>
                  setForm((prev) => recalc({ ...prev, gstPercent: Number(e.target.value) }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px] disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Amount Paid ({form.currency})
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.amountPaid}
                onChange={(e) =>
                  setForm((prev) => recalc({ ...prev, amountPaid: Number(e.target.value) }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PaymentStatus })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
              >
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {humanizeEnum(s)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Method
              </label>
              <select
                value={form.paymentMethod}
                onChange={(e) =>
                  setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-[4px]"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {humanizeEnum(m)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                UTR / Reference
              </label>
              <input
                value={form.utrReference}
                onChange={(e) => setForm({ ...form, utrReference: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Payment Date *
              </label>
              <input
                type="date"
                required
                value={form.paymentDate}
                onChange={(e) => setForm({ ...form, paymentDate: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Due Date *
              </label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Refunded Amount
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.refundedAmount}
                onChange={(e) =>
                  setForm((prev) => recalc({ ...prev, refundedAmount: Number(e.target.value) }))
                }
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
              />
            </div>
          </div>

          {/* Live Calculated Summary */}
          <div className="bg-[#eef5f9] border border-[#cfe0ea] rounded-[4px] p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-500">GST</span>
              <p className="font-semibold text-slate-900 tabular-nums">
                {formatCurrency(form.gstAmount, form.currency)}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                Total Invoice
              </span>
              <p className="font-bold text-[#205067] tabular-nums">
                {formatCurrency(form.totalAmount, form.currency)}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                Balance Due
              </span>
              <p className="font-semibold text-amber-800 tabular-nums">
                {formatCurrency(form.balanceDue, form.currency)}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-500">
                INR Equivalent
              </span>
              <p className="font-semibold text-slate-900 tabular-nums">
                {formatCurrency(form.amountInr, 'INR')}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-[4px]"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-[4px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#417690] hover:bg-[#205067] rounded-[4px] cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Payment'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Invoice Preview Modal */}
      <AdminModal
        open={Boolean(invoicePayment)}
        title={`Invoice ${invoicePayment?.invoiceNumber || ''}`}
        subtitle={invoicePayment?.paymentCode}
        onClose={() => setInvoicePayment(null)}
        maxWidth="max-w-xl"
      >
        {invoicePayment && (
          <div className="space-y-4 text-xs text-slate-700">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  {orgSettings?.companyName || 'StudiesCorner Education Private Limited'}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {orgSettings?.address || 'Bengaluru, Karnataka, India'}
                </p>
                {orgSettings?.gstin && (
                  <p className="text-[11px] font-mono text-slate-500">GSTIN: {orgSettings.gstin}</p>
                )}
              </div>
              <div className="text-right">
                <StatusBadge value={invoicePayment.status} />
                <p className="text-[11px] text-slate-500 mt-1">
                  Date: {invoicePayment.paymentDate}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] uppercase text-slate-400 font-semibold">Billed To</p>
                <p className="font-semibold text-slate-900 mt-0.5">{invoicePayment.parentName}</p>
                <p>{invoicePayment.studentName} ({invoicePayment.gradeClass})</p>
                <p className="text-slate-500">{invoicePayment.parentEmail}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase text-slate-400 font-semibold">Package</p>
                <p className="font-semibold text-slate-900 mt-0.5">{invoicePayment.packageName}</p>
                <p>{invoicePayment.totalClasses} classes · {invoicePayment.board}</p>
                <p className="text-slate-500">Method: {humanizeEnum(invoicePayment.paymentMethod)}</p>
              </div>
            </div>
            <div className="border border-slate-200 rounded-[4px] overflow-hidden">
              <div className="flex justify-between px-3 py-2 border-b border-slate-100">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatCurrency(invoicePayment.subtotalAmount, invoicePayment.currency)}
                </span>
              </div>
              {invoicePayment.discountAmount > 0 && (
                <div className="flex justify-between px-3 py-2 border-b border-slate-100 text-emerald-700">
                  <span>Discount</span>
                  <span className="tabular-nums">
                    -{formatCurrency(invoicePayment.discountAmount, invoicePayment.currency)}
                  </span>
                </div>
              )}
              {invoicePayment.gstEnabled && (
                <div className="flex justify-between px-3 py-2 border-b border-slate-100">
                  <span>GST ({invoicePayment.gstPercent}%)</span>
                  <span className="tabular-nums">
                    {formatCurrency(invoicePayment.gstAmount, invoicePayment.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between px-3 py-2.5 bg-slate-50 font-bold text-slate-900">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(invoicePayment.totalAmount, invoicePayment.currency)}
                </span>
              </div>
              <div className="flex justify-between px-3 py-2 text-emerald-700 border-t border-slate-100">
                <span>Amount Paid</span>
                <span className="tabular-nums">
                  {formatCurrency(invoicePayment.amountPaid, invoicePayment.currency)}
                </span>
              </div>
              <div className="flex justify-between px-3 py-2 text-amber-800 border-t border-slate-100">
                <span>Balance Due</span>
                <span className="tabular-nums">
                  {formatCurrency(invoicePayment.balanceDue, invoicePayment.currency)}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={() => setInvoicePayment(null)}
                className="px-3.5 py-1.5 rounded-[4px] bg-[#417690] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Payment"
        message={`Permanently delete payment ${deleteTarget?.paymentCode || ''}?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          setDeleting(true);
          void deleteEntity('payments', deleteTarget.id, 'Payment', deleteTarget.paymentCode)
            .then(() => {
              onSuccess(`Deleted payment ${deleteTarget.paymentCode}.`);
              setDeleteTarget(null);
            })
            .catch((err) => onError(err instanceof Error ? err.message : 'Delete failed.'))
            .finally(() => setDeleting(false));
        }}
      />
    </div>
  );
}
