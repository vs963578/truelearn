import { useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
} from 'firebase/firestore';
import {
  ChevronRight,
  ExternalLink,
  Eye,
  Home,
  Loader2,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { auth, db, googleProvider } from '../firebase';
import {
  ADMIN_SECTION_MAP,
  ADMIN_SECTIONS,
  AGREEMENT_STATUSES,
  APP_USER_ROLES,
  ATTENDANCE_STATUSES,
  BOARDS,
  BOOTSTRAP_ADMIN_EMAIL,
  CURRENCIES,
  GRADE_CLASSES,
  ONLINE_CLASS_STATUSES,
  PAYMENT_METHODS,
  QUERY_SOURCES,
  QUERY_STATUSES,
  REFUND_REASONS,
  REFUND_STATUSES,
  SCREENSHOT_STATUSES,
  STUDENT_STATUSES,
  addDaysIso,
  formatCurrency,
  humanizeEnum,
  resolveAdminSectionFromPath,
  todayIso,
  type AdminModuleGroup,
  type AdminSectionId,
  type AdminUserDoc,
  type AppUser,
  type AuditLog,
  type Board,
  type Currency,
  type GradeClass,
  type OnlineClassV2,
  type OrgSettings,
  type Payment,
  type PaymentAgreement,
  type PaymentMethod,
  type PaymentScreenshot,
  type QueryRecord,
  type RefundReasonCategory,
  type RefundRequest,
  type RefundStatus,
  type ScreenshotVerificationStatus,
  type Student,
  type StudentStatus,
  type TeacherAttendence,
  type TuitionPackage,
  type Tutor,
} from '../types/paymentAdmin';
import {
  checkSeedState,
  deleteEntity,
  fetchOrgSettings,
  saveAppUser,
  saveOnlineClass,
  savePackage,
  savePaymentAgreement,
  savePaymentScreenshot,
  saveQueryRecord,
  saveRefund,
  saveStudent,
  saveTeacherAttendence,
  saveTutor,
  seedInitialSampleData,
} from '../services/paymentAdminService';
import { DjangoAdminLogin, type AdminSession } from './DjangoAdminLogin';
import { AdminOverview } from './admin/AdminOverview';
import { PaymentsSection } from './admin/PaymentsSection';
import { GenericCrudSection } from './admin/GenericCrudSection';
import {
  AdminUsersSection,
  AuditLogsSection,
  OrgSettingsSection,
} from './admin/SystemSections';
import {
  ImagePreviewModal,
  ToastBanner,
  isSafeHttpUrl,
} from './admin/AdminUiPrimitives';

interface PaymentAdminPortalProps {
  user: User | null;
  authReady: boolean;
  adminSession: AdminSession | null;
  onAdminSessionChange: (session: AdminSession | null) => void;
  onNavigatePublic: () => void;
}

const SIDEBAR_GROUPS: AdminModuleGroup[] = [
  'Dashboard',
  'StudiesCorner',
  'Landingpage',
  'Authentication & System',
];

function getCreatedAtMillis(value: unknown): number {
  if (!value || typeof value !== 'object') return 0;
  const candidate = value as { toMillis?: () => number; seconds?: number };
  try {
    if (typeof candidate.toMillis === 'function') {
      const ms = Number(candidate.toMillis());
      return Number.isFinite(ms) ? ms : 0;
    }
    if (typeof candidate.seconds === 'number') {
      return candidate.seconds * 1000;
    }
  } catch {
    return 0;
  }
  return 0;
}

function renderSlaCountdown(slaDueDate: string, status: RefundStatus) {
  if (status === 'processed' || status === 'rejected') {
    return <span className="text-[11px] text-slate-400">Closed</span>;
  }
  if (!slaDueDate) return '—';
  const target = new Date(`${slaDueDate}T00:00:00Z`).getTime();
  if (Number.isNaN(target)) return slaDueDate;
  const daysLeft = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
  const cls =
    daysLeft < 0
      ? 'text-[#ba2121] font-semibold'
      : daysLeft <= 10
        ? 'text-amber-700 font-semibold'
        : 'text-emerald-700';
  return (
    <span className={`text-[11px] tabular-nums ${cls}`}>
      {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
    </span>
  );
}

export function PaymentAdminPortal({
  user,
  authReady,
  adminSession,
  onAdminSessionChange,
  onNavigatePublic,
}: PaymentAdminPortalProps) {
  const [section, setSection] = useState<AdminSectionId>(() =>
    resolveAdminSectionFromPath(window.location.pathname, window.location.hash),
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Firebase Auth & RBAC check
  const [isAdmin, setIsAdmin] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Live collections
  const [payments, setPayments] = useState<Payment[]>([]);
  const [paymentAgreements, setPaymentAgreements] = useState<PaymentAgreement[]>([]);
  const [paymentScreenshots, setPaymentScreenshots] = useState<PaymentScreenshot[]>([]);
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [packages, setPackages] = useState<TuitionPackage[]>([]);
  const [appUsers, setAppUsers] = useState<AppUser[]>([]);
  const [onlineClasses, setOnlineClasses] = useState<OnlineClassV2[]>([]);
  const [queries, setQueries] = useState<QueryRecord[]>([]);
  const [teacherAttendences, setTeacherAttendences] = useState<TeacherAttendence[]>([]);
  const [admins, setAdmins] = useState<AdminUserDoc[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [orgSettings, setOrgSettings] = useState<OrgSettings | null>(null);
  const [seeded, setSeeded] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [listenerErrors, setListenerErrors] = useState<string[]>([]);

  // Cross-section actions & modals
  const [pendingRefundCreate, setPendingRefundCreate] = useState<Record<string, unknown> | null>(
    null,
  );
  const [previewShot, setPreviewShot] = useState<PaymentScreenshot | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  function showToast(type: 'success' | 'error', message: string) {
    setToast({ type, message });
  }

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync section with browser back/forward
  useEffect(() => {
    function onPop() {
      setSection(resolveAdminSectionFromPath(window.location.pathname, window.location.hash));
    }
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  function navigateSection(next: AdminSectionId) {
    setSection(next);
    setMobileSidebarOpen(false);
    const meta = ADMIN_SECTION_MAP[next];
    if (meta && window.location.pathname !== meta.path) {
      window.history.pushState({}, '', meta.path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Verify admin RBAC after Firebase Auth ready
  useEffect(() => {
    let active = true;
    async function verifyRole() {
      if (!user) {
        if (active) {
          setIsAdmin(false);
          setPermissionDenied(false);
        }
        return;
      }
      if (!user.emailVerified) {
        if (active) {
          setIsAdmin(false);
          setPermissionDenied(true);
        }
        return;
      }
      if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
        if (active) {
          setIsAdmin(true);
          setPermissionDenied(false);
        }
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'admins', user.uid));
        if (!active) return;
        const ok = snap.exists() && snap.data()?.isActive !== false;
        setIsAdmin(ok);
        setPermissionDenied(!ok);
      } catch {
        if (!active) return;
        setIsAdmin(false);
        setPermissionDenied(true);
      }
    }
    void verifyRole();
    return () => {
      active = false;
    };
  }, [user]);

  // Subscribe to all admin collections when BOTH adminSession and verified Google admin are ready
  useEffect(() => {
    if (!adminSession || !user || !isAdmin) return;
    setListenerErrors([]);

    const onSubError = (label: string) => (err: Error) => {
      console.warn(`Admin listener (${label}):`, err.message);
      setListenerErrors((prev) => {
        const entry = `${label}: ${err.message}`;
        return prev.includes(entry) ? prev : [...prev, entry];
      });
    };

    const unsubs = [
      onSnapshot(
        query(collection(db, 'payments'), limit(150)),
        (snap) => {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Payment, 'id'>),
          }));
          items.sort((a, b) => {
            const dateCmp = String(b.paymentDate || '').localeCompare(String(a.paymentDate || ''));
            if (dateCmp !== 0) return dateCmp;
            return getCreatedAtMillis(b.createdAt) - getCreatedAtMillis(a.createdAt);
          });
          setPayments(items);
        },
        onSubError('payments'),
      ),
      onSnapshot(
        query(collection(db, 'paymentAgreements'), limit(100)),
        (snap) =>
          setPaymentAgreements(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentAgreement, 'id'>) })),
          ),
        onSubError('paymentAgreements'),
      ),
      onSnapshot(
        query(collection(db, 'paymentScreenshots'), limit(100)),
        (snap) =>
          setPaymentScreenshots(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentScreenshot, 'id'>) })),
          ),
        onSubError('paymentScreenshots'),
      ),
      onSnapshot(
        query(collection(db, 'refunds'), limit(100)),
        (snap) => setRefunds(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RefundRequest, 'id'>) }))),
        onSubError('refunds'),
      ),
      onSnapshot(
        query(collection(db, 'students'), limit(150)),
        (snap) => setStudents(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Student, 'id'>) }))),
        onSubError('students'),
      ),
      onSnapshot(
        query(collection(db, 'tutors'), limit(100)),
        (snap) => setTutors(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Tutor, 'id'>) }))),
        onSubError('tutors'),
      ),
      onSnapshot(
        query(collection(db, 'packages'), limit(100)),
        (snap) =>
          setPackages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TuitionPackage, 'id'>) }))),
        onSubError('packages'),
      ),
      onSnapshot(
        query(collection(db, 'appUsers'), limit(100)),
        (snap) => setAppUsers(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppUser, 'id'>) }))),
        onSubError('appUsers'),
      ),
      onSnapshot(
        query(collection(db, 'onlineClasses'), limit(100)),
        (snap) =>
          setOnlineClasses(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OnlineClassV2, 'id'>) })),
          ),
        onSubError('onlineClasses'),
      ),
      onSnapshot(
        query(collection(db, 'queries'), limit(100)),
        (snap) => setQueries(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QueryRecord, 'id'>) }))),
        onSubError('queries'),
      ),
      onSnapshot(
        query(collection(db, 'teacherAttendences'), limit(100)),
        (snap) =>
          setTeacherAttendences(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TeacherAttendence, 'id'>) })),
          ),
        onSubError('teacherAttendences'),
      ),
      onSnapshot(
        query(collection(db, 'admins'), limit(50)),
        (snap) =>
          setAdmins(
            snap.docs.map((d) => {
              const raw = d.data() as Record<string, unknown>;
              return {
                id: d.id,
                uid: typeof raw.uid === 'string' ? raw.uid : d.id,
                email: String(raw.email || ''),
                displayName: String(raw.displayName || 'Admin'),
                role: (raw.role || 'viewer') as AdminUserDoc['role'],
                isActive: typeof raw.isActive === 'boolean' ? raw.isActive : true,
                createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : undefined,
                addedBy: typeof raw.addedBy === 'string' ? raw.addedBy : undefined,
                isPortalFormat: 'createdBy' in raw,
              };
            }),
          ),
        onSubError('admins'),
      ),
      onSnapshot(
        query(collection(db, 'auditLogs'), limit(120)),
        (snap) => {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AuditLog, 'id'>),
          }));
          items.sort(
            (a, b) => getCreatedAtMillis(b.createdAt) - getCreatedAtMillis(a.createdAt),
          );
          setAuditLogs(items);
        },
        onSubError('auditLogs'),
      ),
    ];

    void fetchOrgSettings().then((s) => setOrgSettings(s));
    void checkSeedState().then((flag) => setSeeded(flag));

    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [adminSession, user, isAdmin]);

  // Auth handlers matching /crm exactly
  async function handleGoogleSignIn() {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  }

  async function handleAdminOnlyLogout() {
    if (adminSession?.token) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminSession.token}` },
        });
      } catch {
        // ignore network errors
      }
    }
    onAdminSessionChange(null);
  }

  async function handleFirebaseSignOut() {
    await signOut(auth);
  }

  async function handleSignOut() {
    await handleAdminOnlyLogout();
    await signOut(auth);
  }

  async function handleSeedSampleData() {
    setSeeding(true);
    try {
      const res = await seedInitialSampleData();
      setSeeded(true);
      showToast(
        'success',
        res.created > 0
          ? `Added ${res.created} starter records (package, tutor, student, payment, agreement, class).`
          : 'Starter records were already populated.',
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to populate sample data.');
    } finally {
      setSeeding(false);
    }
  }

  const counts = useMemo<Record<AdminSectionId, number>>(
    () => ({
      overview: 0,
      payments: payments.length,
      paymentAgreements: paymentAgreements.length,
      paymentScreenshots: paymentScreenshots.length,
      refunds: refunds.length,
      students: students.length,
      tutors: tutors.length,
      packages: packages.length,
      appUsers: appUsers.length,
      onlineClasses: onlineClasses.length,
      queries: queries.length,
      teacherAttendences: teacherAttendences.length,
      admins: admins.length + 1,
      auditLogs: auditLogs.length,
      settings: 0,
    }),
    [
      payments.length,
      paymentAgreements.length,
      paymentScreenshots.length,
      refunds.length,
      students.length,
      tutors.length,
      packages.length,
      appUsers.length,
      onlineClasses.length,
      queries.length,
      teacherAttendences.length,
      admins.length,
      auditLogs.length,
    ],
  );

  // Loading spinner matching Django admin aesthetic
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f8f8f8] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#417690]" />
      </div>
    );
  }

  // Exact same Django administration / StudiesCorner CRM login gate as /crm
  if (!adminSession || !user || permissionDenied) {
    return (
      <DjangoAdminLogin
        adminSession={adminSession}
        firebaseUser={user}
        permissionDenied={permissionDenied}
        firebaseSigningIn={signingIn}
        firebaseAuthError={authError}
        onAdminAuthenticated={(session) => onAdminSessionChange(session)}
        onAdminLogout={handleAdminOnlyLogout}
        onGoogleSignIn={handleGoogleSignIn}
        onFirebaseSignOut={handleFirebaseSignOut}
        onNavigatePublic={onNavigatePublic}
        portalPath="/admin"
      />
    );
  }

  const activeMeta = ADMIN_SECTION_MAP[section];

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-slate-900 flex flex-col">
      {/* Top Django-style Header Bar */}
      <header className="sticky top-0 z-30 bg-[#417690] text-white border-b border-[#205067] h-12 px-3 sm:px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded hover:bg-white/15 cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => navigateSection('overview')}
            className="text-sm font-semibold tracking-tight text-[#f5dd5d] hover:underline truncate cursor-pointer"
          >
            StudiesCorner Administration
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="hidden sm:inline text-[#dcebf2] truncate max-w-[200px]">
            {user.email}
          </span>
          <button
            type="button"
            onClick={onNavigatePublic}
            className="hidden sm:inline-flex items-center gap-1 hover:underline text-white cursor-pointer"
          >
            <span>View site</span>
            <ExternalLink className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#205067] hover:bg-[#173c4d] font-medium cursor-pointer"
          >
            <LogOut className="w-3 h-3" />
            <span>Log out</span>
          </button>
        </div>
      </header>

      {/* Breadcrumbs Bar */}
      <div className="bg-[#79aec8] text-white text-[11px] px-4 py-1.5 flex items-center gap-1.5 border-b border-[#5b93b0]">
        <button
          type="button"
          onClick={() => navigateSection('overview')}
          className="inline-flex items-center gap-1 hover:underline cursor-pointer"
        >
          <Home className="w-3 h-3" />
          <span>Home</span>
        </button>
        {section !== 'overview' && (
          <>
            <ChevronRight className="w-3 h-3 opacity-80" />
            <span className="opacity-90">{activeMeta.group}</span>
            <ChevronRight className="w-3 h-3 opacity-80" />
            <span className="font-semibold">{activeMeta.label}</span>
          </>
        )}
      </div>

      <div className="flex flex-1 min-h-0 relative">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } fixed lg:static inset-y-0 left-0 top-[76px] lg:top-0 z-20 w-60 bg-white border-r border-slate-200 overflow-y-auto transition-transform duration-150 shrink-0`}
        >
          <nav className="p-2.5 space-y-4">
            {SIDEBAR_GROUPS.map((group) => {
              const items = ADMIN_SECTIONS.filter((s) => s.group === group);
              return (
                <div key={group}>
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#205067] bg-[#eef5f9] rounded-[3px] mb-1">
                    {group}
                  </div>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const active = section === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigateSection(item.id)}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[3px] text-xs text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#417690] text-white font-semibold'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          {item.id !== 'overview' && item.id !== 'settings' && (
                            <span
                              className={`text-[10px] tabular-nums px-1.5 py-0.5 rounded-[2px] ${
                                active
                                  ? 'bg-white/20 text-white'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {counts[item.id] ?? 0}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-x-hidden">
          {listenerErrors.length > 0 && (
            <div
              role="alert"
              className="mb-4 rounded-[4px] border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  Some database collections could not be loaded:
                </p>
                <p className="mt-0.5 text-[11px] font-mono break-all">
                  {listenerErrors.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setListenerErrors([])}
                className="text-amber-700 hover:text-amber-900 shrink-0 cursor-pointer"
                aria-label="Dismiss database notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {section === 'overview' && (
            <AdminOverview
              payments={payments}
              refunds={refunds}
              auditLogs={auditLogs}
              counts={counts}
              seeded={seeded}
              seeding={seeding}
              onSeedSampleData={() => void handleSeedSampleData()}
              onNavigateSection={navigateSection}
            />
          )}

          {section === 'payments' && (
            <PaymentsSection
              payments={payments}
              students={students}
              packages={packages}
              orgSettings={orgSettings}
              onCreateRefundForPayment={(p) => {
                const reqDate = todayIso();
                setPendingRefundCreate({
                  refundCode: `REF-${Date.now().toString().slice(-5)}`,
                  paymentId: p.id,
                  paymentCode: p.paymentCode,
                  studentName: p.studentName,
                  parentEmail: p.parentEmail,
                  requestedAmount: p.amountPaid || p.totalAmount,
                  currency: p.currency,
                  reasonCategory: 'other',
                  description: `Refund claim for ${p.paymentCode}`,
                  status: 'requested',
                  requestedDate: reqDate,
                  slaDueDate: addDaysIso(reqDate, orgSettings?.refundSlaDays || 45),
                  resolutionNote: '',
                });
                navigateSection('refunds');
              }}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'refunds' && (
            <GenericCrudSection<RefundRequest>
              title="Refund requests"
              singularLabel="Refund request"
              description="Exception refund claims tracked under StudiesCorner's 45-day SLA review policy."
              routePath="/admin/studiescorner/refundrequest/"
              rows={refunds}
              initialCreateValues={pendingRefundCreate}
              onInitialCreateConsumed={() => setPendingRefundCreate(null)}
              getSearchText={(r) => `${r.refundCode} ${r.paymentCode} ${r.studentName} ${r.parentEmail}`}
              getRowTitle={(r) => r.refundCode}
              columns={[
                { key: 'refundCode', label: 'Code', mono: true },
                { key: 'paymentCode', label: 'Payment', mono: true },
                { key: 'studentName', label: 'Student' },
                {
                  key: 'requestedAmount',
                  label: 'Amount',
                  align: 'right',
                  render: (r) => formatCurrency(r.requestedAmount, r.currency),
                },
                {
                  key: 'reasonCategory',
                  label: 'Reason',
                  render: (r) => humanizeEnum(r.reasonCategory),
                },
                { key: 'status', label: 'Status', isBadge: true },
                {
                  key: 'slaDueDate',
                  label: 'SLA',
                  render: (r) => renderSlaCountdown(r.slaDueDate, r.status),
                },
              ]}
              filters={[
                { key: 'status', label: 'statuses', options: REFUND_STATUSES },
                { key: 'reasonCategory', label: 'reasons', options: REFUND_REASONS },
              ]}
              fields={[
                { key: 'refundCode', label: 'Refund Code', type: 'text', required: true },
                {
                  key: 'paymentId',
                  label: 'Linked Payment',
                  type: 'select',
                  required: true,
                  disabledOnEdit: true,
                  options: payments.map((p) => ({
                    value: p.id,
                    label: `${p.paymentCode} — ${p.studentName} (${formatCurrency(p.amountPaid || p.totalAmount, p.currency)})`,
                  })),
                },
                { key: 'studentName', label: 'Student Name', type: 'text', required: true },
                { key: 'parentEmail', label: 'Parent Email', type: 'email', required: true },
                { key: 'requestedAmount', label: 'Requested Amount', type: 'number', min: 0, step: 0.01, required: true },
                { key: 'currency', label: 'Currency', type: 'select', options: CURRENCIES, required: true },
                { key: 'reasonCategory', label: 'Reason Category', type: 'select', options: REFUND_REASONS, required: true },
                { key: 'status', label: 'Status', type: 'select', options: REFUND_STATUSES, required: true },
                { key: 'requestedDate', label: 'Requested Date', type: 'date', required: true },
                { key: 'slaDueDate', label: 'SLA Due Date', type: 'date', required: true },
                { key: 'description', label: 'Description', type: 'textarea', fullWidth: true, required: true },
                { key: 'resolutionNote', label: 'Resolution Note', type: 'textarea', fullWidth: true },
              ]}
              onFieldChange={(key, value, current) => {
                if (key === 'paymentId') {
                  const p = payments.find((item) => item.id === String(value));
                  if (p) {
                    return {
                      ...current,
                      paymentCode: p.paymentCode,
                      studentName: p.studentName,
                      parentEmail: p.parentEmail,
                      requestedAmount: p.amountPaid || p.totalAmount,
                      currency: p.currency,
                    };
                  }
                }
                if (key === 'requestedDate' && typeof value === 'string') {
                  return {
                    ...current,
                    slaDueDate: addDaysIso(value, orgSettings?.refundSlaDays || 45),
                  };
                }
                return current;
              }}
              defaultValues={() => {
                const today = todayIso();
                const first = payments[0];
                return {
                  refundCode: `REF-${Date.now().toString().slice(-5)}`,
                  paymentId: first?.id || '',
                  paymentCode: first?.paymentCode || '',
                  studentName: first?.studentName || '',
                  parentEmail: first?.parentEmail || '',
                  requestedAmount: first ? first.amountPaid || first.totalAmount : 0,
                  currency: first?.currency || 'INR',
                  reasonCategory: 'other',
                  description: '',
                  status: 'requested',
                  requestedDate: today,
                  slaDueDate: addDaysIso(today, orgSettings?.refundSlaDays || 45),
                  resolutionNote: '',
                };
              }}
              toFormValues={(r) => ({ ...r })}
              onSave={async (v, existingId) => {
                const linkedPayment = payments.find((p) => p.id === String(v.paymentId));
                await saveRefund(
                  {
                    refundCode: String(v.refundCode || ''),
                    paymentId: String(v.paymentId || ''),
                    paymentCode: String(linkedPayment?.paymentCode || v.paymentCode || 'PAY'),
                    studentName: String(v.studentName || ''),
                    parentEmail: String(v.parentEmail || ''),
                    requestedAmount: Number(v.requestedAmount || 0),
                    currency: (v.currency || 'INR') as Currency,
                    reasonCategory: (v.reasonCategory || 'other') as RefundReasonCategory,
                    description: String(v.description || ''),
                    status: (v.status || 'requested') as RefundStatus,
                    requestedDate: String(v.requestedDate || todayIso()),
                    slaDueDate: String(v.slaDueDate || addDaysIso(todayIso(), 45)),
                    resolutionNote: String(v.resolutionNote || ''),
                  },
                  existingId,
                );
              }}
              onDelete={(r) => deleteEntity('refunds', r.id, 'RefundRequest', r.refundCode)}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'students' && (
            <GenericCrudSection<Student>
              title="Students"
              singularLabel="Student"
              description="Enrolled StudiesCorner students (Classes 3–10) and parent contacts."
              routePath="/admin/studiescorner/student/"
              rows={students}
              getSearchText={(s) => `${s.studentCode} ${s.fullName} ${s.parentName} ${s.parentEmail} ${s.city}`}
              getRowTitle={(s) => s.fullName}
              columns={[
                { key: 'studentCode', label: 'Code', mono: true },
                { key: 'fullName', label: 'Student' },
                { key: 'parentName', label: 'Parent' },
                { key: 'gradeClass', label: 'Class' },
                { key: 'board', label: 'Board' },
                { key: 'tutorName', label: 'Tutor' },
                { key: 'activePackageName', label: 'Package' },
                { key: 'status', label: 'Status', isBadge: true },
              ]}
              filters={[
                { key: 'status', label: 'statuses', options: STUDENT_STATUSES },
                { key: 'board', label: 'boards', options: BOARDS },
              ]}
              fields={[
                { key: 'studentCode', label: 'Student Code', type: 'text', required: true },
                { key: 'fullName', label: 'Full Name', type: 'text', required: true },
                { key: 'parentName', label: 'Parent Name', type: 'text', required: true },
                { key: 'parentEmail', label: 'Parent Email', type: 'email', required: true },
                { key: 'parentPhone', label: 'Parent Phone', type: 'text', required: true },
                { key: 'gradeClass', label: 'Grade / Class', type: 'select', options: GRADE_CLASSES, required: true },
                { key: 'board', label: 'Board', type: 'select', options: BOARDS, required: true },
                { key: 'status', label: 'Status', type: 'select', options: STUDENT_STATUSES, required: true },
                { key: 'schoolName', label: 'School', type: 'text' },
                { key: 'subjects', label: 'Subjects', type: 'tags' },
                { key: 'city', label: 'City', type: 'text' },
                { key: 'country', label: 'Country', type: 'text' },
                {
                  key: 'tutorId',
                  label: 'Assigned Tutor',
                  type: 'select',
                  options: tutors.map((t) => ({ value: t.id, label: `${t.fullName} (${t.tutorCode})` })),
                },
                {
                  key: 'activePackageId',
                  label: 'Active Package',
                  type: 'select',
                  options: packages.map((p) => ({ value: p.id, label: `${p.name} (${p.code})` })),
                },
                { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
              ]}
              onFieldChange={(key, value, current) => {
                if (key === 'tutorId') {
                  const t = tutors.find((item) => item.id === String(value));
                  return { ...current, tutorName: t?.fullName || '' };
                }
                if (key === 'activePackageId') {
                  const p = packages.find((item) => item.id === String(value));
                  return { ...current, activePackageName: p?.name || '' };
                }
                return current;
              }}
              defaultValues={() => ({
                studentCode: `STU-${Date.now().toString().slice(-4)}`,
                fullName: '',
                parentName: '',
                parentEmail: '',
                parentPhone: '+91 ',
                gradeClass: 'Class 8',
                board: 'CBSE',
                schoolName: '',
                subjects: 'Maths, Science',
                city: '',
                country: 'India',
                tutorId: '',
                tutorName: '',
                activePackageId: '',
                activePackageName: '',
                status: 'active',
                notes: '',
              })}
              toFormValues={(s) => ({ ...s, subjects: s.subjects.join(', ') })}
              onSave={async (v, existingId) => {
                const t = tutors.find((item) => item.id === String(v.tutorId || ''));
                const p = packages.find((item) => item.id === String(v.activePackageId || ''));
                await saveStudent(
                  {
                    studentCode: String(v.studentCode || ''),
                    fullName: String(v.fullName || ''),
                    parentName: String(v.parentName || ''),
                    parentEmail: String(v.parentEmail || ''),
                    parentPhone: String(v.parentPhone || ''),
                    gradeClass: (v.gradeClass || 'Class 8') as GradeClass,
                    board: (v.board || 'CBSE') as Board,
                    schoolName: String(v.schoolName || ''),
                    subjects: String(v.subjects || '')
                      .split(',')
                      .map((x) => x.trim())
                      .filter(Boolean),
                    city: String(v.city || ''),
                    country: String(v.country || 'India'),
                    tutorId: String(v.tutorId || ''),
                    tutorName: t?.fullName || String(v.tutorName || ''),
                    activePackageId: String(v.activePackageId || ''),
                    activePackageName: p?.name || String(v.activePackageName || ''),
                    status: (v.status || 'active') as StudentStatus,
                    notes: String(v.notes || ''),
                  },
                  existingId,
                );
              }}
              onDelete={(s) => deleteEntity('students', s.id, 'Student', s.fullName)}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'tutors' && (
            <GenericCrudSection<Tutor>
              title="Tutors"
              singularLabel="Tutor"
              description="StudiesCorner 1-to-1 online teachers and payout rates."
              routePath="/admin/studiescorner/tutor/"
              rows={tutors}
              getSearchText={(t) => `${t.tutorCode} ${t.fullName} ${t.email} ${t.city}`}
              getRowTitle={(t) => t.fullName}
              columns={[
                { key: 'tutorCode', label: 'Code', mono: true },
                { key: 'fullName', label: 'Tutor Name' },
                { key: 'email', label: 'Email' },
                { key: 'subjects', label: 'Subjects' },
                {
                  key: 'payoutPerClassInr',
                  label: 'Payout/Class',
                  align: 'right',
                  render: (t) => formatCurrency(t.payoutPerClassInr, 'INR'),
                },
                { key: 'isVerified', label: 'Verified' },
                { key: 'isActive', label: 'Active' },
              ]}
              fields={[
                { key: 'tutorCode', label: 'Tutor Code', type: 'text', required: true },
                { key: 'fullName', label: 'Full Name', type: 'text', required: true },
                { key: 'email', label: 'Email', type: 'email', required: true },
                { key: 'phone', label: 'Phone', type: 'text', required: true },
                { key: 'subjects', label: 'Subjects', type: 'tags' },
                { key: 'boards', label: 'Boards', type: 'tags' },
                { key: 'payoutPerClassInr', label: 'Payout per Class (INR)', type: 'number', min: 0 },
                { key: 'city', label: 'City', type: 'text' },
                { key: 'isVerified', label: 'Verified Tutor', type: 'checkbox' },
                { key: 'isActive', label: 'Active', type: 'checkbox' },
              ]}
              defaultValues={() => ({
                tutorCode: `TUT-${Date.now().toString().slice(-4)}`,
                fullName: '',
                email: '',
                phone: '+91 ',
                subjects: 'Maths, Science',
                boards: 'CBSE, ICSE',
                payoutPerClassInr: 400,
                city: '',
                isVerified: true,
                isActive: true,
              })}
              toFormValues={(t) => ({
                ...t,
                subjects: t.subjects.join(', '),
                boards: t.boards.join(', '),
              })}
              onSave={async (v, existingId) => {
                await saveTutor(
                  {
                    tutorCode: String(v.tutorCode || ''),
                    fullName: String(v.fullName || ''),
                    email: String(v.email || ''),
                    phone: String(v.phone || ''),
                    subjects: String(v.subjects || '').split(',').map((x) => x.trim()).filter(Boolean),
                    boards: String(v.boards || '').split(',').map((x) => x.trim()).filter(Boolean),
                    payoutPerClassInr: Number(v.payoutPerClassInr || 0),
                    city: String(v.city || ''),
                    isVerified: Boolean(v.isVerified),
                    isActive: Boolean(v.isActive),
                  },
                  existingId,
                );
              }}
              onDelete={(t) => deleteEntity('tutors', t.id, 'Tutor', t.fullName)}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'packages' && (
            <GenericCrudSection<TuitionPackage>
              title="Tuition packages"
              singularLabel="Tuition package"
              description="Term packages, classes per week, rates, and GST rules."
              routePath="/admin/studiescorner/tuitionpackage/"
              rows={packages}
              getSearchText={(p) => `${p.code} ${p.name} ${p.subjectsSummary}`}
              getRowTitle={(p) => p.name}
              columns={[
                { key: 'code', label: 'Code', mono: true },
                { key: 'name', label: 'Package Name' },
                { key: 'durationMonths', label: 'Months', align: 'right' },
                { key: 'totalClasses', label: 'Classes', align: 'right' },
                {
                  key: 'baseAmountInr',
                  label: 'Base (INR)',
                  align: 'right',
                  render: (p) => formatCurrency(p.baseAmountInr, 'INR'),
                },
                { key: 'gstPercent', label: 'GST %', align: 'right' },
                { key: 'isActive', label: 'Active' },
              ]}
              fields={[
                { key: 'code', label: 'Package Code', type: 'text', required: true },
                { key: 'name', label: 'Package Name', type: 'text', required: true },
                { key: 'durationMonths', label: 'Duration (Months)', type: 'number', min: 0, max: 36 },
                { key: 'classesPerWeek', label: 'Classes per Week', type: 'number', min: 1, max: 14 },
                { key: 'totalClasses', label: 'Total Classes', type: 'number', min: 1, max: 1000 },
                { key: 'ratePerClassInr', label: 'Rate per Class (INR)', type: 'number', min: 0 },
                { key: 'baseAmountInr', label: 'Base Amount (INR)', type: 'number', min: 0 },
                { key: 'gstPercent', label: 'GST %', type: 'number', min: 0, max: 28 },
                { key: 'subjectsSummary', label: 'Subjects Summary', type: 'text', required: true, fullWidth: true },
                { key: 'description', label: 'Description', type: 'textarea', fullWidth: true },
                { key: 'isActive', label: 'Active', type: 'checkbox' },
              ]}
              onFieldChange={(key, _v, current) => {
                if (key === 'totalClasses' || key === 'ratePerClassInr') {
                  const total = Number(current.totalClasses || 0);
                  const rate = Number(current.ratePerClassInr || 0);
                  return { ...current, baseAmountInr: Math.round(total * rate) };
                }
                return current;
              }}
              defaultValues={() => ({
                code: `PKG-${Date.now().toString().slice(-4)}`,
                name: '',
                durationMonths: 3,
                classesPerWeek: 3,
                totalClasses: 36,
                ratePerClassInr: 650,
                baseAmountInr: 23400,
                gstPercent: orgSettings?.defaultGstPercent ?? 18,
                subjectsSummary: 'Maths, Science',
                description: '',
                isActive: true,
              })}
              toFormValues={(p) => ({ ...p })}
              onSave={async (v, existingId) => {
                await savePackage(
                  {
                    code: String(v.code || ''),
                    name: String(v.name || ''),
                    durationMonths: Number(v.durationMonths || 0),
                    classesPerWeek: Number(v.classesPerWeek || 1),
                    totalClasses: Number(v.totalClasses || 1),
                    ratePerClassInr: Number(v.ratePerClassInr || 0),
                    baseAmountInr: Number(v.baseAmountInr || 0),
                    gstPercent: Number(v.gstPercent ?? 18),
                    subjectsSummary: String(v.subjectsSummary || 'All Subjects'),
                    description: String(v.description || ''),
                    isActive: Boolean(v.isActive),
                  },
                  existingId,
                );
              }}
              onDelete={(p) => deleteEntity('packages', p.id, 'TuitionPackage', p.name)}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'paymentAgreements' && (
            <GenericCrudSection<PaymentAgreement>
              title="Payment agreements"
              singularLabel="Payment agreement"
              description="Signed parent fee agreements and installment plans."
              routePath="/admin/studiescorner/paymentagreement/"
              rows={paymentAgreements}
              getSearchText={(a) => `${a.agreementCode} ${a.studentName} ${a.parentName} ${a.parentEmail}`}
              getRowTitle={(a) => a.agreementCode}
              columns={[
                { key: 'agreementCode', label: 'Code', mono: true },
                { key: 'studentName', label: 'Student' },
                { key: 'parentName', label: 'Parent' },
                { key: 'packageName', label: 'Package' },
                {
                  key: 'totalAmount',
                  label: 'Total',
                  align: 'right',
                  render: (a) => formatCurrency(a.totalAmount, a.currency),
                },
                { key: 'status', label: 'Status', isBadge: true },
                { key: 'signedDate', label: 'Signed' },
              ]}
              filters={[{ key: 'status', label: 'statuses', options: AGREEMENT_STATUSES }]}
              fields={[
                { key: 'agreementCode', label: 'Agreement Code', type: 'text', required: true },
                { key: 'studentName', label: 'Student Name', type: 'text', required: true },
                { key: 'parentName', label: 'Parent Name', type: 'text', required: true },
                { key: 'parentEmail', label: 'Parent Email', type: 'email', required: true },
                { key: 'packageName', label: 'Package Name', type: 'text', required: true },
                { key: 'currency', label: 'Currency', type: 'select', options: CURRENCIES, required: true },
                { key: 'ratePerClass', label: 'Rate per Class', type: 'number', min: 0 },
                { key: 'totalClasses', label: 'Total Classes', type: 'number', min: 0 },
                { key: 'totalAmount', label: 'Total Amount', type: 'number', min: 0 },
                { key: 'status', label: 'Status', type: 'select', options: AGREEMENT_STATUSES, required: true },
                { key: 'signedDate', label: 'Signed Date', type: 'date', required: true },
                { key: 'validUntil', label: 'Valid Until', type: 'date', required: true },
                { key: 'installmentPlan', label: 'Installment Plan', type: 'text', fullWidth: true },
                { key: 'termsSummary', label: 'Terms Summary', type: 'textarea', fullWidth: true },
              ]}
              defaultValues={() => ({
                agreementCode: `AGR-${Date.now().toString().slice(-5)}`,
                studentName: '',
                parentName: '',
                parentEmail: '',
                packageName: packages[0]?.name || '',
                ratePerClass: packages[0]?.ratePerClassInr || 650,
                totalClasses: packages[0]?.totalClasses || 36,
                totalAmount: packages[0]?.baseAmountInr || 0,
                currency: 'INR',
                installmentPlan: 'Full upfront payment',
                status: 'active',
                signedDate: todayIso(),
                validUntil: addDaysIso(todayIso(), 90),
                termsSummary: '',
              })}
              toFormValues={(a) => ({ ...a })}
              onSave={async (v, existingId) => {
                await savePaymentAgreement(
                  {
                    agreementCode: String(v.agreementCode || ''),
                    studentName: String(v.studentName || ''),
                    parentName: String(v.parentName || ''),
                    parentEmail: String(v.parentEmail || ''),
                    packageName: String(v.packageName || ''),
                    ratePerClass: Number(v.ratePerClass || 0),
                    totalClasses: Number(v.totalClasses || 0),
                    totalAmount: Number(v.totalAmount || 0),
                    currency: (v.currency || 'INR') as Currency,
                    installmentPlan: String(v.installmentPlan || ''),
                    status: (v.status || 'active') as PaymentAgreement['status'],
                    signedDate: String(v.signedDate || todayIso()),
                    validUntil: String(v.validUntil || addDaysIso(todayIso(), 90)),
                    termsSummary: String(v.termsSummary || ''),
                  },
                  existingId,
                );
              }}
              onDelete={(a) =>
                deleteEntity('paymentAgreements', a.id, 'PaymentAgreement', a.agreementCode)
              }
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'paymentScreenshots' && (
            <GenericCrudSection<PaymentScreenshot>
              title="Payment screenshots"
              singularLabel="Payment screenshot"
              description="Payment proofs, UTR references, and safe in-page verification previews."
              routePath="/admin/studiescorner/paymentscreenshot/"
              rows={paymentScreenshots}
              getSearchText={(s) => `${s.screenshotCode} ${s.paymentCode} ${s.studentName} ${s.utrReference}`}
              getRowTitle={(s) => s.screenshotCode}
              columns={[
                { key: 'screenshotCode', label: 'Code', mono: true },
                { key: 'paymentCode', label: 'Payment', mono: true },
                { key: 'studentName', label: 'Student' },
                {
                  key: 'amount',
                  label: 'Amount',
                  align: 'right',
                  render: (s) => formatCurrency(s.amount, s.currency),
                },
                { key: 'utrReference', label: 'UTR', mono: true },
                { key: 'verificationStatus', label: 'Verification', isBadge: true },
                { key: 'uploadedDate', label: 'Uploaded' },
              ]}
              filters={[
                { key: 'verificationStatus', label: 'statuses', options: SCREENSHOT_STATUSES },
              ]}
              renderRowActions={(s) =>
                isSafeHttpUrl(s.imageUrl) ? (
                  <button
                    type="button"
                    onClick={() => setPreviewShot(s)}
                    className="p-1.5 rounded-[3px] text-slate-600 hover:bg-slate-100 cursor-pointer"
                    title="Preview payment proof"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                ) : null
              }
              fields={[
                { key: 'screenshotCode', label: 'Screenshot Code', type: 'text', required: true },
                { key: 'paymentCode', label: 'Payment Code', type: 'text', required: true },
                { key: 'studentName', label: 'Student Name', type: 'text', required: true },
                { key: 'amount', label: 'Amount', type: 'number', min: 0, step: 0.01 },
                { key: 'currency', label: 'Currency', type: 'select', options: CURRENCIES, required: true },
                { key: 'paymentMethod', label: 'Method', type: 'select', options: PAYMENT_METHODS, required: true },
                { key: 'utrReference', label: 'UTR Reference', type: 'text' },
                { key: 'uploadedDate', label: 'Uploaded Date', type: 'date', required: true },
                { key: 'verificationStatus', label: 'Verification Status', type: 'select', options: SCREENSHOT_STATUSES, required: true },
                { key: 'verifiedBy', label: 'Verified By', type: 'text' },
                { key: 'imageUrl', label: 'Image URL (HTTPS)', type: 'text', fullWidth: true },
                { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
              ]}
              defaultValues={() => ({
                screenshotCode: `SCR-${Date.now().toString().slice(-5)}`,
                paymentCode: payments[0]?.paymentCode || 'PAY',
                studentName: payments[0]?.studentName || '',
                amount: payments[0]?.totalAmount || 0,
                currency: 'INR',
                paymentMethod: 'upi',
                utrReference: '',
                uploadedDate: todayIso(),
                verificationStatus: 'pending',
                verifiedBy: '',
                imageUrl: '',
                notes: '',
              })}
              toFormValues={(s) => ({ ...s })}
              onSave={async (v, existingId) => {
                await savePaymentScreenshot(
                  {
                    screenshotCode: String(v.screenshotCode || ''),
                    paymentCode: String(v.paymentCode || ''),
                    studentName: String(v.studentName || ''),
                    amount: Number(v.amount || 0),
                    currency: (v.currency || 'INR') as Currency,
                    paymentMethod: (v.paymentMethod || 'upi') as PaymentMethod,
                    utrReference: String(v.utrReference || ''),
                    uploadedDate: String(v.uploadedDate || todayIso()),
                    verificationStatus: (v.verificationStatus || 'pending') as ScreenshotVerificationStatus,
                    verifiedBy: String(v.verifiedBy || ''),
                    imageUrl: String(v.imageUrl || ''),
                    notes: String(v.notes || ''),
                  },
                  existingId,
                );
              }}
              onDelete={(s) =>
                deleteEntity('paymentScreenshots', s.id, 'PaymentScreenshot', s.screenshotCode)
              }
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'appUsers' && (
            <GenericCrudSection<AppUser>
              title="App users"
              singularLabel="App user"
              description="Landingpage directory for students, parents, teachers, and staff."
              routePath="/admin/landingpage/appuser/"
              rows={appUsers}
              getSearchText={(u) => `${u.displayName} ${u.email} ${u.phone} ${u.city}`}
              getRowTitle={(u) => u.displayName}
              columns={[
                { key: 'displayName', label: 'Name' },
                { key: 'userRole', label: 'Role', isBadge: true },
                { key: 'phone', label: 'Phone' },
                { key: 'email', label: 'Email' },
                { key: 'gradeClass', label: 'Class' },
                { key: 'city', label: 'City' },
                { key: 'isActive', label: 'Active' },
              ]}
              filters={[{ key: 'userRole', label: 'roles', options: APP_USER_ROLES }]}
              fields={[
                { key: 'displayName', label: 'Display Name', type: 'text', required: true },
                { key: 'userRole', label: 'Role', type: 'select', options: APP_USER_ROLES, required: true },
                { key: 'phone', label: 'Phone', type: 'text' },
                { key: 'email', label: 'Email', type: 'email' },
                { key: 'gradeClass', label: 'Class / Grade', type: 'text' },
                { key: 'board', label: 'Board', type: 'text' },
                { key: 'subjects', label: 'Subjects', type: 'text' },
                { key: 'city', label: 'City', type: 'text' },
                { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
                { key: 'isActive', label: 'Active', type: 'checkbox' },
              ]}
              defaultValues={() => ({
                displayName: '',
                userRole: 'student',
                phone: '',
                email: '',
                gradeClass: '',
                board: 'CBSE',
                subjects: '',
                city: '',
                notes: '',
                isActive: true,
              })}
              toFormValues={(u) => ({ ...u })}
              onSave={async (v, existingId) => {
                await saveAppUser(
                  {
                    displayName: String(v.displayName || ''),
                    userRole: (v.userRole || 'student') as AppUser['userRole'],
                    phone: String(v.phone || ''),
                    email: String(v.email || ''),
                    gradeClass: String(v.gradeClass || ''),
                    board: String(v.board || ''),
                    subjects: String(v.subjects || ''),
                    city: String(v.city || ''),
                    notes: String(v.notes || ''),
                    isActive: Boolean(v.isActive),
                  },
                  existingId,
                );
              }}
              onDelete={(u) => deleteEntity('appUsers', u.id, 'AppUser', u.displayName)}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'onlineClasses' && (
            <GenericCrudSection<OnlineClassV2>
              title="Online class v2s"
              singularLabel="Online class v2"
              description="Scheduled, live, and completed 1-to-1 online class sessions."
              routePath="/admin/landingpage/onlineclassv2/"
              rows={onlineClasses}
              getSearchText={(c) => `${c.classCode} ${c.studentName} ${c.teacherName} ${c.subject}`}
              getRowTitle={(c) => c.classCode}
              columns={[
                { key: 'classCode', label: 'Code', mono: true },
                { key: 'studentName', label: 'Student' },
                { key: 'teacherName', label: 'Teacher' },
                { key: 'subject', label: 'Subject' },
                { key: 'scheduledDate', label: 'Date' },
                { key: 'scheduledTime', label: 'Time' },
                { key: 'status', label: 'Status', isBadge: true },
              ]}
              filters={[{ key: 'status', label: 'statuses', options: ONLINE_CLASS_STATUSES }]}
              fields={[
                { key: 'classCode', label: 'Class Code', type: 'text', required: true },
                { key: 'subject', label: 'Subject', type: 'text', required: true },
                { key: 'studentName', label: 'Student Name', type: 'text', required: true },
                { key: 'teacherName', label: 'Teacher Name', type: 'text', required: true },
                { key: 'gradeClass', label: 'Class / Grade', type: 'text' },
                { key: 'board', label: 'Board', type: 'text' },
                { key: 'scheduledDate', label: 'Date', type: 'date', required: true },
                { key: 'scheduledTime', label: 'Time (e.g. 18:00)', type: 'text' },
                { key: 'durationMinutes', label: 'Duration (min)', type: 'number', min: 0, max: 600 },
                { key: 'status', label: 'Status', type: 'select', options: ONLINE_CLASS_STATUSES, required: true },
                { key: 'meetingUrl', label: 'Meeting URL', type: 'text', fullWidth: true },
                { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
              ]}
              defaultValues={() => ({
                classCode: `CLS-${Date.now().toString().slice(-5)}`,
                studentName: students[0]?.fullName || '',
                teacherName: tutors[0]?.fullName || '',
                subject: 'Maths',
                gradeClass: 'Class 8',
                board: 'CBSE',
                scheduledDate: todayIso(),
                scheduledTime: '18:00',
                durationMinutes: 60,
                status: 'scheduled',
                meetingUrl: '',
                notes: '',
              })}
              toFormValues={(c) => ({ ...c })}
              onSave={async (v, existingId) => {
                await saveOnlineClass(
                  {
                    classCode: String(v.classCode || ''),
                    studentName: String(v.studentName || ''),
                    teacherName: String(v.teacherName || ''),
                    subject: String(v.subject || 'Maths'),
                    gradeClass: String(v.gradeClass || ''),
                    board: String(v.board || ''),
                    scheduledDate: String(v.scheduledDate || todayIso()),
                    scheduledTime: String(v.scheduledTime || ''),
                    durationMinutes: Number(v.durationMinutes || 60),
                    status: (v.status || 'scheduled') as OnlineClassV2['status'],
                    meetingUrl: String(v.meetingUrl || ''),
                    notes: String(v.notes || ''),
                  },
                  existingId,
                );
              }}
              onDelete={(c) => deleteEntity('onlineClasses', c.id, 'OnlineClassV2', c.classCode)}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'queries' && (
            <GenericCrudSection<QueryRecord>
              title="Querys"
              singularLabel="Query"
              description="Student and parent enquiry records with follow-up status."
              routePath="/admin/landingpage/query/"
              rows={queries}
              getSearchText={(q) => `${q.queryNumber} ${q.leadName} ${q.parentName} ${q.phone} ${q.city}`}
              getRowTitle={(q) => q.queryNumber}
              columns={[
                { key: 'queryNumber', label: 'Query #', mono: true },
                { key: 'leadName', label: 'Lead' },
                { key: 'phone', label: 'Phone' },
                { key: 'gradeClass', label: 'Class' },
                { key: 'source', label: 'Source', isBadge: true },
                { key: 'status', label: 'Status', isBadge: true },
                { key: 'followUpDate', label: 'Follow-up' },
              ]}
              filters={[
                { key: 'status', label: 'statuses', options: QUERY_STATUSES },
                { key: 'source', label: 'sources', options: QUERY_SOURCES },
              ]}
              fields={[
                { key: 'queryNumber', label: 'Query Number', type: 'text', required: true },
                { key: 'leadName', label: 'Lead Name', type: 'text', required: true },
                { key: 'parentName', label: 'Parent Name', type: 'text' },
                { key: 'phone', label: 'Phone', type: 'text' },
                { key: 'email', label: 'Email', type: 'email' },
                { key: 'gradeClass', label: 'Class', type: 'text' },
                { key: 'board', label: 'Board', type: 'text' },
                { key: 'subjects', label: 'Subjects', type: 'text' },
                { key: 'city', label: 'City', type: 'text' },
                { key: 'source', label: 'Source', type: 'select', options: QUERY_SOURCES, required: true },
                { key: 'status', label: 'Status', type: 'select', options: QUERY_STATUSES, required: true },
                { key: 'assignedTo', label: 'Assigned To', type: 'text' },
                { key: 'followUpDate', label: 'Follow-up Date', type: 'date' },
                { key: 'notes', label: 'Notes', type: 'textarea', fullWidth: true },
              ]}
              defaultValues={() => ({
                queryNumber: `QRY-${Date.now().toString().slice(-5)}`,
                leadName: '',
                parentName: '',
                phone: '',
                email: '',
                gradeClass: '',
                board: 'CBSE',
                subjects: '',
                city: '',
                source: 'website',
                status: 'new',
                assignedTo: '',
                followUpDate: todayIso(),
                notes: '',
              })}
              toFormValues={(q) => ({ ...q })}
              onSave={async (v, existingId) => {
                await saveQueryRecord(
                  {
                    queryNumber: String(v.queryNumber || ''),
                    leadName: String(v.leadName || ''),
                    parentName: String(v.parentName || ''),
                    phone: String(v.phone || ''),
                    email: String(v.email || ''),
                    gradeClass: String(v.gradeClass || ''),
                    board: String(v.board || ''),
                    subjects: String(v.subjects || ''),
                    city: String(v.city || ''),
                    source: (v.source || 'website') as QueryRecord['source'],
                    status: (v.status || 'new') as QueryRecord['status'],
                    assignedTo: String(v.assignedTo || ''),
                    followUpDate: String(v.followUpDate || ''),
                    notes: String(v.notes || ''),
                  },
                  existingId,
                );
              }}
              onDelete={(q) => deleteEntity('queries', q.id, 'QueryRecord', q.queryNumber)}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'teacherAttendences' && (
            <GenericCrudSection<TeacherAttendence>
              title="Teacher attendences"
              singularLabel="Teacher attendence"
              description="Daily teacher attendance, check-in/out times, and class durations."
              routePath="/admin/landingpage/teacherattendence/"
              rows={teacherAttendences}
              getSearchText={(t) => `${t.teacherName} ${t.studentName} ${t.subject} ${t.attendanceDate}`}
              getRowTitle={(t) => `${t.teacherName} (${t.attendanceDate})`}
              columns={[
                { key: 'teacherName', label: 'Teacher' },
                { key: 'studentName', label: 'Student' },
                { key: 'subject', label: 'Subject' },
                { key: 'attendanceDate', label: 'Date' },
                { key: 'checkInTime', label: 'In' },
                { key: 'checkOutTime', label: 'Out' },
                { key: 'durationMinutes', label: 'Min', align: 'right' },
                { key: 'status', label: 'Status', isBadge: true },
              ]}
              filters={[{ key: 'status', label: 'statuses', options: ATTENDANCE_STATUSES }]}
              fields={[
                { key: 'teacherName', label: 'Teacher Name', type: 'text', required: true },
                { key: 'studentName', label: 'Student Name', type: 'text' },
                { key: 'subject', label: 'Subject', type: 'text' },
                { key: 'attendanceDate', label: 'Date', type: 'date', required: true },
                { key: 'checkInTime', label: 'Check-In Time', type: 'text' },
                { key: 'checkOutTime', label: 'Check-Out Time', type: 'text' },
                { key: 'durationMinutes', label: 'Duration (min)', type: 'number', min: 0, max: 1440 },
                { key: 'status', label: 'Status', type: 'select', options: ATTENDANCE_STATUSES, required: true },
                { key: 'remarks', label: 'Remarks', type: 'textarea', fullWidth: true },
              ]}
              defaultValues={() => ({
                teacherName: tutors[0]?.fullName || '',
                studentName: students[0]?.fullName || '',
                subject: 'Maths',
                attendanceDate: todayIso(),
                checkInTime: '18:00',
                checkOutTime: '19:00',
                durationMinutes: 60,
                status: 'present',
                remarks: '',
              })}
              toFormValues={(t) => ({ ...t })}
              onSave={async (v, existingId) => {
                await saveTeacherAttendence(
                  {
                    teacherName: String(v.teacherName || ''),
                    studentName: String(v.studentName || ''),
                    subject: String(v.subject || ''),
                    attendanceDate: String(v.attendanceDate || todayIso()),
                    checkInTime: String(v.checkInTime || ''),
                    checkOutTime: String(v.checkOutTime || ''),
                    durationMinutes: Number(v.durationMinutes || 0),
                    status: (v.status || 'present') as TeacherAttendence['status'],
                    remarks: String(v.remarks || ''),
                  },
                  existingId,
                );
              }}
              onDelete={(t) =>
                deleteEntity(
                  'teacherAttendences',
                  t.id,
                  'TeacherAttendence',
                  `${t.teacherName} (${t.attendanceDate})`,
                )
              }
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'admins' && (
            <AdminUsersSection
              admins={admins}
              currentUid={user.uid}
              currentEmail={user.email || ''}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}

          {section === 'auditLogs' && <AuditLogsSection logs={auditLogs} />}

          {section === 'settings' && (
            <OrgSettingsSection
              settings={orgSettings}
              onSaved={setOrgSettings}
              onSuccess={(m) => showToast('success', m)}
              onError={(m) => showToast('error', m)}
            />
          )}
        </main>
      </div>

      {/* Safe in-page payment proof preview */}
      <ImagePreviewModal
        open={Boolean(previewShot)}
        title={`Payment Proof · ${previewShot?.screenshotCode || ''}`}
        meta={
          previewShot
            ? `${previewShot.studentName} · ${previewShot.paymentCode} · ${formatCurrency(previewShot.amount, previewShot.currency)}`
            : undefined
        }
        imageUrl={previewShot?.imageUrl || ''}
        onClose={() => setPreviewShot(null)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
