import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Database,
  IndianRupee,
  Plus,
  RotateCcw,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ADMIN_SECTIONS,
  type AdminModuleGroup,
  type AdminSectionId,
  type AuditLog,
  type Payment,
  type RefundRequest,
  formatCurrency,
  formatTimestamp,
} from '../../types/paymentAdmin';
import { KpiCard, StatusBadge } from './AdminUiPrimitives';

interface AdminOverviewProps {
  payments: Payment[];
  refunds: RefundRequest[];
  auditLogs: AuditLog[];
  counts: Record<AdminSectionId, number>;
  seeded: boolean;
  seeding: boolean;
  onSeedSampleData: () => void;
  onNavigateSection: (section: AdminSectionId) => void;
}

const GROUP_ORDER: AdminModuleGroup[] = [
  'StudiesCorner',
  'Landingpage',
  'Authentication & System',
];

export function AdminOverview({
  payments,
  refunds,
  auditLogs,
  counts,
  seeded,
  seeding,
  onSeedSampleData,
  onNavigateSection,
}: AdminOverviewProps) {
  const stats = useMemo(() => {
    let collectedInr = 0;
    let pendingInr = 0;
    let refundedInr = 0;
    let verifiedCount = 0;
    const byMonth = new Map<string, number>();

    for (const p of payments) {
      const rate = p.exchangeRateToInr > 0 ? p.exchangeRateToInr : 1;
      collectedInr += (p.amountPaid || 0) * rate;
      pendingInr += (p.balanceDue || 0) * rate;
      refundedInr += (p.refundedAmount || 0) * rate;
      if (p.isVerified) verifiedCount += 1;

      const monthKey = (p.paymentDate || '').slice(0, 7) || 'Unknown';
      byMonth.set(monthKey, (byMonth.get(monthKey) || 0) + (p.amountPaid || 0) * rate);
    }

    const chartData = Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, amount]) => ({
        month,
        collected: Math.round(amount),
      }));

    const openRefunds = refunds.filter(
      (r) => r.status === 'requested' || r.status === 'under_review' || r.status === 'approved',
    ).length;

    return {
      collectedInr,
      pendingInr,
      refundedInr,
      verifiedCount,
      openRefunds,
      chartData,
    };
  }, [payments, refunds]);

  const recentPayments = useMemo(() => payments.slice(0, 6), [payments]);
  const recentLogs = useMemo(() => auditLogs.slice(0, 8), [auditLogs]);

  const showSeedCta = !seeded && payments.length === 0 && (counts.students || 0) === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Site administration</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            StudiesCorner payment, student, class, and audit management portal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showSeedCta && (
            <button
              type="button"
              onClick={onSeedSampleData}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border border-[#417690] bg-white text-[#205067] text-xs font-semibold hover:bg-[#eef5f9] cursor-pointer disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{seeding ? 'Populating…' : 'Load starter sample data'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigateSection('payments')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#417690] hover:bg-[#205067] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manage Payments</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Total Collected (INR)"
          value={formatCurrency(stats.collectedInr, 'INR')}
          hint={`${stats.verifiedCount} verified payment${stats.verifiedCount === 1 ? '' : 's'}`}
          icon={IndianRupee}
          accent="emerald"
        />
        <KpiCard
          label="Balance Due (INR)"
          value={formatCurrency(stats.pendingInr, 'INR')}
          hint={`${payments.length} total transaction${payments.length === 1 ? '' : 's'}`}
          icon={Wallet}
          accent="amber"
        />
        <KpiCard
          label="Active Students"
          value={String(counts.students || 0)}
          hint={`${counts.tutors || 0} tutor${counts.tutors === 1 ? '' : 's'} · ${counts.packages || 0} package${counts.packages === 1 ? '' : 's'}`}
          icon={Users}
          accent="teal"
        />
        <KpiCard
          label="Open Refund Claims"
          value={String(stats.openRefunds)}
          hint={`Refunded: ${formatCurrency(stats.refundedInr, 'INR')}`}
          icon={stats.openRefunds > 0 ? AlertTriangle : RotateCcw}
          accent={stats.openRefunds > 0 ? 'rose' : 'slate'}
        />
      </div>

      {/* Main Split: Django-style App Directory + Recent Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-4">
          {GROUP_ORDER.map((group) => {
            const items = ADMIN_SECTIONS.filter((s) => s.group === group);
            return (
              <section
                key={group}
                className="bg-white border border-slate-200 rounded-[4px] overflow-hidden"
              >
                <div className="bg-[#79aec8] text-white px-3.5 py-2 flex items-center justify-between">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.08em]">
                    {group}
                  </h2>
                  <span className="text-[10px] font-medium text-white/90">
                    {items.length} modules
                  </span>
                </div>
                <table className="w-full text-left border-collapse">
                  <tbody>
                    {items.map((item, idx) => (
                      <tr
                        key={item.id}
                        className={`${idx > 0 ? 'border-t border-slate-100' : ''} hover:bg-[#f6fafc] transition-colors`}
                      >
                        <td className="px-3.5 py-2.5">
                          <button
                            type="button"
                            onClick={() => onNavigateSection(item.id)}
                            className="text-[13px] font-semibold text-[#205067] hover:underline cursor-pointer text-left"
                          >
                            {item.label}
                          </button>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {item.description}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap hidden sm:table-cell">
                          <span className="text-[11px] font-mono text-slate-500">
                            {item.path}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          {item.id !== 'settings' ? (
                            <span className="inline-block min-w-[28px] text-center px-1.5 py-0.5 rounded-[3px] bg-slate-100 text-slate-700 text-[11px] font-semibold tabular-nums">
                              {counts[item.id] ?? 0}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">Config</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onNavigateSection(item.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#417690] hover:text-[#205067] cursor-pointer"
                          >
                            <span>Open</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            );
          })}
        </div>

        {/* Right Sidebar: Recent actions + Revenue bar chart */}
        <div className="space-y-5">
          <section className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
            <div className="bg-[#f1f5f9] border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-800">
                Collections by Month (INR)
              </h2>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                Last 6 months
              </span>
            </div>
            <div className="p-3 h-52 min-w-0">
              {stats.chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={184} minWidth={0}>
                  <BarChart data={stats.chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                    />
                    <Tooltip
                      formatter={(val) => formatCurrency(Number(val) || 0, 'INR')}
                      contentStyle={{ fontSize: 11, borderRadius: 4, borderColor: '#cbd5e1' }}
                    />
                    <Bar dataKey="collected" fill="#417690" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No payment records yet.
                </div>
              )}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
            <div className="bg-[#f1f5f9] border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-800">Recent actions</h2>
              <button
                type="button"
                onClick={() => onNavigateSection('auditLogs')}
                className="text-[11px] font-medium text-[#205067] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {recentLogs.length === 0 ? (
                <p className="p-3.5 text-xs text-slate-400">No audit entries recorded yet.</p>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className="px-3.5 py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 truncate">
                        {log.objectRepr}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {log.actionFlag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                      {log.changeMessage}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {log.actorEmail} · {formatTimestamp(log.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Recent Payments Preview */}
      {recentPayments.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
          <div className="bg-[#f1f5f9] border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-800">Latest Payments</h2>
            <button
              type="button"
              onClick={() => onNavigateSection('payments')}
              className="text-[11px] font-medium text-[#205067] hover:underline cursor-pointer"
            >
              Open Payments →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-3.5 py-2 font-semibold">Code</th>
                  <th className="px-3.5 py-2 font-semibold">Student</th>
                  <th className="px-3.5 py-2 font-semibold">Package</th>
                  <th className="px-3.5 py-2 font-semibold text-right">Total</th>
                  <th className="px-3.5 py-2 font-semibold">Status</th>
                  <th className="px-3.5 py-2 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-3.5 py-2 font-mono font-semibold text-[#205067]">
                      {p.paymentCode}
                    </td>
                    <td className="px-3.5 py-2 text-slate-800">{p.studentName}</td>
                    <td className="px-3.5 py-2 text-slate-600">{p.packageName}</td>
                    <td className="px-3.5 py-2 text-right font-semibold tabular-nums text-slate-900">
                      {formatCurrency(p.totalAmount, p.currency)}
                    </td>
                    <td className="px-3.5 py-2">
                      <StatusBadge value={p.status} />
                    </td>
                    <td className="px-3.5 py-2 text-slate-500 tabular-nums">{p.paymentDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
