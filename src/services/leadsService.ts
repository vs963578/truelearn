import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BLUEPRINT_CONSTRAINTS,
  CrmLeadCreateInput,
  CrmSettingsRecord,
  LeadActivityRecord,
  LeadRecord,
  LeadSource,
  LeadStatus,
  PublicDemoFormInput,
  validatePublicDemoInput,
} from '../types/crm';

function toDateSafe(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export async function submitTrueLearnLead(
  rawInput: PublicDemoFormInput,
): Promise<{ leadId: string }> {
  const { valid, error, sanitized } = validatePublicDemoInput(rawInput);
  if (!valid) {
    throw new Error(error || 'Please check the form fields.');
  }

  const descriptionParts = [
    sanitized.description,
    sanitized.board ? `Board: ${sanitized.board}` : '',
    'Source: StudiesCorner Public Website',
  ].filter(Boolean);

  const payload = {
    name: sanitized.name,
    contact: sanitized.contact,
    source: 'online' as LeadSource,
    city: sanitized.city,
    std: sanitized.std,
    board: sanitized.board,
    location: sanitized.location,
    school: sanitized.school,
    description: descriptionParts.join(' · ').slice(0, BLUEPRINT_CONSTRAINTS.description.max),
    specialRequirement: '',
    latestNote: '',
    leadStatus: 'New Lead' as LeadStatus,
    counselor: 'Unassigned',
    followUpDate: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'leads'), payload);
    return { leadId: docRef.id };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'leads');
  }
}

export async function createCrmLead(input: CrmLeadCreateInput): Promise<{ leadId: string }> {
  const payload = {
    name: input.name.trim().slice(0, BLUEPRINT_CONSTRAINTS.name.max),
    contact: input.contact.trim().slice(0, 32),
    source: (input.source || 'online').trim().slice(0, BLUEPRINT_CONSTRAINTS.source.max),
    city: (input.city.trim() || 'Other').slice(0, BLUEPRINT_CONSTRAINTS.city.max),
    std: input.std.trim().slice(0, BLUEPRINT_CONSTRAINTS.std.max),
    board: input.board.trim().slice(0, BLUEPRINT_CONSTRAINTS.board.max),
    location: input.location.trim().slice(0, BLUEPRINT_CONSTRAINTS.location.max),
    school: input.school.trim().slice(0, BLUEPRINT_CONSTRAINTS.school.max),
    description: input.description.trim().slice(0, BLUEPRINT_CONSTRAINTS.description.max),
    specialRequirement: (input.specialRequirement || '')
      .trim()
      .slice(0, BLUEPRINT_CONSTRAINTS.specialRequirement.max),
    latestNote: (input.latestNote || '').trim().slice(0, BLUEPRINT_CONSTRAINTS.latestNote.max),
    leadStatus: input.leadStatus,
    counselor: (input.counselor.trim() || 'Unassigned').slice(0, BLUEPRINT_CONSTRAINTS.counselor.max),
    followUpDate: input.followUpDate.trim().slice(0, BLUEPRINT_CONSTRAINTS.followUpDate.max),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'leads'), payload);
    return { leadId: docRef.id };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'leads');
  }
}

export async function bulkImportCrmLeads(items: CrmLeadCreateInput[]): Promise<number> {
  let count = 0;
  for (const item of items) {
    await createCrmLead(item);
    count += 1;
  }
  return count;
}

export function subscribeToLeads(
  onData: (leads: LeadRecord[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const leadsQuery = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(500));
  return onSnapshot(
    leadsQuery,
    (snapshot) => {
      const items: LeadRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name ?? ''),
          contact: String(data.contact ?? ''),
          source: String(data.source ?? 'online'),
          city: String(data.city ?? 'Other'),
          std: String(data.std ?? ''),
          board: String(data.board ?? ''),
          location: String(data.location ?? ''),
          school: String(data.school ?? ''),
          description: String(data.description ?? ''),
          specialRequirement: String(data.specialRequirement ?? ''),
          latestNote: String(data.latestNote ?? ''),
          leadStatus: (data.leadStatus as LeadStatus) || 'New Lead',
          counselor: String(data.counselor ?? 'Unassigned'),
          followUpDate: String(data.followUpDate ?? ''),
          createdAt: toDateSafe(data.createdAt),
          updatedAt: toDateSafe(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'leads');
      }
    },
  );
}

export async function updateLeadRecord(
  leadId: string,
  updates: Partial<CrmLeadCreateInput>,
  actorEmail?: string,
  activitySummary?: { action: string; remark: string; statusAfter: LeadStatus; counselor: string },
): Promise<void> {
  const leadRef = doc(db, 'leads', leadId);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.name !== undefined) payload.name = updates.name.trim().slice(0, BLUEPRINT_CONSTRAINTS.name.max);
  if (updates.contact !== undefined) payload.contact = updates.contact.trim().slice(0, 32);
  if (updates.source !== undefined) payload.source = updates.source.trim().slice(0, BLUEPRINT_CONSTRAINTS.source.max);
  if (updates.city !== undefined) payload.city = (updates.city.trim() || 'Other').slice(0, BLUEPRINT_CONSTRAINTS.city.max);
  if (updates.std !== undefined) payload.std = updates.std.trim().slice(0, BLUEPRINT_CONSTRAINTS.std.max);
  if (updates.board !== undefined) payload.board = updates.board.trim().slice(0, BLUEPRINT_CONSTRAINTS.board.max);
  if (updates.location !== undefined) payload.location = updates.location.trim().slice(0, BLUEPRINT_CONSTRAINTS.location.max);
  if (updates.school !== undefined) payload.school = updates.school.trim().slice(0, BLUEPRINT_CONSTRAINTS.school.max);
  if (updates.description !== undefined) payload.description = updates.description.trim().slice(0, BLUEPRINT_CONSTRAINTS.description.max);
  if (updates.specialRequirement !== undefined) {
    payload.specialRequirement = updates.specialRequirement
      .trim()
      .slice(0, BLUEPRINT_CONSTRAINTS.specialRequirement.max);
  }
  if (updates.latestNote !== undefined) {
    payload.latestNote = updates.latestNote.trim().slice(0, BLUEPRINT_CONSTRAINTS.latestNote.max);
  }
  if (updates.leadStatus !== undefined) payload.leadStatus = updates.leadStatus;
  if (updates.counselor !== undefined) payload.counselor = (updates.counselor.trim() || 'Unassigned').slice(0, BLUEPRINT_CONSTRAINTS.counselor.max);
  if (updates.followUpDate !== undefined) payload.followUpDate = updates.followUpDate.trim().slice(0, BLUEPRINT_CONSTRAINTS.followUpDate.max);

  try {
    await updateDoc(leadRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `leads/${leadId}`);
  }

  if (activitySummary && actorEmail) {
    try {
      await addDoc(collection(db, 'leads', leadId, 'activities'), {
        leadId,
        action: activitySummary.action.slice(0, 120),
        remark: activitySummary.remark.slice(0, BLUEPRINT_CONSTRAINTS.remark.max),
        statusAfter: activitySummary.statusAfter,
        counselor: activitySummary.counselor.slice(0, BLUEPRINT_CONSTRAINTS.counselor.max),
        actorEmail: actorEmail.slice(0, 160),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `leads/${leadId}/activities`);
    }
  }
}

export async function logLeadCallDisposition(
  leadId: string,
  params: {
    remark: string;
    statusAfter: LeadStatus;
    counselor: string;
    followUpDate: string;
    actorEmail: string;
  },
): Promise<void> {
  await updateLeadRecord(
    leadId,
    {
      leadStatus: params.statusAfter,
      counselor: params.counselor,
      followUpDate: params.followUpDate,
      description: params.remark,
      latestNote: params.remark,
    },
    params.actorEmail,
    {
      action: 'Note Added',
      remark: params.remark,
      statusAfter: params.statusAfter,
      counselor: params.counselor,
    },
  );
}

export async function deleteLeadRecord(leadId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', leadId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `leads/${leadId}`);
  }
}

export function subscribeToLeadActivities(
  leadId: string,
  onData: (activities: LeadActivityRecord[]) => void,
): () => void {
  const actQuery = query(
    collection(db, 'leads', leadId, 'activities'),
    orderBy('createdAt', 'desc'),
    limit(100),
  );
  return onSnapshot(
    actQuery,
    (snapshot) => {
      const items: LeadActivityRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          leadId: String(data.leadId ?? leadId),
          action: String(data.action ?? ''),
          remark: String(data.remark ?? ''),
          statusAfter: (data.statusAfter as LeadStatus) || 'New Lead',
          counselor: String(data.counselor ?? ''),
          actorEmail: String(data.actorEmail ?? ''),
          createdAt: toDateSafe(data.createdAt),
        };
      });
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `leads/${leadId}/activities`);
    },
  );
}

export async function getCrmSettings(): Promise<CrmSettingsRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'crm_config'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      webhookEnabled: Boolean(data.webhookEnabled),
      webhookUrl: String(data.webhookUrl ?? ''),
      defaultCounselor: String(data.defaultCounselor ?? ''),
      updatedBy: String(data.updatedBy ?? ''),
      updatedAt: toDateSafe(data.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'settings/crm_config');
  }
}

export async function saveCrmSettings(
  settings: {
    webhookEnabled: boolean;
    webhookUrl: string;
    defaultCounselor: string;
  },
  uid: string,
): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'crm_config'), {
      webhookEnabled: Boolean(settings.webhookEnabled),
      webhookUrl: settings.webhookUrl.trim().slice(0, BLUEPRINT_CONSTRAINTS.webhookUrl.max),
      defaultCounselor: settings.defaultCounselor
        .trim()
        .slice(0, BLUEPRINT_CONSTRAINTS.counselor.max),
      updatedBy: uid.slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/crm_config');
  }
}
