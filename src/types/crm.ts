export const LEAD_SOURCES = [
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'ai_missed', label: 'AI Missed Call' },
] as const;

export type LeadSource = string;

export const CRM_LEAD_STAGES = [
  'New Lead',
  'Contacting',
  'Interested',
  'Not Interested',
  'Demo Conducted',
  'Failed',
  'Solved',
  'Invalid Lead/Location',
] as const;

export type CrmLeadStage = (typeof CRM_LEAD_STAGES)[number];

export const LEAD_STATUSES = [
  ...CRM_LEAD_STAGES,
  'New',
  'Callback',
  'Follow-up',
  'Demo Booked',
  'Enrolled',
  'Duplicate',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export function normalizeLeadStage(status: string | undefined): CrmLeadStage {
  switch ((status || '').trim()) {
    case 'New Lead':
    case 'New':
      return 'New Lead';
    case 'Contacting':
    case 'Callback':
    case 'Follow-up':
      return 'Contacting';
    case 'Interested':
      return 'Interested';
    case 'Not Interested':
      return 'Not Interested';
    case 'Demo Conducted':
    case 'Demo Booked':
      return 'Demo Conducted';
    case 'Failed':
      return 'Failed';
    case 'Solved':
    case 'Enrolled':
      return 'Solved';
    case 'Invalid Lead/Location':
    case 'Duplicate':
      return 'Invalid Lead/Location';
    default:
      return 'New Lead';
  }
}

export const CRM_CITIES = [
  'Patna',
  'Delhi',
  'Pune',
  'Ranchi',
  'Bhubaneswar',
  'Dehradun',
  'Guwahati',
  'Lucknow',
  'Noida',
  'Gurugram',
  'Jamshedpur',
  'Ghaziabad',
  'Dhanbad',
  'Cuttack',
  'Raipur',
  'Kolkata',
  'Other',
] as const;

export const COUNSELORS = [
  'Pintu Kumar Das',
  'Kundan Kumar',
  'Avinash Kumar',
  'Vickey Singh',
  'Unassigned',
] as const;

export const DEMO_CITIES = [
  'Patna',
  'Ranchi',
  'Bhubaneswar',
  'Guwahati',
  'Lucknow',
  'Noida',
  'Jamshedpur',
  'Dehradun',
  'Raipur',
  'Pune',
  'Bengaluru',
  'Delhi NCR',
  'Mumbai',
  'Kolkata',
  'Hyderabad',
  'Jaipur',
  'Other City',
] as const;

export const STANDARDS = [
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
] as const;

export const NATIONAL_BOARDS = [
  'CBSE (Central Board of Secondary Education)',
  'ICSE / CISCE (Indian Certificate of Secondary Education)',
  'NIOS (National Institute of Open Schooling)',
] as const;

export const INTERNATIONAL_BOARDS = [
  'Cambridge International (IGCSE / O-Level)',
  'IB (International Baccalaureate - PYP / MYP)',
] as const;

export const STATE_BOARDS = [
  'State Board - Bihar (BSEB)',
  'State Board - Uttar Pradesh (UPMSP)',
  'State Board - Maharashtra (MSBSHSE)',
  'State Board - Karnataka (KSEEB)',
  'State Board - Delhi (DBSE)',
  'State Board - West Bengal (WBBSE)',
  'State Board - Tamil Nadu (TNBSE)',
  'State Board - Rajasthan (RBSE)',
  'State Board - Madhya Pradesh (MPBSE)',
  'State Board - Gujarat (GSEB)',
  'State Board - Andhra Pradesh (BSEAP)',
  'State Board - Telangana (TSBIE)',
  'State Board - Odisha (BSEO)',
  'State Board - Jharkhand (JAC)',
  'State Board - Punjab (PSEB)',
  'State Board - Haryana (HBSE)',
  'State Board - Assam / North East (SEBA)',
  'State Board - Kerala (KBPE)',
  'State Board - Uttarakhand (UBSE)',
  'State Board - Chhattisgarh (CGBSE)',
  'State Board - Himachal Pradesh (HPBOSE)',
  'State Board - Jammu & Kashmir (JKBOSE)',
  'State Board - Goa (GBSHSE)',
  'Other State Board',
] as const;

export const BLUEPRINT_CONSTRAINTS = {
  name: { min: 2, max: 100 },
  contact: {
    min: 7,
    max: 24,
    pattern: /^[+0-9()\-\s]{7,24}$/,
  },
  source: { min: 0, max: 60 },
  city: { min: 1, max: 80 },
  std: { min: 0, max: 48 },
  board: { min: 0, max: 120 },
  location: { min: 0, max: 120 },
  school: { min: 0, max: 140 },
  description: { min: 0, max: 1000 },
  specialRequirement: { min: 0, max: 1000 },
  latestNote: { min: 0, max: 500 },
  counselor: { min: 0, max: 80 },
  followUpDate: { min: 0, max: 40 },
  remark: { min: 0, max: 500 },
  webhookUrl: { min: 0, max: 300 },
} as const;

export interface PublicDemoFormInput {
  name: string;
  city: string;
  std: string;
  board: string;
  contact: string;
  location: string;
  school: string;
  description?: string;
}

export interface CrmLeadCreateInput {
  name: string;
  contact: string;
  source: LeadSource;
  city: string;
  std: string;
  board: string;
  location: string;
  school: string;
  description: string;
  specialRequirement?: string;
  latestNote?: string;
  leadStatus: LeadStatus;
  counselor: string;
  followUpDate: string;
}

export interface LeadRecord extends CrmLeadCreateInput {
  id: string;
  specialRequirement: string;
  latestNote: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface LeadActivityRecord {
  id: string;
  leadId: string;
  action: string;
  remark: string;
  statusAfter: LeadStatus;
  counselor: string;
  actorEmail: string;
  createdAt: Date | null;
}

export interface CrmSettingsRecord {
  webhookEnabled: boolean;
  webhookUrl: string;
  defaultCounselor: string;
  updatedBy: string;
  updatedAt: Date | null;
}

export function validatePublicDemoInput(input: PublicDemoFormInput): {
  valid: boolean;
  error?: string;
  sanitized: PublicDemoFormInput;
} {
  const name = input.name.trim().slice(0, BLUEPRINT_CONSTRAINTS.name.max);
  const contact = input.contact.trim().slice(0, BLUEPRINT_CONSTRAINTS.contact.max);
  const city = (input.city.trim() || 'Other City').slice(0, BLUEPRINT_CONSTRAINTS.city.max);
  const std = input.std.trim().slice(0, BLUEPRINT_CONSTRAINTS.std.max);
  const board = input.board.trim().slice(0, BLUEPRINT_CONSTRAINTS.board.max);
  const location = input.location.trim().slice(0, BLUEPRINT_CONSTRAINTS.location.max);
  const school = input.school.trim().slice(0, BLUEPRINT_CONSTRAINTS.school.max);
  const description = (input.description || '').trim().slice(0, BLUEPRINT_CONSTRAINTS.description.max);

  if (name.length < BLUEPRINT_CONSTRAINTS.name.min) {
    return {
      valid: false,
      error: 'Please enter the student or parent name (at least 2 characters).',
      sanitized: { name, city, std, board, contact, location, school, description },
    };
  }

  if (
    contact.length < BLUEPRINT_CONSTRAINTS.contact.min ||
    !BLUEPRINT_CONSTRAINTS.contact.pattern.test(contact)
  ) {
    return {
      valid: false,
      error: 'Please enter a valid mobile or phone number (7–24 digits).',
      sanitized: { name, city, std, board, contact, location, school, description },
    };
  }

  return {
    valid: true,
    sanitized: { name, city, std, board, contact, location, school, description },
  };
}
