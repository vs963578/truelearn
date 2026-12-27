export type Currency = 'INR' | 'USD' | 'AED' | 'GBP';
export type Board = 'CBSE' | 'ICSE' | 'IGCSE' | 'IB' | 'State Board';
export type GradeClass =
  | 'Class 3'
  | 'Class 4'
  | 'Class 5'
  | 'Class 6'
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10';

export type PaymentStatus =
  | 'paid'
  | 'pending'
  | 'partially_paid'
  | 'failed'
  | 'refunded'
  | 'overdue';

export type PaymentMethod =
  | 'upi'
  | 'razorpay'
  | 'card'
  | 'netbanking'
  | 'bank_transfer'
  | 'intl_wire'
  | 'cash';

export type StudentStatus = 'active' | 'trial' | 'paused' | 'churned';

export type RefundReasonCategory =
  | 'wrong_commitment'
  | 'service_failure_60d'
  | 'duplicate_payment'
  | 'unauthorized_charge'
  | 'other';

export type RefundStatus =
  | 'requested'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'processed';

export type AdminRole =
  | 'super_admin'
  | 'finance_admin'
  | 'operations_admin'
  | 'viewer';

export type AuditActionFlag =
  | 'ADD'
  | 'CHANGE'
  | 'DELETE'
  | 'VERIFY'
  | 'REFUND'
  | 'BULK'
  | 'SEED';

export type AppUserRole = 'student' | 'parent' | 'teacher' | 'staff';
export type OnlineClassStatus =
  | 'scheduled'
  | 'live'
  | 'completed'
  | 'cancelled'
  | 'rescheduled';
export type QuerySource =
  | 'website'
  | 'whatsapp'
  | 'facebook'
  | 'referral'
  | 'call'
  | 'other';
export type QueryStatus =
  | 'new'
  | 'contacted'
  | 'demo_scheduled'
  | 'converted'
  | 'closed';
export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'late'
  | 'excused'
  | 'cancelled';
export type AgreementStatus =
  | 'active'
  | 'pending_signature'
  | 'completed'
  | 'terminated';
export type ScreenshotVerificationStatus = 'pending' | 'verified' | 'rejected';

export const CURRENCIES: Currency[] = ['INR', 'USD', 'AED', 'GBP'];
export const BOARDS: Board[] = ['CBSE', 'ICSE', 'IGCSE', 'IB', 'State Board'];
export const GRADE_CLASSES: GradeClass[] = [
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
];
export const PAYMENT_STATUSES: PaymentStatus[] = [
  'paid',
  'pending',
  'partially_paid',
  'failed',
  'refunded',
  'overdue',
];
export const PAYMENT_METHODS: PaymentMethod[] = [
  'upi',
  'razorpay',
  'card',
  'netbanking',
  'bank_transfer',
  'intl_wire',
  'cash',
];
export const STUDENT_STATUSES: StudentStatus[] = [
  'active',
  'trial',
  'paused',
  'churned',
];
export const REFUND_REASONS: RefundReasonCategory[] = [
  'wrong_commitment',
  'service_failure_60d',
  'duplicate_payment',
  'unauthorized_charge',
  'other',
];
export const REFUND_STATUSES: RefundStatus[] = [
  'requested',
  'under_review',
  'approved',
  'rejected',
  'processed',
];
export const ADMIN_ROLES: AdminRole[] = [
  'super_admin',
  'finance_admin',
  'operations_admin',
  'viewer',
];
export const APP_USER_ROLES: AppUserRole[] = [
  'student',
  'parent',
  'teacher',
  'staff',
];
export const ONLINE_CLASS_STATUSES: OnlineClassStatus[] = [
  'scheduled',
  'live',
  'completed',
  'cancelled',
  'rescheduled',
];
export const QUERY_SOURCES: QuerySource[] = [
  'website',
  'whatsapp',
  'facebook',
  'referral',
  'call',
  'other',
];
export const QUERY_STATUSES: QueryStatus[] = [
  'new',
  'contacted',
  'demo_scheduled',
  'converted',
  'closed',
];
export const ATTENDANCE_STATUSES: AttendanceStatus[] = [
  'present',
  'absent',
  'late',
  'excused',
  'cancelled',
];
export const AGREEMENT_STATUSES: AgreementStatus[] = [
  'active',
  'pending_signature',
  'completed',
  'terminated',
];
export const SCREENSHOT_STATUSES: ScreenshotVerificationStatus[] = [
  'pending',
  'verified',
  'rejected',
];

export const CODE_REGEX = /^[A-Z0-9_-]+$/;
export const INVOICE_REGEX = /^[A-Z0-9_\-/]+$/;
export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const BOOTSTRAP_ADMIN_EMAIL = 'vs963578.advs@gmail.com';

export interface AdminUserDoc {
  id: string;
  uid?: string;
  email: string;
  displayName: string;
  role: AdminRole | 'admin' | 'counselor';
  isActive?: boolean;
  createdBy?: string;
  addedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isPortalFormat: boolean;
}

export interface TuitionPackage {
  id: string;
  code: string;
  name: string;
  durationMonths: number;
  classesPerWeek: number;
  totalClasses: number;
  ratePerClassInr: number;
  baseAmountInr: number;
  gstPercent: number;
  subjectsSummary: string;
  isActive: boolean;
  description: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Tutor {
  id: string;
  tutorCode: string;
  fullName: string;
  email: string;
  phone: string;
  subjects: string[];
  boards: string[];
  payoutPerClassInr: number;
  city: string;
  isActive: boolean;
  isVerified: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Student {
  id: string;
  studentCode: string;
  fullName: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  gradeClass: GradeClass;
  board: Board;
  schoolName: string;
  subjects: string[];
  city: string;
  country: string;
  tutorId: string;
  tutorName: string;
  activePackageId: string;
  activePackageName: string;
  status: StudentStatus;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Payment {
  id: string;
  paymentCode: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  gradeClass: string;
  board: Board;
  tutorName: string;
  packageId: string;
  packageName: string;
  totalClasses: number;
  ratePerClassInr: number;
  currency: Currency;
  exchangeRateToInr: number;
  subtotalAmount: number;
  discountAmount: number;
  gstEnabled: boolean;
  gstPercent: number;
  gstAmount: number;
  totalAmount: number;
  amountPaid: number;
  refundedAmount: number;
  balanceDue: number;
  amountInr: number;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  gatewayPaymentId: string;
  gatewayOrderId: string;
  utrReference: string;
  paymentDate: string;
  dueDate: string;
  billingStart: string;
  billingEnd: string;
  isVerified: boolean;
  verifiedBy: string;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RefundRequest {
  id: string;
  refundCode: string;
  paymentId: string;
  paymentCode: string;
  studentName: string;
  parentEmail: string;
  requestedAmount: number;
  currency: Currency;
  reasonCategory: RefundReasonCategory;
  description: string;
  status: RefundStatus;
  requestedDate: string;
  slaDueDate: string;
  resolutionNote: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLog {
  id: string;
  actionFlag: AuditActionFlag;
  modelName: string;
  objectId: string;
  objectRepr: string;
  changeMessage: string;
  actorEmail: string;
  actorUid: string;
  createdAt?: unknown;
}

export interface OrgSettings {
  companyName: string;
  gstin: string;
  sacCode: string;
  defaultGstPercent: number;
  supportEmail: string;
  supportPhone: string;
  enquiryPhone: string;
  address: string;
  jurisdiction: string;
  refundSlaDays: number;
  invoicePrefix: string;
  usdToInr: number;
  aedToInr: number;
  gbpToInr: number;
  ownerId: string;
  updatedAt?: unknown;
}

export interface AppUser {
  id: string;
  displayName: string;
  userRole: AppUserRole;
  phone: string;
  email: string;
  gradeClass: string;
  board: string;
  subjects: string;
  city: string;
  isActive: boolean;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OnlineClassV2 {
  id: string;
  classCode: string;
  studentName: string;
  teacherName: string;
  subject: string;
  gradeClass: string;
  board: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  status: OnlineClassStatus;
  meetingUrl: string;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QueryRecord {
  id: string;
  queryNumber: string;
  leadName: string;
  parentName: string;
  phone: string;
  email: string;
  gradeClass: string;
  board: string;
  subjects: string;
  city: string;
  source: QuerySource;
  status: QueryStatus;
  assignedTo: string;
  followUpDate: string;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeacherAttendence {
  id: string;
  teacherName: string;
  studentName: string;
  subject: string;
  attendanceDate: string;
  checkInTime: string;
  checkOutTime: string;
  durationMinutes: number;
  status: AttendanceStatus;
  remarks: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentAgreement {
  id: string;
  agreementCode: string;
  studentName: string;
  parentName: string;
  parentEmail: string;
  packageName: string;
  ratePerClass: number;
  totalClasses: number;
  totalAmount: number;
  currency: Currency;
  installmentPlan: string;
  status: AgreementStatus;
  signedDate: string;
  validUntil: string;
  termsSummary: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentScreenshot {
  id: string;
  screenshotCode: string;
  paymentCode: string;
  studentName: string;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  utrReference: string;
  uploadedDate: string;
  verificationStatus: ScreenshotVerificationStatus;
  verifiedBy: string;
  imageUrl: string;
  notes: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AdminSectionId =
  | 'overview'
  | 'payments'
  | 'paymentAgreements'
  | 'paymentScreenshots'
  | 'refunds'
  | 'students'
  | 'tutors'
  | 'packages'
  | 'appUsers'
  | 'onlineClasses'
  | 'queries'
  | 'teacherAttendences'
  | 'admins'
  | 'auditLogs'
  | 'settings';

export type AdminModuleGroup =
  | 'Dashboard'
  | 'StudiesCorner'
  | 'Landingpage'
  | 'Authentication & System';

export interface AdminSectionMeta {
  id: AdminSectionId;
  label: string;
  singularLabel: string;
  group: AdminModuleGroup;
  path: string;
  description: string;
}

export const ADMIN_SECTIONS: AdminSectionMeta[] = [
  {
    id: 'overview',
    label: 'Site Administration',
    singularLabel: 'Overview',
    group: 'Dashboard',
    path: '/admin',
    description: 'Revenue KPIs, collection trends, and grouped module directory.',
  },
  {
    id: 'payments',
    label: 'Payments',
    singularLabel: 'Payment',
    group: 'StudiesCorner',
    path: '/admin/studiescorner/payment/',
    description: 'Financial transactions, GST invoices, verification & refunds.',
  },
  {
    id: 'paymentAgreements',
    label: 'Payment agreements',
    singularLabel: 'Payment agreement',
    group: 'StudiesCorner',
    path: '/admin/studiescorner/paymentagreement/',
    description: 'Signed parent fee agreements and installment plans.',
  },
  {
    id: 'paymentScreenshots',
    label: 'Payment screenshots',
    singularLabel: 'Payment screenshot',
    group: 'StudiesCorner',
    path: '/admin/studiescorner/paymentscreenshot/',
    description: 'Uploaded payment proofs, UTR references, and verification.',
  },
  {
    id: 'refunds',
    label: 'Refund requests',
    singularLabel: 'Refund request',
    group: 'StudiesCorner',
    path: '/admin/studiescorner/refundrequest/',
    description: 'Exception refund claims with 45-day SLA tracking.',
  },
  {
    id: 'students',
    label: 'Students',
    singularLabel: 'Student',
    group: 'StudiesCorner',
    path: '/admin/studiescorner/student/',
    description: 'Enrolled students (Classes 3–10) and parent contacts.',
  },
  {
    id: 'tutors',
    label: 'Tutors',
    singularLabel: 'Tutor',
    group: 'StudiesCorner',
    path: '/admin/studiescorner/tutor/',
    description: 'Assigned 1-to-1 online teachers and payout rates.',
  },
  {
    id: 'packages',
    label: 'Tuition packages',
    singularLabel: 'Tuition package',
    group: 'StudiesCorner',
    path: '/admin/studiescorner/tuitionpackage/',
    description: 'Term packages, pricing slabs, and GST settings.',
  },
  {
    id: 'appUsers',
    label: 'App users',
    singularLabel: 'App user',
    group: 'Landingpage',
    path: '/admin/landingpage/appuser/',
    description: 'Students, parents, teachers, and staff directory.',
  },
  {
    id: 'onlineClasses',
    label: 'Online class v2s',
    singularLabel: 'Online class v2',
    group: 'Landingpage',
    path: '/admin/landingpage/onlineclassv2/',
    description: 'Scheduled and completed 1-to-1 online class sessions.',
  },
  {
    id: 'queries',
    label: 'Querys',
    singularLabel: 'Query',
    group: 'Landingpage',
    path: '/admin/landingpage/query/',
    description: 'Parent and student enquiries and follow-up tracking.',
  },
  {
    id: 'teacherAttendences',
    label: 'Teacher attendences',
    singularLabel: 'Teacher attendence',
    group: 'Landingpage',
    path: '/admin/landingpage/teacherattendence/',
    description: 'Daily teacher check-in/out and class duration logs.',
  },
  {
    id: 'admins',
    label: 'Admin users',
    singularLabel: 'Admin user',
    group: 'Authentication & System',
    path: '/admin/auth/adminuser/',
    description: 'Authorized administrators and role permissions.',
  },
  {
    id: 'auditLogs',
    label: 'Audit logs',
    singularLabel: 'Audit log',
    group: 'Authentication & System',
    path: '/admin/admin/logentry/',
    description: 'Immutable trail of admin changes (read-only).',
  },
  {
    id: 'settings',
    label: 'Org settings',
    singularLabel: 'Org setting',
    group: 'Authentication & System',
    path: '/admin/studiescorner/orgsettings/',
    description: 'GSTIN, SAC code, FX rates, support & refund SLA config.',
  },
];

export const ADMIN_SECTION_MAP: Record<AdminSectionId, AdminSectionMeta> =
  ADMIN_SECTIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<AdminSectionId, AdminSectionMeta>,
  );

export function resolveAdminSectionFromPath(
  pathname: string,
  hash: string,
): AdminSectionId {
  const raw = (hash && hash.startsWith('#/admin') ? hash.slice(1) : pathname)
    .toLowerCase()
    .replace(/\/+$/, '');
  if (!raw || raw === '/admin') return 'overview';
  for (const s of ADMIN_SECTIONS) {
    const target = s.path.toLowerCase().replace(/\/+$/, '');
    if (raw === target || raw.startsWith(`${target}/`)) {
      return s.id;
    }
  }
  return 'overview';
}

export const DEFAULT_ORG_SETTINGS: Omit<OrgSettings, 'ownerId' | 'updatedAt'> = {
  companyName: 'StudiesCorner Education Private Limited',
  gstin: '',
  sacCode: '999293',
  defaultGstPercent: 18,
  supportEmail: 'support@studiescorner.in',
  supportPhone: '+91 98765 43210',
  enquiryPhone: '+91 98765 43210',
  address: 'Bengaluru, Karnataka, India',
  jurisdiction: 'Bengaluru, Karnataka',
  refundSlaDays: 45,
  invoicePrefix: 'SC-INV',
  usdToInr: 84,
  aedToInr: 22.9,
  gbpToInr: 106,
};

export function humanizeEnum(value: string): string {
  if (!value) return '—';
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatCurrency(amount: number, currency: Currency = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const symbol =
    currency === 'INR'
      ? '₹'
      : currency === 'USD'
        ? '$'
        : currency === 'AED'
          ? 'AED '
          : '£';
  try {
    if (currency === 'INR') {
      return `${symbol}${safe.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })}`;
    }
    return `${symbol}${safe.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  } catch {
    return `${symbol}${safe.toFixed(2)}`;
  }
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysIso(dateIso: string, days: number): string {
  const base = dateIso ? new Date(`${dateIso}T00:00:00Z`) : new Date();
  if (Number.isNaN(base.getTime())) return todayIso();
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

export function formatTimestamp(value: unknown): string {
  if (!value) return '—';
  if (typeof value === 'string') return value.slice(0, 16).replace('T', ' ');
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '—' : value.toISOString().slice(0, 16).replace('T', ' ');
  }
  if (typeof value === 'object' && value !== null) {
    const candidate = value as { toDate?: () => Date; toMillis?: () => number; seconds?: number };
    try {
      if (typeof candidate.toDate === 'function') {
        const d = candidate.toDate();
        if (d instanceof Date && !Number.isNaN(d.getTime())) {
          return d.toISOString().slice(0, 16).replace('T', ' ');
        }
      }
      if (typeof candidate.toMillis === 'function') {
        const d = new Date(candidate.toMillis());
        if (!Number.isNaN(d.getTime())) {
          return d.toISOString().slice(0, 16).replace('T', ' ');
        }
      }
      if (typeof candidate.seconds === 'number') {
        const d = new Date(candidate.seconds * 1000);
        if (!Number.isNaN(d.getTime())) {
          return d.toISOString().slice(0, 16).replace('T', ' ');
        }
      }
    } catch {
      return '—';
    }
  }
  return '—';
}

export function sanitizeCode(raw: string, fallbackPrefix = 'SC'): string {
  const cleaned = raw
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return cleaned || `${fallbackPrefix}-${Date.now().toString().slice(-6)}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function getExchangeRate(
  currency: Currency,
  settings?: Partial<OrgSettings> | null,
): number {
  if (currency === 'INR') return 1;
  if (currency === 'USD') return settings?.usdToInr && settings.usdToInr > 0 ? settings.usdToInr : 84;
  if (currency === 'AED') return settings?.aedToInr && settings.aedToInr > 0 ? settings.aedToInr : 22.9;
  if (currency === 'GBP') return settings?.gbpToInr && settings.gbpToInr > 0 ? settings.gbpToInr : 106;
  return 1;
}

export function computePaymentTotals(input: {
  subtotalAmount: number;
  discountAmount: number;
  gstEnabled: boolean;
  gstPercent: number;
  amountPaid: number;
  refundedAmount: number;
  exchangeRateToInr: number;
}) {
  const subtotal = Math.max(0, Number(input.subtotalAmount) || 0);
  const discount = Math.min(subtotal, Math.max(0, Number(input.discountAmount) || 0));
  const taxable = Math.max(0, subtotal - discount);
  const gstPct = input.gstEnabled ? Math.min(28, Math.max(0, Number(input.gstPercent) || 0)) : 0;
  const gstAmount = Number(((taxable * gstPct) / 100).toFixed(2));
  const totalAmount = Number((taxable + gstAmount).toFixed(2));
  const amountPaid = Math.max(0, Number(input.amountPaid) || 0);
  const refundedAmount = Math.max(0, Number(input.refundedAmount) || 0);
  const balanceDue = Math.max(0, Number((totalAmount - amountPaid + refundedAmount).toFixed(2)));
  const rate = input.exchangeRateToInr > 0 ? input.exchangeRateToInr : 1;
  const amountInr = Number((totalAmount * rate).toFixed(2));
  return {
    subtotalAmount: subtotal,
    discountAmount: discount,
    gstPercent: gstPct,
    gstAmount,
    totalAmount,
    amountPaid,
    refundedAmount,
    balanceDue,
    amountInr,
  };
}
