import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  addDaysIso,
  type AdminRole,
  type AppUser,
  type AuditActionFlag,
  type AuditLog,
  type OnlineClassV2,
  type OrgSettings,
  type Payment,
  type PaymentAgreement,
  type PaymentScreenshot,
  type QueryRecord,
  type RefundRequest,
  type Student,
  type TeacherAttendence,
  type TuitionPackage,
  type Tutor,
  DEFAULT_ORG_SETTINGS,
  generateDocId,
  sanitizeCode,
  todayIso,
} from '../types/paymentAdmin';

function requireActor() {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Verified administrator sign-in is required.');
  }
  return { uid: user.uid, email: user.email };
}

function clampStr(value: unknown, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

function clampNum(value: unknown, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function clampStringList(value: unknown, maxItems: number): string[] {
  const rawList = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  return rawList
    .map((x) => String(x).trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

function ensureValidEmail(email: string, fallback = 'contact@studiescorner.in'): string {
  const clean = clampStr(email, 160);
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean) ? clean : fallback;
}

function requireValidEmail(email: string, label: string): string {
  const clean = clampStr(email, 160);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
    throw new Error(`Please enter a valid ${label}.`);
  }
  return clean;
}

function requireValidPhone(phone: string, label: string): string {
  const clean = clampStr(phone, 24);
  if (clean.length < 6) {
    throw new Error(`Please enter a valid ${label} (at least 6 characters).`);
  }
  return clean;
}

export async function logAuditEvent(params: {
  actionFlag: AuditActionFlag;
  modelName: string;
  objectId: string;
  objectRepr: string;
  changeMessage: string;
}): Promise<void> {
  const actor = requireActor();
  const id = generateDocId('log');
  const payload: Omit<AuditLog, 'id'> = {
    actionFlag: params.actionFlag,
    modelName: clampStr(params.modelName, 60) || 'Record',
    objectId: clampStr(params.objectId, 128) || id,
    objectRepr: clampStr(params.objectRepr, 180) || params.objectId,
    changeMessage: clampStr(params.changeMessage, 600) || params.actionFlag,
    actorEmail: ensureValidEmail(actor.email),
    actorUid: actor.uid,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'auditLogs', id), payload);
  } catch (err) {
    console.warn('Audit log write skipped:', err);
  }
}

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][],
): void {
  const escape = (val: string | number | boolean | null | undefined) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ------------------------------------------------------------------
// Generic CRUD helpers for collections matching strict schema rules
// ------------------------------------------------------------------
async function createEntity<T extends Record<string, unknown>>(
  collectionName: string,
  idPrefix: string,
  modelLabel: string,
  repr: string,
  data: T,
): Promise<string> {
  const actor = requireActor();
  const id = generateDocId(idPrefix);
  const path = `${collectionName}/${id}`;
  try {
    await setDoc(doc(db, collectionName, id), {
      ...data,
      ownerId: actor.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent({
      actionFlag: 'ADD',
      modelName: modelLabel,
      objectId: id,
      objectRepr: repr,
      changeMessage: `Added ${modelLabel} "${repr}"`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

async function updateEntity<T extends Record<string, unknown>>(
  collectionName: string,
  id: string,
  modelLabel: string,
  repr: string,
  data: T,
  actionFlag: AuditActionFlag = 'CHANGE',
  message?: string,
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await updateDoc(doc(db, collectionName, id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent({
      actionFlag,
      modelName: modelLabel,
      objectId: id,
      objectRepr: repr,
      changeMessage: message || `Updated ${modelLabel} "${repr}"`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteEntity(
  collectionName: string,
  id: string,
  modelLabel: string,
  repr: string,
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
    void logAuditEvent({
      actionFlag: 'DELETE',
      modelName: modelLabel,
      objectId: id,
      objectRepr: repr,
      changeMessage: `Deleted ${modelLabel} "${repr}"`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Packages
// ------------------------------------------------------------------
export type PackageInput = Omit<TuitionPackage, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
function normalizePackage(input: PackageInput) {
  return {
    code: sanitizeCode(input.code, 'PKG'),
    name: clampStr(input.name, 120) || 'Package',
    durationMonths: clampNum(input.durationMonths, 0, 36),
    classesPerWeek: clampNum(input.classesPerWeek, 1, 14),
    totalClasses: clampNum(input.totalClasses, 1, 1000),
    ratePerClassInr: clampNum(input.ratePerClassInr, 0, 50000),
    baseAmountInr: clampNum(input.baseAmountInr, 0, 5000000),
    gstPercent: clampNum(input.gstPercent, 0, 28),
    subjectsSummary: clampStr(input.subjectsSummary, 200) || 'All Subjects',
    isActive: Boolean(input.isActive),
    description: clampStr(input.description, 600),
  };
}
export async function savePackage(input: PackageInput, existingId?: string): Promise<string> {
  const payload = normalizePackage(input);
  if (existingId) {
    await updateEntity('packages', existingId, 'TuitionPackage', payload.name, payload);
    return existingId;
  }
  return createEntity('packages', 'pkg', 'TuitionPackage', payload.name, payload);
}

// ------------------------------------------------------------------
// Tutors
// ------------------------------------------------------------------
export type TutorInput = Omit<Tutor, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
function normalizeTutor(input: TutorInput) {
  return {
    tutorCode: sanitizeCode(input.tutorCode, 'TUT'),
    fullName: clampStr(input.fullName, 120) || 'Tutor',
    email: requireValidEmail(input.email, 'tutor email address'),
    phone: requireValidPhone(input.phone, 'tutor phone number'),
    subjects: clampStringList(input.subjects, 10),
    boards: clampStringList(input.boards, 6),
    payoutPerClassInr: clampNum(input.payoutPerClassInr, 0, 20000),
    city: clampStr(input.city, 80),
    isActive: Boolean(input.isActive),
    isVerified: Boolean(input.isVerified),
  };
}
export async function saveTutor(input: TutorInput, existingId?: string): Promise<string> {
  const payload = normalizeTutor(input);
  if (existingId) {
    await updateEntity('tutors', existingId, 'Tutor', payload.fullName, payload);
    return existingId;
  }
  return createEntity('tutors', 'tut', 'Tutor', payload.fullName, payload);
}

// ------------------------------------------------------------------
// Students
// ------------------------------------------------------------------
export type StudentInput = Omit<Student, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
function normalizeStudent(input: StudentInput) {
  return {
    studentCode: sanitizeCode(input.studentCode, 'STU'),
    fullName: clampStr(input.fullName, 120) || 'Student',
    parentName: clampStr(input.parentName, 120) || 'Parent',
    parentEmail: requireValidEmail(input.parentEmail, 'parent email address'),
    parentPhone: requireValidPhone(input.parentPhone, 'parent phone number'),
    gradeClass: input.gradeClass,
    board: input.board,
    schoolName: clampStr(input.schoolName, 160),
    subjects: clampStringList(input.subjects, 10),
    city: clampStr(input.city, 80),
    country: clampStr(input.country, 80) || 'India',
    tutorId: clampStr(input.tutorId, 128),
    tutorName: clampStr(input.tutorName, 120),
    activePackageId: clampStr(input.activePackageId, 128),
    activePackageName: clampStr(input.activePackageName, 120),
    status: input.status,
    notes: clampStr(input.notes, 1000),
  };
}
export async function saveStudent(input: StudentInput, existingId?: string): Promise<string> {
  const payload = normalizeStudent(input);
  if (existingId) {
    await updateEntity('students', existingId, 'Student', payload.fullName, payload);
    return existingId;
  }
  return createEntity('students', 'stu', 'Student', payload.fullName, payload);
}

// ------------------------------------------------------------------
// Payments
// ------------------------------------------------------------------
export type PaymentInput = Omit<Payment, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
function normalizePayment(input: PaymentInput) {
  const invRaw = clampStr(input.invoiceNumber, 48).toUpperCase().replace(/[^A-Z0-9_\-/]/g, '-');
  return {
    paymentCode: sanitizeCode(input.paymentCode, 'PAY'),
    invoiceNumber: invRaw.length >= 3 ? invRaw : `SC-INV-${Date.now().toString().slice(-5)}`,
    studentId: clampStr(input.studentId, 128),
    studentName: clampStr(input.studentName, 120) || 'Student',
    parentName: clampStr(input.parentName, 120) || 'Parent',
    parentEmail: requireValidEmail(input.parentEmail, 'parent email address'),
    parentPhone: requireValidPhone(input.parentPhone, 'parent phone number'),
    gradeClass: clampStr(input.gradeClass, 20),
    board: input.board,
    tutorName: clampStr(input.tutorName, 120),
    packageId: clampStr(input.packageId, 128),
    packageName: clampStr(input.packageName, 120) || 'Custom Plan',
    totalClasses: clampNum(input.totalClasses, 0, 1000),
    ratePerClassInr: clampNum(input.ratePerClassInr, 0, 50000),
    currency: input.currency,
    exchangeRateToInr: clampNum(input.exchangeRateToInr, 0.01, 500),
    subtotalAmount: clampNum(input.subtotalAmount, 0, 10000000),
    discountAmount: clampNum(input.discountAmount, 0, 10000000),
    gstEnabled: Boolean(input.gstEnabled),
    gstPercent: clampNum(input.gstPercent, 0, 28),
    gstAmount: clampNum(input.gstAmount, 0, 10000000),
    totalAmount: clampNum(input.totalAmount, 0, 10000000),
    amountPaid: clampNum(input.amountPaid, 0, 10000000),
    refundedAmount: clampNum(input.refundedAmount, 0, 10000000),
    balanceDue: clampNum(input.balanceDue, 0, 10000000),
    amountInr: clampNum(input.amountInr, 0, 50000000),
    status: input.status,
    paymentMethod: input.paymentMethod,
    gatewayPaymentId: clampStr(input.gatewayPaymentId, 120),
    gatewayOrderId: clampStr(input.gatewayOrderId, 120),
    utrReference: clampStr(input.utrReference, 120),
    paymentDate: clampStr(input.paymentDate, 20) || todayIso(),
    dueDate: clampStr(input.dueDate, 20) || todayIso(),
    billingStart: clampStr(input.billingStart, 20),
    billingEnd: clampStr(input.billingEnd, 20),
    isVerified: Boolean(input.isVerified),
    verifiedBy: clampStr(input.verifiedBy, 160),
    notes: clampStr(input.notes, 1000),
  };
}
export async function savePayment(input: PaymentInput, existingId?: string): Promise<string> {
  const payload = normalizePayment(input);
  if (!payload.studentId) {
    throw new Error('Please select an existing Student before saving a payment.');
  }
  if (existingId) {
    await updateEntity(
      'payments',
      existingId,
      'Payment',
      payload.paymentCode,
      payload,
      'CHANGE',
      `Updated payment ${payload.paymentCode} (${payload.status})`,
    );
    return existingId;
  }
  return createEntity('payments', 'pay', 'Payment', payload.paymentCode, payload);
}

export async function verifyPaymentToggle(payment: Payment, nextVerified: boolean): Promise<void> {
  const actor = requireActor();
  const path = `payments/${payment.id}`;
  try {
    await updateDoc(doc(db, 'payments', payment.id), {
      isVerified: nextVerified,
      verifiedBy: nextVerified ? actor.email : '',
      updatedAt: serverTimestamp(),
    });
    void logAuditEvent({
      actionFlag: 'VERIFY',
      modelName: 'Payment',
      objectId: payment.id,
      objectRepr: payment.paymentCode,
      changeMessage: nextVerified
        ? `Verified payment ${payment.paymentCode}`
        : `Cleared verification on ${payment.paymentCode}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function markPaymentStatus(
  payment: Payment,
  status: Payment['status'],
): Promise<void> {
  const path = `payments/${payment.id}`;
  try {
    const patch: Record<string, unknown> = { status, updatedAt: serverTimestamp() };
    if (status === 'paid') {
      patch.amountPaid = payment.totalAmount;
      patch.balanceDue = 0;
    }
    await updateDoc(doc(db, 'payments', payment.id), patch);
    void logAuditEvent({
      actionFlag: 'BULK',
      modelName: 'Payment',
      objectId: payment.id,
      objectRepr: payment.paymentCode,
      changeMessage: `Changed status of ${payment.paymentCode} to ${status}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ------------------------------------------------------------------
// Refund Requests
// ------------------------------------------------------------------
export type RefundInput = Omit<RefundRequest, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
function normalizeRefund(input: RefundInput, isCreate: boolean) {
  const reqDate = clampStr(input.requestedDate, 20) || todayIso();
  const slaDue = clampStr(input.slaDueDate, 20) || addDaysIso(reqDate, 45);
  const desc = clampStr(input.description, 1000);
  const base = {
    refundCode: sanitizeCode(input.refundCode, 'REF'),
    studentName: clampStr(input.studentName, 120) || 'Student',
    parentEmail: requireValidEmail(input.parentEmail, 'parent email address'),
    requestedAmount: clampNum(input.requestedAmount, 0, 10000000),
    currency: input.currency,
    reasonCategory: input.reasonCategory,
    description: desc.length >= 5 ? desc : `${desc} refund request`.trim(),
    status: input.status,
    requestedDate: reqDate,
    slaDueDate: slaDue,
    resolutionNote: clampStr(input.resolutionNote, 600),
  };
  if (isCreate) {
    return {
      ...base,
      paymentId: clampStr(input.paymentId, 128),
      paymentCode: clampStr(input.paymentCode, 48) || 'PAY',
    };
  }
  return base;
}

export async function saveRefund(input: RefundInput, existingId?: string): Promise<string> {
  if (existingId) {
    const payload = normalizeRefund(input, false);
    await updateEntity(
      'refunds',
      existingId,
      'RefundRequest',
      payload.refundCode,
      payload,
      'REFUND',
      `Updated refund ${payload.refundCode} (${payload.status})`,
    );
    return existingId;
  }
  const payload = normalizeRefund(input, true) as RefundInput;
  if (!payload.paymentId) {
    throw new Error('Please select an existing Payment before creating a refund request.');
  }
  return createEntity('refunds', 'ref', 'RefundRequest', payload.refundCode, payload);
}

// ------------------------------------------------------------------
// Landingpage Collections
// ------------------------------------------------------------------
export type AppUserInput = Omit<AppUser, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
export async function saveAppUser(input: AppUserInput, existingId?: string): Promise<string> {
  const payload = {
    displayName: clampStr(input.displayName, 160) || 'User',
    userRole: input.userRole,
    phone: clampStr(input.phone, 24),
    email: clampStr(input.email, 160),
    gradeClass: clampStr(input.gradeClass, 30),
    board: clampStr(input.board, 30),
    subjects: clampStr(input.subjects, 200),
    city: clampStr(input.city, 80),
    isActive: Boolean(input.isActive),
    notes: clampStr(input.notes, 600),
  };
  if (existingId) {
    await updateEntity('appUsers', existingId, 'AppUser', payload.displayName, payload);
    return existingId;
  }
  return createEntity('appUsers', 'au', 'AppUser', payload.displayName, payload);
}

export type OnlineClassInput = Omit<OnlineClassV2, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
export async function saveOnlineClass(
  input: OnlineClassInput,
  existingId?: string,
): Promise<string> {
  const payload = {
    classCode: sanitizeCode(input.classCode, 'CLS'),
    studentName: clampStr(input.studentName, 160) || 'Student',
    teacherName: clampStr(input.teacherName, 160) || 'Teacher',
    subject: clampStr(input.subject, 80) || 'Maths',
    gradeClass: clampStr(input.gradeClass, 30),
    board: clampStr(input.board, 30),
    scheduledDate: clampStr(input.scheduledDate, 20) || todayIso(),
    scheduledTime: clampStr(input.scheduledTime, 20),
    durationMinutes: clampNum(input.durationMinutes, 0, 600),
    status: input.status,
    meetingUrl: clampStr(input.meetingUrl, 300),
    notes: clampStr(input.notes, 600),
  };
  if (existingId) {
    await updateEntity('onlineClasses', existingId, 'OnlineClassV2', payload.classCode, payload);
    return existingId;
  }
  return createEntity('onlineClasses', 'cls', 'OnlineClassV2', payload.classCode, payload);
}

export type QueryInput = Omit<QueryRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
export async function saveQueryRecord(input: QueryInput, existingId?: string): Promise<string> {
  const payload = {
    queryNumber: sanitizeCode(input.queryNumber, 'QRY'),
    leadName: clampStr(input.leadName, 160) || 'Lead',
    parentName: clampStr(input.parentName, 160),
    phone: clampStr(input.phone, 24),
    email: clampStr(input.email, 160),
    gradeClass: clampStr(input.gradeClass, 30),
    board: clampStr(input.board, 30),
    subjects: clampStr(input.subjects, 200),
    city: clampStr(input.city, 80),
    source: input.source,
    status: input.status,
    assignedTo: clampStr(input.assignedTo, 120),
    followUpDate: clampStr(input.followUpDate, 20),
    notes: clampStr(input.notes, 1000),
  };
  if (existingId) {
    await updateEntity('queries', existingId, 'QueryRecord', payload.queryNumber, payload);
    return existingId;
  }
  return createEntity('queries', 'qry', 'QueryRecord', payload.queryNumber, payload);
}

export type AttendanceInput = Omit<TeacherAttendence, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
export async function saveTeacherAttendence(
  input: AttendanceInput,
  existingId?: string,
): Promise<string> {
  const payload = {
    teacherName: clampStr(input.teacherName, 160) || 'Teacher',
    studentName: clampStr(input.studentName, 160),
    subject: clampStr(input.subject, 80),
    attendanceDate: clampStr(input.attendanceDate, 20) || todayIso(),
    checkInTime: clampStr(input.checkInTime, 20),
    checkOutTime: clampStr(input.checkOutTime, 20),
    durationMinutes: clampNum(input.durationMinutes, 0, 1440),
    status: input.status,
    remarks: clampStr(input.remarks, 600),
  };
  if (existingId) {
    await updateEntity(
      'teacherAttendences',
      existingId,
      'TeacherAttendence',
      `${payload.teacherName} (${payload.attendanceDate})`,
      payload,
    );
    return existingId;
  }
  return createEntity(
    'teacherAttendences',
    'att',
    'TeacherAttendence',
    `${payload.teacherName} (${payload.attendanceDate})`,
    payload,
  );
}

// ------------------------------------------------------------------
// StudiesCorner Agreements & Screenshots
// ------------------------------------------------------------------
export type AgreementInput = Omit<PaymentAgreement, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
export async function savePaymentAgreement(
  input: AgreementInput,
  existingId?: string,
): Promise<string> {
  const payload = {
    agreementCode: sanitizeCode(input.agreementCode, 'AGR'),
    studentName: clampStr(input.studentName, 160) || 'Student',
    parentName: clampStr(input.parentName, 160) || 'Parent',
    parentEmail: requireValidEmail(input.parentEmail, 'parent email address'),
    packageName: clampStr(input.packageName, 120) || 'Package',
    ratePerClass: clampNum(input.ratePerClass, 0, 50000),
    totalClasses: clampNum(input.totalClasses, 0, 1000),
    totalAmount: clampNum(input.totalAmount, 0, 10000000),
    currency: input.currency,
    installmentPlan: clampStr(input.installmentPlan, 200),
    status: input.status,
    signedDate: clampStr(input.signedDate, 20) || todayIso(),
    validUntil: clampStr(input.validUntil, 20) || addDaysIso(todayIso(), 180),
    termsSummary: clampStr(input.termsSummary, 1000),
  };
  if (existingId) {
    await updateEntity(
      'paymentAgreements',
      existingId,
      'PaymentAgreement',
      payload.agreementCode,
      payload,
    );
    return existingId;
  }
  return createEntity(
    'paymentAgreements',
    'agr',
    'PaymentAgreement',
    payload.agreementCode,
    payload,
  );
}

export type ScreenshotInput = Omit<PaymentScreenshot, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;
export async function savePaymentScreenshot(
  input: ScreenshotInput,
  existingId?: string,
): Promise<string> {
  const payload = {
    screenshotCode: sanitizeCode(input.screenshotCode, 'SCR'),
    paymentCode: clampStr(input.paymentCode, 48) || 'PAY',
    studentName: clampStr(input.studentName, 160) || 'Student',
    amount: clampNum(input.amount, 0, 10000000),
    currency: input.currency,
    paymentMethod: input.paymentMethod,
    utrReference: clampStr(input.utrReference, 120),
    uploadedDate: clampStr(input.uploadedDate, 20) || todayIso(),
    verificationStatus: input.verificationStatus,
    verifiedBy: clampStr(input.verifiedBy, 160),
    imageUrl: clampStr(input.imageUrl, 500),
    notes: clampStr(input.notes, 600),
  };
  if (existingId) {
    await updateEntity(
      'paymentScreenshots',
      existingId,
      'PaymentScreenshot',
      payload.screenshotCode,
      payload,
    );
    return existingId;
  }
  return createEntity(
    'paymentScreenshots',
    'scr',
    'PaymentScreenshot',
    payload.screenshotCode,
    payload,
  );
}

// ------------------------------------------------------------------
// Org Settings (/settings/org_config)
// ------------------------------------------------------------------
export async function fetchOrgSettings(): Promise<OrgSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'org_config'));
    if (!snap.exists()) return null;
    return snap.data() as OrgSettings;
  } catch (err) {
    console.warn('OrgSettings read failed:', err);
    return null;
  }
}

export async function saveOrgSettings(
  input: Omit<OrgSettings, 'ownerId' | 'updatedAt'>,
): Promise<void> {
  const actor = requireActor();
  const ref = doc(db, 'settings', 'org_config');
  const existingSnap = await getDoc(ref);
  const payload = {
    companyName: clampStr(input.companyName, 160) || DEFAULT_ORG_SETTINGS.companyName,
    gstin: clampStr(input.gstin, 32),
    sacCode: clampStr(input.sacCode, 20),
    defaultGstPercent: clampNum(input.defaultGstPercent, 0, 28),
    supportEmail: ensureValidEmail(input.supportEmail, DEFAULT_ORG_SETTINGS.supportEmail),
    supportPhone: clampStr(input.supportPhone, 32),
    enquiryPhone: clampStr(input.enquiryPhone, 32),
    address: clampStr(input.address, 300),
    jurisdiction: clampStr(input.jurisdiction, 160),
    refundSlaDays: clampNum(input.refundSlaDays, 1, 180),
    invoicePrefix: clampStr(input.invoicePrefix, 20),
    usdToInr: clampNum(input.usdToInr, 1, 500),
    aedToInr: clampNum(input.aedToInr, 1, 500),
    gbpToInr: clampNum(input.gbpToInr, 1, 500),
  };
  try {
    if (existingSnap.exists()) {
      await updateDoc(ref, { ...payload, updatedAt: serverTimestamp() });
    } else {
      await setDoc(ref, { ...payload, ownerId: actor.uid, updatedAt: serverTimestamp() });
    }
    void logAuditEvent({
      actionFlag: 'CHANGE',
      modelName: 'OrgSettings',
      objectId: 'org_config',
      objectRepr: payload.companyName,
      changeMessage: 'Updated organization billing, GST & FX settings',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/org_config');
  }
}

// ------------------------------------------------------------------
// Portal Admin Users (/admins/{uid})
// ------------------------------------------------------------------
export async function savePortalAdmin(input: {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  isActive: boolean;
  isEdit?: boolean;
}): Promise<void> {
  const actor = requireActor();
  const uid = clampStr(input.uid, 128).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!uid) throw new Error('A valid Firebase UID (letters, numbers, _, -) is required.');
  const path = `admins/${uid}`;
  try {
    if (input.isEdit) {
      await updateDoc(doc(db, 'admins', uid), {
        displayName: clampStr(input.displayName, 120) || 'Admin',
        email: requireValidEmail(input.email, 'admin email address'),
        role: input.role,
        isActive: Boolean(input.isActive),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email: requireValidEmail(input.email, 'admin email address'),
        displayName: clampStr(input.displayName, 120) || 'Admin',
        role: input.role,
        isActive: Boolean(input.isActive),
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    void logAuditEvent({
      actionFlag: input.isEdit ? 'CHANGE' : 'ADD',
      modelName: 'AdminUser',
      objectId: uid,
      objectRepr: input.email,
      changeMessage: `${input.isEdit ? 'Updated' : 'Added'} admin ${input.email} (${input.role})`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ------------------------------------------------------------------
// One-time Guarded Seed Action (explicit user click, <= 10 docs total)
// ------------------------------------------------------------------
export async function checkSeedState(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'meta', 'seedState'));
    return snap.exists() && Boolean(snap.data()?.seeded);
  } catch {
    return false;
  }
}

export async function seedInitialSampleData(): Promise<{ created: number }> {
  const actor = requireActor();
  const seedRef = doc(db, 'meta', 'seedState');
  const existing = await getDoc(seedRef);
  if (existing.exists() && existing.data()?.seeded) {
    return { created: 0 };
  }
  const today = todayIso();
  const ts = serverTimestamp();

  // Keep seed small (9 docs total) and schema-compliant
  await setDoc(doc(db, 'packages', 'pkg_seed_term1'), {
    code: 'TERM-CBSE-3M',
    name: 'CBSE 3-Month Core',
    durationMonths: 3,
    classesPerWeek: 3,
    totalClasses: 36,
    ratePerClassInr: 650,
    baseAmountInr: 23400,
    gstPercent: 18,
    subjectsSummary: 'Maths, Science',
    isActive: true,
    description: '1-to-1 live classes for Classes 6–10 with weekly assessments.',
    ownerId: actor.uid,
    createdAt: ts,
    updatedAt: ts,
  });

  await setDoc(doc(db, 'tutors', 'tut_seed_ananya'), {
    tutorCode: 'TUT-101',
    fullName: 'Ananya Sharma',
    email: 'ananya.tutor@studiescorner.in',
    phone: '+91 98200 11223',
    subjects: ['Maths', 'Science'],
    boards: ['CBSE', 'ICSE'],
    payoutPerClassInr: 400,
    city: 'Pune',
    isActive: true,
    isVerified: true,
    ownerId: actor.uid,
    createdAt: ts,
    updatedAt: ts,
  });

  await setDoc(doc(db, 'students', 'stu_seed_aarav'), {
    studentCode: 'STU-201',
    fullName: 'Aarav Patel',
    parentName: 'Rohan Patel',
    parentEmail: 'rohan.patel@example.com',
    parentPhone: '+91 98765 11223',
    gradeClass: 'Class 8',
    board: 'CBSE',
    schoolName: 'Delhi Public School',
    subjects: ['Maths', 'Science'],
    city: 'Bengaluru',
    country: 'India',
    tutorId: 'tut_seed_ananya',
    tutorName: 'Ananya Sharma',
    activePackageId: 'pkg_seed_term1',
    activePackageName: 'CBSE 3-Month Core',
    status: 'active',
    notes: 'Prefers evening 6 PM IST sessions.',
    ownerId: actor.uid,
    createdAt: ts,
    updatedAt: ts,
  });

  await setDoc(doc(db, 'payments', 'pay_seed_101'), {
    paymentCode: 'PAY-2026-101',
    invoiceNumber: 'SC-INV/2026/101',
    studentId: 'stu_seed_aarav',
    studentName: 'Aarav Patel',
    parentName: 'Rohan Patel',
    parentEmail: 'rohan.patel@example.com',
    parentPhone: '+91 98765 11223',
    gradeClass: 'Class 8',
    board: 'CBSE',
    tutorName: 'Ananya Sharma',
    packageId: 'pkg_seed_term1',
    packageName: 'CBSE 3-Month Core',
    totalClasses: 36,
    ratePerClassInr: 650,
    currency: 'INR',
    exchangeRateToInr: 1,
    subtotalAmount: 23400,
    discountAmount: 0,
    gstEnabled: true,
    gstPercent: 18,
    gstAmount: 4212,
    totalAmount: 27612,
    amountPaid: 27612,
    refundedAmount: 0,
    balanceDue: 0,
    amountInr: 27612,
    status: 'paid',
    paymentMethod: 'upi',
    gatewayPaymentId: 'pay_sample_101',
    gatewayOrderId: 'order_sample_101',
    utrReference: 'UTR2026000101',
    paymentDate: today,
    dueDate: today,
    billingStart: today,
    billingEnd: addDaysIso(today, 90),
    isVerified: true,
    verifiedBy: actor.email,
    notes: 'Initial sample term fee payment.',
    ownerId: actor.uid,
    createdAt: ts,
    updatedAt: ts,
  });

  await setDoc(doc(db, 'paymentAgreements', 'agr_seed_101'), {
    agreementCode: 'AGR-2026-101',
    studentName: 'Aarav Patel',
    parentName: 'Rohan Patel',
    parentEmail: 'rohan.patel@example.com',
    packageName: 'CBSE 3-Month Core',
    ratePerClass: 650,
    totalClasses: 36,
    totalAmount: 27612,
    currency: 'INR',
    installmentPlan: 'Full upfront payment',
    status: 'active',
    signedDate: today,
    validUntil: addDaysIso(today, 90),
    termsSummary: 'Standard 1-to-1 live class agreement with 45-day exception refund review.',
    ownerId: actor.uid,
    createdAt: ts,
    updatedAt: ts,
  });

  await setDoc(doc(db, 'onlineClasses', 'cls_seed_101'), {
    classCode: 'CLS-2026-101',
    studentName: 'Aarav Patel',
    teacherName: 'Ananya Sharma',
    subject: 'Maths',
    gradeClass: 'Class 8',
    board: 'CBSE',
    scheduledDate: today,
    scheduledTime: '18:00',
    durationMinutes: 60,
    status: 'scheduled',
    meetingUrl: 'https://meet.google.com',
    notes: 'Linear equations introduction.',
    ownerId: actor.uid,
    createdAt: ts,
    updatedAt: ts,
  });

  await setDoc(seedRef, {
    seeded: true,
    seededBy: actor.uid,
    seededAt: ts,
  });

  void logAuditEvent({
    actionFlag: 'SEED',
    modelName: 'System',
    objectId: 'seedState',
    objectRepr: 'Initial sample records',
    changeMessage: 'Populated starter package, tutor, student, payment, agreement, and class records.',
  });

  // Ensure collection reference is used cleanly
  void collection;

  return { created: 6 };
}
