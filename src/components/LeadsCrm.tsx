import {
  ChangeEvent,
  FormEvent,
  MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Filter,
  LayoutGrid,
  Loader2,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  SkipForward,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import {
  bulkImportCrmLeads,
  createCrmLead,
  subscribeToLeadActivities,
  subscribeToLeads,
  updateLeadRecord,
} from '../services/leadsService';
import {
  CRM_CITIES,
  CRM_LEAD_STAGES,
  CrmLeadCreateInput,
  CrmLeadStage,
  LeadActivityRecord,
  LeadRecord,
  normalizeLeadStage,
} from '../types/crm';
import { SAMPLE_CSV_DATA } from '../data/truelearnData';
import { AdminSession, DjangoAdminLogin } from './DjangoAdminLogin';

interface LeadsCrmProps {
  user: User | null;
  authReady: boolean;
  adminSession: AdminSession | null;
  onAdminSessionChange: (session: AdminSession | null) => void;
  onNavigatePublic: () => void;
}

type ViewTab = 'all' | 'followup' | 'offline' | 'online' | 'auto_calling';

type FilterFieldKey =
  | ''
  | 'name'
  | 'city'
  | 'standard'
  | 'school'
  | 'description'
  | 'student_contact'
  | 'location'
  | 'source'
  | 'lead_stage';

type FilterConditionKey =
  | ''
  | 'contains'
  | 'exact'
  | 'not_contains'
  | 'starts_with'
  | 'lt'
  | 'lte'
  | 'gt'
  | 'gte';

interface FilterRow {
  id: string;
  field: FilterFieldKey;
  type: FilterConditionKey;
  value: string;
}

const VIEW_TABS: { key: ViewTab; label: string }[] = [
  { key: 'all', label: 'All Leads' },
  { key: 'followup', label: 'Follow-up' },
  { key: 'offline', label: 'Offline' },
  { key: 'online', label: 'Online' },
  { key: 'auto_calling', label: 'Auto Calling' },
];

const FILTER_FIELD_OPTIONS: { value: FilterFieldKey; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'city', label: 'City' },
  { value: 'standard', label: 'Standard' },
  { value: 'school', label: 'School' },
  { value: 'description', label: 'Description' },
  { value: 'student_contact', label: 'Contact' },
  { value: 'location', label: 'Location' },
  { value: 'source', label: 'Source' },
  { value: 'lead_stage', label: 'Lead Stage' },
];

const FILTER_CONDITION_OPTIONS: {
  value: FilterConditionKey;
  label: string;
  standardOnly?: boolean;
}[] = [
  { value: 'contains', label: 'Contains' },
  { value: 'exact', label: 'Exact Match' },
  { value: 'not_contains', label: 'Does Not Contain' },
  { value: 'starts_with', label: 'Starts With' },
  { value: 'lt', label: 'Less Than', standardOnly: true },
  { value: 'lte', label: 'Less Than or Equal', standardOnly: true },
  { value: 'gt', label: 'Greater Than', standardOnly: true },
  { value: 'gte', label: 'Greater Than or Equal', standardOnly: true },
];

const STANDARD_NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

const DEFAULT_COL_WIDTHS = [86, 200, 134, 110, 74, 145, 250, 152, 190, 118, 190];
const DEFAULT_FOLLOWUP_COL_WIDTHS = [86, 200, 134, 110, 74, 145, 230, 152, 180, 118, 118, 190];
const PAGE_SIZE = 50;

function createEmptyFilterRow(): FilterRow {
  return {
    id: `flt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    field: '',
    type: '',
    value: '',
  };
}

function getStageBadgeClass(stage: CrmLeadStage): string {
  switch (stage) {
    case 'New Lead':
      return 'bg-[#dbeafe] text-[#1d4ed8]';
    case 'Contacting':
      return 'bg-[#fef3c7] text-[#92400e]';
    case 'Interested':
      return 'bg-[#d1fae5] text-[#065f46]';
    case 'Not Interested':
      return 'bg-[#fee2e2] text-[#991b1b]';
    case 'Demo Conducted':
      return 'bg-[#ede9fe] text-[#5b21b6]';
    case 'Failed':
      return 'bg-[#fecaca] text-[#7f1d1d]';
    case 'Solved':
      return 'bg-[#a7f3d0] text-[#064e3b]';
    case 'Invalid Lead/Location':
      return 'bg-[#f1f5f9] text-[#475569]';
  }
}

function formatShortId(id: string): string {
  if (/^\d+$/.test(id)) return `#${id}`;
  return `#${id.slice(-5).toUpperCase()}`;
}

function formatShortDate(date: Date | null): string {
  if (!date) return '--';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(date: Date | null): string {
  if (!date) return '--';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function extractLeadingNumber(raw: string): number | null {
  const match = raw.match(/\d+/);
  if (!match) return null;
  const parsed = Number.parseInt(match[0], 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeWhatsAppPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 7) return null;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
  if (digits.length >= 11) return `+${digits}`;
  return null;
}

function buildWhatsAppUrl(lead: { contact: string; std: string }): string | null {
  const phone = normalizeWhatsAppPhone(lead.contact);
  if (!phone) return null;
  const classPart = lead.std.trim() ? `class ${lead.std.trim()}` : 'your class';
  const text = `Hi, Greetings from StudiesCorner. We received inquiry for tuitions for ${classPart}. When will be good time talk?`;
  const params = new URLSearchParams({ phone, text });
  return `https://api.whatsapp.com/send?${params.toString()}`;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function parseCsvToLeads(csvText: string): CrmLeadCreateInput[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const firstCells = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const hasHeader =
    firstCells.some((h) => h.includes('name')) ||
    firstCells.some((h) => h.includes('contact') || h.includes('phone'));

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const colIdx = (aliases: string[], fallback: number) => {
    if (!hasHeader) return fallback;
    const found = firstCells.findIndex((h) => aliases.some((a) => h.includes(a)));
    return found >= 0 ? found : fallback;
  };

  const nameIdx = colIdx(['name', 'student'], 0);
  const contactIdx = colIdx(['contact', 'phone', 'mobile'], 1);
  const cityIdx = colIdx(['city'], 2);
  const stdIdx = colIdx(['std', 'class', 'standard'], 3);
  const locIdx = colIdx(['loc', 'area'], 4);
  const schoolIdx = colIdx(['school'], 5);
  const descIdx = colIdx(['desc', 'tag', 'note', 'remark'], 6);
  const srcIdx = colIdx(['source', 'channel'], 7);
  const stageIdx = colIdx(['stage', 'status'], 8);

  const leads: CrmLeadCreateInput[] = [];
  for (const line of dataLines) {
    const cols = parseCsvLine(line);
    const name = (cols[nameIdx] || '').trim();
    const contact = (cols[contactIdx] || '').trim();
    if (name.length < 2 || contact.length < 3) continue;
    leads.push({
      name,
      contact,
      city: (cols[cityIdx] || 'Other').trim() || 'Other',
      std: (cols[stdIdx] || '').trim(),
      board: '',
      location: (cols[locIdx] || '').trim(),
      school: (cols[schoolIdx] || '').trim(),
      description: (cols[descIdx] || '').trim(),
      specialRequirement: '',
      latestNote: (cols[descIdx] || '').trim().slice(0, 500),
      source: (cols[srcIdx] || 'online').trim() || 'online',
      leadStatus: normalizeLeadStage(cols[stageIdx]),
      counselor: 'Unassigned',
      followUpDate: '',
    });
  }
  return leads;
}

function getPaginationRange(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 3);
  const end = Math.min(total - 1, current + 3);
  if (start > 2) items.push('ellipsis');
  for (let p = start; p <= end; p += 1) {
    items.push(p);
  }
  if (end < total - 1) items.push('ellipsis');
  items.push(total);
  return items;
}

function getFieldValueFromLead(lead: LeadRecord, field: FilterFieldKey): string {
  switch (field) {
    case 'name':
      return lead.name;
    case 'city':
      return lead.city;
    case 'standard':
      return lead.std;
    case 'school':
      return lead.school;
    case 'description':
      return lead.description;
    case 'student_contact':
      return lead.contact;
    case 'location':
      return lead.location;
    case 'source':
      return lead.source;
    case 'lead_stage':
      return normalizeLeadStage(lead.leadStatus);
    default:
      return '';
  }
}

function matchFilterRow(lead: LeadRecord, row: FilterRow): boolean {
  if (!row.field || !row.type || !row.value.trim()) return true;
  const raw = getFieldValueFromLead(lead, row.field).trim();
  const needle = row.value.trim();
  const hayLower = raw.toLowerCase();
  const needleLower = needle.toLowerCase();

  switch (row.type) {
    case 'contains':
      return hayLower.includes(needleLower);
    case 'exact':
      return hayLower === needleLower;
    case 'not_contains':
      return !hayLower.includes(needleLower);
    case 'starts_with':
      return hayLower.startsWith(needleLower);
    case 'lt':
    case 'lte':
    case 'gt':
    case 'gte': {
      const leadNum = extractLeadingNumber(raw);
      const targetNum = extractLeadingNumber(needle);
      if (leadNum === null || targetNum === null) return false;
      if (row.type === 'lt') return leadNum < targetNum;
      if (row.type === 'lte') return leadNum <= targetNum;
      if (row.type === 'gt') return leadNum > targetNum;
      return leadNum >= targetNum;
    }
    default:
      return true;
  }
}

export function LeadsCrm({
  user,
  authReady,
  adminSession,
  onAdminSessionChange,
  onNavigatePublic,
}: LeadsCrmProps) {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // View & Search & Filters
  const [activeView, setActiveView] = useState<ViewTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftFilters, setDraftFilters] = useState<FilterRow[]>(() => [createEmptyFilterRow()]);
  const [appliedFilters, setAppliedFilters] = useState<FilterRow[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Resizable columns + synchronized horizontal scroll
  const isFollowUpView = activeView === 'followup';
  const colStorageKey = isFollowUpView ? 'crm-column-widths:followup' : 'crm-column-widths:default';
  const [colWidths, setColWidths] = useState<number[]>(() => DEFAULT_COL_WIDTHS);
  const [resizingColIndex, setResizingColIndex] = useState<number | null>(null);
  const tableScrollRef = useRef<HTMLDivElement | null>(null);
  const topScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollSyncLockRef = useRef(false);

  // Side Panel state
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [leadNotes, setLeadNotes] = useState<LeadActivityRecord[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [savingPanel, setSavingPanel] = useState(false);

  // Side Panel controlled fields
  const [pName, setPName] = useState('');
  const [pContact, setPContact] = useState('');
  const [pCity, setPCity] = useState('Other');
  const [pStandard, setPStandard] = useState('');
  const [pLocation, setPLocation] = useState('');
  const [pSchool, setPSchool] = useState('');
  const [pSource, setPSource] = useState('');
  const [pLeadStage, setPLeadStage] = useState<CrmLeadStage>('New Lead');
  const [pDescription, setPDescription] = useState('');
  const [pSpecialReq, setPSpecialReq] = useState('');
  const [pFollowupDate, setPFollowupDate] = useState('');
  const [newNote, setNewNote] = useState('');

  // Auto Calling state
  const [autoCallIndex, setAutoCallIndex] = useState(0);
  const [autoStage, setAutoStage] = useState<CrmLeadStage>('Contacting');
  const [autoFollowup, setAutoFollowup] = useState('');
  const [autoNote, setAutoNote] = useState('');
  const [autoNotesHistory, setAutoNotesHistory] = useState<LeadActivityRecord[]>([]);
  const [savingAuto, setSavingAuto] = useState(false);

  // Add Leads Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTab, setAddTab] = useState<'single' | 'csv'>('single');
  const [addName, setAddName] = useState('');
  const [addContact, setAddContact] = useState('');
  const [addCity, setAddCity] = useState('Patna');
  const [addStd, setAddStd] = useState('');
  const [addLocation, setAddLocation] = useState('');
  const [addSchool, setAddSchool] = useState('');
  const [addSource, setAddSource] = useState('online');
  const [addStage, setAddStage] = useState<CrmLeadStage>('New Lead');
  const [addDesc, setAddDesc] = useState('');
  const [addSpecialReq, setAddSpecialReq] = useState('');
  const [addFollowup, setAddFollowup] = useState('');
  const [csvText, setCsvText] = useState('');
  const [addError, setAddError] = useState('');
  const [savingNewLead, setSavingNewLead] = useState(false);

  // Toast state
  const [toast, setToast] = useState<{ msg: string; isError: boolean; visible: boolean }>({
    msg: '',
    isError: false,
    visible: false,
  });
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string, isError = false) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ msg, isError, visible: true });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2600);
  }, []);

  // Load persisted column widths for current column layout
  useEffect(() => {
    const defaults = isFollowUpView ? DEFAULT_FOLLOWUP_COL_WIDTHS : DEFAULT_COL_WIDTHS;
    try {
      const saved = JSON.parse(sessionStorage.getItem(colStorageKey) || 'null');
      if (Array.isArray(saved) && saved.length === defaults.length) {
        setColWidths(saved.map((w: unknown, i: number) => (Number(w) >= 60 ? Number(w) : defaults[i])));
        return;
      }
    } catch {
      // ignore storage errors
    }
    setColWidths(defaults);
  }, [colStorageKey, isFollowUpView]);

  // Subscribe to Firestore leads when authenticated
  useEffect(() => {
    if (!authReady || !user || !adminSession) {
      setLeads([]);
      setLoadingLeads(false);
      return;
    }
    setLoadingLeads(true);
    setPermissionDenied(false);
    const unsub = subscribeToLeads(
      (data) => {
        setLeads(data);
        setLoadingLeads(false);
        setPermissionDenied(false);
      },
      () => {
        setPermissionDenied(true);
        setLoadingLeads(false);
      },
    );
    return () => unsub();
  }, [authReady, user, adminSession]);

  // Selected lead lookup
  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) ?? null,
    [leads, selectedLeadId],
  );

  // Populate side panel fields when selectedLeadId changes
  useEffect(() => {
    if (!selectedLead) return;
    setPName(selectedLead.name);
    setPContact(selectedLead.contact);
    setPCity(selectedLead.city || 'Other');
    setPStandard(selectedLead.std || '');
    setPLocation(selectedLead.location || '');
    setPSchool(selectedLead.school || '');
    setPSource(selectedLead.source || '');
    setPLeadStage(normalizeLeadStage(selectedLead.leadStatus));
    setPDescription(selectedLead.description || '');
    setPSpecialReq(selectedLead.specialRequirement || '');
    setPFollowupDate(
      selectedLead.followUpDate ? selectedLead.followUpDate.slice(0, 10) : '',
    );
    setNewNote('');
  }, [selectedLeadId]); // intentionally populate when opening a lead

  // Subscribe to notes (activities) for open side panel lead
  useEffect(() => {
    if (!selectedLeadId || !user || !adminSession) {
      setLeadNotes([]);
      setLoadingNotes(false);
      return;
    }
    setLoadingNotes(true);
    const unsub = subscribeToLeadActivities(selectedLeadId, (activities) => {
      setLeadNotes(activities);
      setLoadingNotes(false);
    });
    return () => unsub();
  }, [selectedLeadId, user, adminSession]);

  // Escape key closes side panel or modal
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (addModalOpen) {
          setAddModalOpen(false);
        } else if (selectedLeadId) {
          setSelectedLeadId(null);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addModalOpen, selectedLeadId]);

  // Filter leads according to active view tab, search query, and applied filter rows
  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      // View tab filter
      if (activeView === 'followup') {
        if (!lead.followUpDate.trim()) return false;
      } else if (activeView === 'offline') {
        const src = lead.source.toLowerCase();
        if (!src.includes('offline')) return false;
      } else if (activeView === 'online') {
        const src = lead.source.toLowerCase();
        const nameLower = lead.name.toLowerCase();
        if (!src.includes('online') && !nameLower.includes('(online)')) return false;
      }

      // Search box filter
      if (q) {
        const shortId = formatShortId(lead.id).toLowerCase();
        const matchesSearch =
          lead.name.toLowerCase().includes(q) ||
          lead.contact.toLowerCase().includes(q) ||
          lead.city.toLowerCase().includes(q) ||
          lead.school.toLowerCase().includes(q) ||
          lead.location.toLowerCase().includes(q) ||
          lead.description.toLowerCase().includes(q) ||
          lead.id.toLowerCase().includes(q) ||
          shortId.includes(q);
        if (!matchesSearch) return false;
      }

      // Applied filter rules (AND across all complete filter rows)
      for (const row of appliedFilters) {
        if (!matchFilterRow(lead, row)) return false;
      }
      return true;
    });
  }, [leads, activeView, searchQuery, appliedFilters]);

  // Reset pagination when filters/search/tab change
  useEffect(() => {
    setCurrentPage(1);
    setAutoCallIndex(0);
  }, [activeView, searchQuery, appliedFilters]);

  const totalLeads = filteredLeads.length;
  const totalPages = Math.max(1, Math.ceil(totalLeads / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageLeads = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredLeads.slice(start, start + PAGE_SIZE);
  }, [filteredLeads, safePage]);

  const startItem = totalLeads === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, totalLeads);

  // Auto Calling queue: prioritize New Lead & Contacting leads from filteredLeads
  const autoCallQueue = useMemo(() => {
    return filteredLeads.filter((l) => {
      const stage = normalizeLeadStage(l.leadStatus);
      return stage === 'New Lead' || stage === 'Contacting' || stage === 'Interested';
    });
  }, [filteredLeads]);

  const currentAutoLead = autoCallQueue[autoCallIndex] ?? null;

  useEffect(() => {
    if (activeView !== 'auto_calling' || !currentAutoLead) {
      setAutoNotesHistory([]);
      return;
    }
    setAutoStage(normalizeLeadStage(currentAutoLead.leadStatus));
    setAutoFollowup(currentAutoLead.followUpDate ? currentAutoLead.followUpDate.slice(0, 10) : '');
    setAutoNote('');
    const unsub = subscribeToLeadActivities(currentAutoLead.id, (acts) => {
      setAutoNotesHistory(acts);
    });
    return () => unsub();
  }, [activeView, currentAutoLead?.id]);

  // Synchronized horizontal scroll handlers
  const handleTopScroll = () => {
    if (scrollSyncLockRef.current || !topScrollRef.current || !tableScrollRef.current) return;
    scrollSyncLockRef.current = true;
    tableScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    requestAnimationFrame(() => {
      scrollSyncLockRef.current = false;
    });
  };

  const handleTableScroll = () => {
    if (scrollSyncLockRef.current || !topScrollRef.current || !tableScrollRef.current) return;
    scrollSyncLockRef.current = true;
    topScrollRef.current.scrollLeft = tableScrollRef.current.scrollLeft;
    requestAnimationFrame(() => {
      scrollSyncLockRef.current = false;
    });
  };

  // Column resizing drag logic
  const startColumnResize = (colIndex: number, e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.pageX;
    const startW = colWidths[colIndex] ?? 120;
    setResizingColIndex(colIndex);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent: globalThis.MouseEvent) => {
      const diff = moveEvent.pageX - startX;
      const nextWidth = Math.max(60, startW + diff);
      setColWidths((prev) => {
        const updated = [...prev];
        updated[colIndex] = nextWidth;
        return updated;
      });
    };

    const onMouseUp = () => {
      setResizingColIndex(null);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      setColWidths((latest) => {
        try {
          sessionStorage.setItem(colStorageKey, JSON.stringify(latest));
        } catch {
          // ignore
        }
        return latest;
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const totalTableWidth = useMemo(
    () => colWidths.reduce((sum, w) => sum + w, 0),
    [colWidths],
  );

  // Filter Builder actions
  function handleFilterRowChange(
    id: string,
    patch: Partial<Pick<FilterRow, 'field' | 'type' | 'value'>>,
  ) {
    setDraftFilters((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const next: FilterRow = { ...row, ...patch };
        if (
          patch.field !== undefined &&
          patch.field !== 'standard' &&
          ['lt', 'lte', 'gt', 'gte'].includes(next.type)
        ) {
          next.type = 'contains';
        }
        return next;
      }),
    );
  }

  function handleRemoveDraftFilter(id: string) {
    setDraftFilters((prev) => {
      const remaining = prev.filter((r) => r.id !== id);
      return remaining.length > 0 ? remaining : [createEmptyFilterRow()];
    });
  }

  function handleApplyFilters(e: FormEvent) {
    e.preventDefault();
    const complete = draftFilters.filter(
      (r) => r.field !== '' && r.type !== '' && r.value.trim() !== '',
    );
    setAppliedFilters(complete);
  }

  function handleRemoveAppliedFilter(id: string) {
    const nextApplied = appliedFilters.filter((r) => r.id !== id);
    setAppliedFilters(nextApplied);
    setDraftFilters((prev) => {
      const filtered = prev.filter((r) => r.id !== id);
      return filtered.length > 0 ? filtered : [createEmptyFilterRow()];
    });
  }

  // Save Side Panel Changes
  async function handleSavePanel() {
    if (!selectedLead || !user) return;
    if (pName.trim().length < 2) {
      showToast('Name must be at least 2 characters', true);
      return;
    }
    if (pContact.trim().length < 3) {
      showToast('Contact number is required', true);
      return;
    }

    setSavingPanel(true);
    try {
      const trimmedNote = newNote.trim();
      const actorName = adminSession?.username || user.displayName || user.email || 'office';
      const updates: Partial<CrmLeadCreateInput> = {
        name: pName.trim(),
        contact: pContact.trim(),
        city: pCity || 'Other',
        std: pStandard,
        location: pLocation.trim(),
        school: pSchool.trim(),
        source: pSource.trim() || 'online',
        leadStatus: pLeadStage,
        description: pDescription.trim(),
        specialRequirement: pSpecialReq.trim(),
        followUpDate: pFollowupDate,
      };
      if (trimmedNote) {
        updates.latestNote = trimmedNote.slice(0, 500);
      }

      await updateLeadRecord(
        selectedLead.id,
        updates,
        user.email || 'admin@studiescorner.in',
        trimmedNote
          ? {
              action: 'Note Added',
              remark: trimmedNote,
              statusAfter: pLeadStage,
              counselor: actorName,
            }
          : undefined,
      );
      setNewNote('');
      showToast('Lead updated successfully');
    } catch {
      showToast('Error saving changes', true);
    } finally {
      setSavingPanel(false);
    }
  }

  // Save Auto Calling disposition & move to next lead
  async function handleSaveAutoCall(advance: boolean) {
    if (!currentAutoLead || !user) return;
    setSavingAuto(true);
    try {
      const trimmedNote = autoNote.trim();
      const actorName = adminSession?.username || user.displayName || user.email || 'office';
      const updates: Partial<CrmLeadCreateInput> = {
        leadStatus: autoStage,
        followUpDate: autoFollowup,
      };
      if (trimmedNote) {
        updates.description = trimmedNote;
        updates.latestNote = trimmedNote.slice(0, 500);
      }
      await updateLeadRecord(
        currentAutoLead.id,
        updates,
        user.email || 'admin@studiescorner.in',
        trimmedNote
          ? {
              action: 'Auto Call Note',
              remark: trimmedNote,
              statusAfter: autoStage,
              counselor: actorName,
            }
          : {
              action: 'Stage Updated',
              remark: `Updated stage to ${autoStage}`,
              statusAfter: autoStage,
              counselor: actorName,
            },
      );
      setAutoNote('');
      showToast('Lead updated successfully');
      if (advance && autoCallIndex < autoCallQueue.length - 1) {
        setAutoCallIndex((idx) => idx + 1);
      }
    } catch {
      showToast('Error saving changes', true);
    } finally {
      setSavingAuto(false);
    }
  }

  // Add Leads (Single & CSV)
  const parsedCsvPreview = useMemo(() => parseCsvToLeads(csvText), [csvText]);

  async function handleCreateSingleLead(e: FormEvent) {
    e.preventDefault();
    setAddError('');
    if (addName.trim().length < 2) {
      setAddError('Please enter a student or parent name (min 2 characters).');
      return;
    }
    if (addContact.trim().length < 3) {
      setAddError('Please enter a valid contact number.');
      return;
    }
    setSavingNewLead(true);
    try {
      await createCrmLead({
        name: addName.trim(),
        contact: addContact.trim(),
        city: addCity || 'Other',
        std: addStd,
        board: '',
        location: addLocation.trim(),
        school: addSchool.trim(),
        source: addSource.trim() || 'online',
        leadStatus: addStage,
        description: addDesc.trim(),
        specialRequirement: addSpecialReq.trim(),
        latestNote: addDesc.trim().slice(0, 500),
        counselor: adminSession?.username || 'Unassigned',
        followUpDate: addFollowup,
      });
      setAddName('');
      setAddContact('');
      setAddStd('');
      setAddLocation('');
      setAddSchool('');
      setAddDesc('');
      setAddSpecialReq('');
      setAddFollowup('');
      setAddModalOpen(false);
      showToast('Lead added successfully');
    } catch {
      setAddError('Failed to save lead. Please verify your permissions and input.');
    } finally {
      setSavingNewLead(false);
    }
  }

  async function handleBulkImportCsv() {
    setAddError('');
    if (parsedCsvPreview.length === 0) {
      setAddError('No valid lead rows detected in CSV.');
      return;
    }
    setSavingNewLead(true);
    try {
      const imported = await bulkImportCrmLeads(parsedCsvPreview);
      setCsvText('');
      setAddModalOpen(false);
      showToast(`Imported ${imported} lead(s) successfully`);
    } catch {
      setAddError('Failed to import CSV leads.');
    } finally {
      setSavingNewLead(false);
    }
  }

  function handleCsvFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  }

  // Auth handlers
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
    setSelectedLeadId(null);
    if (adminSession?.token) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminSession.token}` },
        });
      } catch {
        // ignore logout network errors
      }
    }
    onAdminSessionChange(null);
  }

  async function handleFirebaseSignOut() {
    setSelectedLeadId(null);
    await signOut(auth);
  }

  async function handleSignOut() {
    await handleAdminOnlyLogout();
    await signOut(auth);
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f8f8f8] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#417690]" />
      </div>
    );
  }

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
      />
    );
  }

  const panelWhatsAppUrl = selectedLead
    ? buildWhatsAppUrl({ contact: pContact || selectedLead.contact, std: pStandard || selectedLead.std })
    : null;

  const cityDropdownOptions = useMemo(() => {
    const base = [...CRM_CITIES] as string[];
    if (pCity && !base.some((c) => c.toLowerCase() === pCity.toLowerCase())) {
      base.unshift(pCity);
    }
    return base;
  }, [pCity]);

  const standardDropdownOptions = useMemo(() => {
    const base = [...STANDARD_NUMBERS];
    if (pStandard && !base.includes(pStandard)) {
      base.unshift(pStandard);
    }
    return base;
  }, [pStandard]);

  const tableHeaders = isFollowUpView
    ? [
        'ID',
        'Name',
        'Contact',
        'City',
        'Std',
        'Location',
        'Description',
        'Lead Stage',
        'Latest Note',
        'Follow-up',
        'Created',
        'Actions',
      ]
    : [
        'ID',
        'Name',
        'Contact',
        'City',
        'Std',
        'Location',
        'Description',
        'Lead Stage',
        'Latest Note',
        'Created',
        'Actions',
      ];

  const paginationItems = getPaginationRange(safePage, totalPages);

  return (
    <div
      className="min-h-screen bg-[#f0f2f5] text-[#1a2332] text-[13px] antialiased"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* === TOP NAVIGATION === */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#e1e5eb] px-3 sm:px-6 min-h-[56px] py-2 lg:py-0 flex flex-wrap items-center gap-3 lg:gap-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <button
          type="button"
          onClick={onNavigatePublic}
          title="Return to StudiesCorner Website"
          className="flex items-center gap-2.5 font-bold text-[16px] text-[#1a2332] tracking-[-0.3px] shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#6366f1] text-white flex items-center justify-center shrink-0">
            <LayoutGrid className="w-4 h-4" />
          </span>
          <span>Leads CRM</span>
        </button>

        <div className="relative flex-1 min-w-[220px] max-w-[420px] order-5 lg:order-none basis-full lg:basis-auto">
          <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, contact, city, school, location, ID, or description..."
            autoComplete="off"
            className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-lg pl-9 pr-8 text-[13px] text-[#1a2332] bg-[#f8fafc] placeholder:text-[#94a3b8] outline-none transition-all focus:border-[#3b82f6] focus:bg-white focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#1a2332] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="hidden lg:block flex-1" />

        <div className="flex items-center gap-2.5 ml-auto lg:ml-0 flex-wrap">
          <div className="flex items-center gap-2.5">
            <strong className="font-semibold text-[#1a2332] text-[13px]">
              {adminSession.username || 'office'}
            </strong>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-[34px] px-4 rounded-[7px] text-[12.5px] font-semibold bg-white text-[#64748b] border-[1.5px] border-[#e1e5eb] hover:bg-[#f8fafc] hover:border-[#94a3b8] transition-all cursor-pointer"
            >
              Sign out
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setAddError('');
              setAddModalOpen(true);
            }}
            className="h-[34px] px-4 rounded-[7px] text-[12.5px] font-semibold bg-[#3b82f6] hover:bg-[#2563eb] text-white inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Add Leads</span>
          </button>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#64748b] bg-[#f1f5f9] px-3 py-1 rounded-full font-medium whitespace-nowrap">
            <Users className="w-3.5 h-3.5" />
            <span>{totalLeads.toLocaleString('en-IN')} leads</span>
          </span>
        </div>
      </header>

      {/* === TOOLBAR === */}
      <div className="px-3 sm:px-6 py-3 flex items-center gap-2 flex-wrap">
        <div className="inline-flex items-center gap-1.5 p-1 border border-[#e1e5eb] rounded-[10px] bg-white mr-2 flex-wrap">
          {VIEW_TABS.map((tab) => {
            const isActive = activeView === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveView(tab.key)}
                className={`h-[30px] inline-flex items-center justify-center px-3 rounded-[7px] text-[12.5px] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#3b82f6] text-white'
                    : 'text-[#64748b] hover:bg-[#f8fafc] hover:text-[#1a2332]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-semibold text-[#64748b] uppercase tracking-[0.5px] mr-1 inline-flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" />
          <span>Filter</span>
        </span>

        <form
          onSubmit={handleApplyFilters}
          className="flex items-center gap-2 flex-wrap flex-1"
        >
          <div className="flex items-center gap-2 flex-wrap">
            {draftFilters.map((row) => {
              const isStandard = row.field === 'standard';
              return (
                <div
                  key={row.id}
                  className="flex items-center gap-2 flex-wrap px-2 py-1.5 border border-[#e1e5eb] rounded-[9px] bg-white"
                >
                  <select
                    value={row.field}
                    onChange={(e) =>
                      handleFilterRowChange(row.id, {
                        field: e.target.value as FilterFieldKey,
                      })
                    }
                    className="w-[132px] h-[34px] border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 text-[12.5px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                  >
                    <option value="">Field...</option>
                    {FILTER_FIELD_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={row.type}
                    onChange={(e) =>
                      handleFilterRowChange(row.id, {
                        type: e.target.value as FilterConditionKey,
                      })
                    }
                    className="w-[176px] h-[34px] border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 text-[12.5px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                  >
                    <option value="">Condition...</option>
                    {FILTER_CONDITION_OPTIONS.filter(
                      (opt) => !opt.standardOnly || isStandard,
                    ).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    inputMode={isStandard ? 'numeric' : 'text'}
                    value={row.value}
                    onChange={(e) =>
                      handleFilterRowChange(row.id, { value: e.target.value })
                    }
                    placeholder={isStandard ? 'e.g. 5' : 'Value...'}
                    className="w-[160px] h-[34px] border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 text-[12.5px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveDraftFilter(row.id)}
                    title="Remove filter"
                    style={{ visibility: draftFilters.length > 1 ? 'visible' : 'hidden' }}
                    className="w-8 h-8 inline-flex items-center justify-center border-[1.5px] border-[#e1e5eb] rounded-[7px] bg-white text-[#94a3b8] hover:border-[#ef4444] hover:text-[#ef4444] hover:bg-[#fef2f2] transition-all cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDraftFilters((prev) => [...prev, createEmptyFilterRow()])}
            className="h-[34px] px-4 rounded-[7px] text-[12.5px] font-semibold bg-white text-[#64748b] border-[1.5px] border-[#e1e5eb] hover:bg-[#f8fafc] hover:border-[#94a3b8] inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Filter</span>
          </button>

          <button
            type="submit"
            className="h-[34px] px-4 rounded-[7px] text-[12.5px] font-semibold bg-[#3b82f6] hover:bg-[#2563eb] text-white inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply</span>
          </button>

          {appliedFilters.map((f) => {
            const fieldLabel =
              FILTER_FIELD_OPTIONS.find((o) => o.value === f.field)?.label || f.field;
            const condLabel =
              FILTER_CONDITION_OPTIONS.find((o) => o.value === f.type)?.label || f.type;
            return (
              <span
                key={f.id}
                className="inline-flex items-center gap-1.5 bg-[#eff6ff] text-[#3b82f6] text-xs font-medium py-1 pl-3 pr-2.5 rounded-full"
              >
                <span>
                  {fieldLabel} {condLabel.toLowerCase()} &ldquo;{f.value}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveAppliedFilter(f.id)}
                  className="text-[#3b82f6] opacity-75 hover:opacity-100 cursor-pointer"
                  aria-label="Remove active filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            );
          })}
        </form>
      </div>

      {/* === AUTO CALLING VIEW OR DATA TABLE === */}
      {activeView === 'auto_calling' ? (
        <div className="mx-3 sm:mx-6 mb-6">
          <div className="max-w-3xl mx-auto bg-white rounded-[12px] border border-[#edf0f4] shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
            <div className="px-6 py-4 bg-[#f8fafc] border-b border-[#e1e5eb] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#eff6ff] text-[#3b82f6] flex items-center justify-center">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[15px] font-bold text-[#1a2332]">Auto Calling Queue</h2>
                  <p className="text-xs text-[#64748b]">
                    {autoCallQueue.length > 0
                      ? `Lead ${autoCallIndex + 1} of ${autoCallQueue.length} active calls`
                      : 'No pending leads in calling queue'}
                  </p>
                </div>
              </div>
              {autoCallQueue.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={autoCallIndex <= 0}
                    onClick={() => setAutoCallIndex((i) => Math.max(0, i - 1))}
                    className="h-8 px-2.5 rounded-[7px] border-[1.5px] border-[#e1e5eb] bg-white text-[#64748b] hover:border-[#3b82f6] hover:text-[#3b82f6] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={autoCallIndex >= autoCallQueue.length - 1}
                    onClick={() =>
                      setAutoCallIndex((i) => Math.min(autoCallQueue.length - 1, i + 1))
                    }
                    className="h-8 px-2.5 rounded-[7px] border-[1.5px] border-[#e1e5eb] bg-white text-[#64748b] hover:border-[#3b82f6] hover:text-[#3b82f6] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {currentAutoLead ? (
              <div className="p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#edf0f4]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-[#eff6ff] text-[#3b82f6] text-xs font-semibold px-2 py-0.5 rounded-[5px]">
                        {formatShortId(currentAutoLead.id)}
                      </span>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getStageBadgeClass(
                          normalizeLeadStage(currentAutoLead.leadStatus),
                        )}`}
                      >
                        {normalizeLeadStage(currentAutoLead.leadStatus)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#1a2332]">{currentAutoLead.name}</h3>
                    <p className="font-mono text-sm text-[#64748b] mt-0.5">
                      {currentAutoLead.contact}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={`tel:${currentAutoLead.contact.replace(/[^\d+]/g, '')}`}
                      className="h-9 px-4 rounded-lg bg-[#3b82f6] hover:bg-[#2563eb] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call Now</span>
                    </a>
                    {(() => {
                      const waUrl = buildWhatsAppUrl(currentAutoLead);
                      return waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-4 rounded-lg bg-[#10b981] hover:bg-[#059669] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Send WhatsApp</span>
                        </a>
                      ) : null;
                    })()}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-[#f8fafc] rounded-lg p-3 border border-[#edf0f4]">
                    <div className="text-[#94a3b8] uppercase font-semibold text-[10px]">City</div>
                    <div className="font-medium text-[#1a2332] mt-0.5">
                      {currentAutoLead.city || '--'}
                    </div>
                  </div>
                  <div className="bg-[#f8fafc] rounded-lg p-3 border border-[#edf0f4]">
                    <div className="text-[#94a3b8] uppercase font-semibold text-[10px]">Std</div>
                    <div className="font-medium text-[#1a2332] mt-0.5">
                      {currentAutoLead.std || '--'}
                    </div>
                  </div>
                  <div className="bg-[#f8fafc] rounded-lg p-3 border border-[#edf0f4]">
                    <div className="text-[#94a3b8] uppercase font-semibold text-[10px]">
                      Location
                    </div>
                    <div className="font-medium text-[#1a2332] mt-0.5 truncate">
                      {currentAutoLead.location || '--'}
                    </div>
                  </div>
                  <div className="bg-[#f8fafc] rounded-lg p-3 border border-[#edf0f4]">
                    <div className="text-[#94a3b8] uppercase font-semibold text-[10px]">School</div>
                    <div className="font-medium text-[#1a2332] mt-0.5 truncate">
                      {currentAutoLead.school || '--'}
                    </div>
                  </div>
                </div>

                {currentAutoLead.description && (
                  <div className="bg-[#f0f7ff] border-l-[3px] border-l-[#3b82f6] px-3.5 py-2.5 rounded-r-lg text-[13px] text-[#1a2332]">
                    {currentAutoLead.description}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold uppercase tracking-[0.4px] text-[#64748b] mb-1">
                      Lead Stage
                    </label>
                    <select
                      value={autoStage}
                      onChange={(e) => setAutoStage(e.target.value as CrmLeadStage)}
                      className="w-full h-10 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 text-[13px] bg-white outline-none focus:border-[#3b82f6]"
                    >
                      {CRM_LEAD_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold uppercase tracking-[0.4px] text-[#64748b] mb-1">
                      Follow-up Date
                    </label>
                    <input
                      type="date"
                      value={autoFollowup}
                      onChange={(e) => setAutoFollowup(e.target.value)}
                      className="w-full h-10 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 text-[13px] bg-white outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold uppercase tracking-[0.4px] text-[#64748b] mb-1">
                    Call Note
                  </label>
                  <textarea
                    rows={3}
                    value={autoNote}
                    onChange={(e) => setAutoNote(e.target.value)}
                    placeholder="Write call summary or counselor note..."
                    className="w-full border-[1.5px] border-[#e1e5eb] rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-[#3b82f6]"
                  />
                </div>

                {autoNotesHistory.length > 0 && (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto crm-scroll">
                    <div className="text-[11px] font-semibold uppercase text-[#64748b]">
                      Previous Notes ({autoNotesHistory.length})
                    </div>
                    {autoNotesHistory.map((note) => (
                      <div
                        key={note.id}
                        className="px-3 py-2 bg-[#f8fafc] rounded-lg border-l-[3px] border-l-[#3b82f6]"
                      >
                        <div className="text-[11px] text-[#94a3b8]">
                          {formatDateTime(note.createdAt)}
                        </div>
                        <div className="text-[13px] text-[#1a2332]">{note.remark}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#edf0f4] flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedLeadId(currentAutoLead.id)}
                    className="h-10 px-4 rounded-lg border-[1.5px] border-[#e1e5eb] bg-white text-[#64748b] hover:bg-[#f8fafc] text-[13px] font-medium cursor-pointer"
                  >
                    Open Full Details
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={autoCallIndex >= autoCallQueue.length - 1}
                      onClick={() => setAutoCallIndex((i) => i + 1)}
                      className="h-10 px-4 rounded-lg border-[1.5px] border-[#e1e5eb] bg-white text-[#64748b] hover:bg-[#f8fafc] text-[13px] font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      <span>Skip</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingAuto}
                      onClick={() => handleSaveAutoCall(true)}
                      className="h-10 px-5 rounded-lg bg-[#3b82f6] hover:bg-[#2563eb] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                    >
                      {savingAuto ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      <span>Save &amp; Next Lead</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-16 px-6 text-center text-[#94a3b8]">
                <PhoneCall className="w-9 h-9 mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium text-[#64748b]">
                  All active leads in this filter have been processed.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* === DATA TABLE === */}
          <div className="mx-3 sm:mx-6 mb-4 bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden border border-[#edf0f4]">
            {/* Top Horizontal Scrollbar Bar */}
            <div className="flex items-center gap-3 px-3.5 pt-2 pb-1.5 bg-[#f8fafc] border-b border-[#edf0f4]">
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#94a3b8] whitespace-nowrap">
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Horizontal scroll</span>
              </span>
              <div
                ref={topScrollRef}
                onScroll={handleTopScroll}
                className="flex-1 min-w-0 overflow-x-auto overflow-y-hidden crm-scroll"
              >
                <div style={{ width: `${totalTableWidth}px`, height: '1px' }} />
              </div>
            </div>

            {/* Table Scroll Container */}
            <div
              ref={tableScrollRef}
              onScroll={handleTableScroll}
              className="overflow-x-auto crm-scroll"
              style={{ scrollbarGutter: 'stable both-edges' }}
            >
              <table
                className="border-collapse table-fixed"
                style={{ width: `${totalTableWidth}px` }}
              >
                <thead>
                  <tr>
                    {tableHeaders.map((title, idx) => (
                      <th
                        key={title}
                        style={{ width: `${colWidths[idx] ?? 120}px` }}
                        className="sticky top-0 bg-[#f8fafc] px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.5px] text-[#64748b] border-b-[1.5px] border-[#e1e5eb] border-r border-[#edf0f4] last:border-r-0 whitespace-nowrap select-none text-center relative overflow-hidden"
                      >
                        {title}
                        <div
                          onMouseDown={(e) => startColumnResize(idx, e)}
                          className="group absolute -right-1 top-0 bottom-0 w-[9px] cursor-col-resize z-10"
                        >
                          <div
                            className={`absolute right-1 top-1/4 bottom-1/4 w-[2px] rounded-xs transition-colors ${
                              resizingColIndex === idx
                                ? 'bg-[#3b82f6]'
                                : 'bg-transparent group-hover:bg-[#3b82f6]'
                            }`}
                          />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loadingLeads ? (
                    <tr>
                      <td colSpan={tableHeaders.length} className="py-16 text-center text-[#94a3b8]">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#3b82f6]" />
                        <span>Loading leads...</span>
                      </td>
                    </tr>
                  ) : pageLeads.length === 0 ? (
                    <tr>
                      <td colSpan={tableHeaders.length} className="py-16 px-5 text-center text-[#94a3b8]">
                        <Users className="w-9 h-9 mx-auto mb-3 opacity-40" />
                        <div className="text-[13.5px] font-medium text-[#64748b]">
                          No leads found
                        </div>
                        <div className="text-xs text-[#94a3b8] mt-1">
                          Try clearing your search or filters, or click &ldquo;Add Leads&rdquo; to
                          add records.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pageLeads.map((lead) => {
                      const stage = normalizeLeadStage(lead.leadStatus);
                      const waUrl = buildWhatsAppUrl(lead);
                      const latestNoteText = lead.latestNote || '';
                      return (
                        <tr
                          key={lead.id}
                          onClick={() => setSelectedLeadId(lead.id)}
                          className="cursor-pointer transition-colors hover:bg-[#f0f7ff] border-b border-[#edf0f4] last:border-b-0"
                        >
                          <td className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center font-semibold text-[#3b82f6] text-xs">
                            {formatShortId(lead.id)}
                          </td>
                          <td
                            className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center font-medium text-[#1a2332]"
                            title={lead.name}
                          >
                            {lead.name}
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center font-mono text-xs text-[#64748b]">
                            {lead.contact}
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center">
                            {lead.city || 'Other'}
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center">
                            {lead.std}
                          </td>
                          <td
                            className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center text-[12.5px] text-[#64748b]"
                            title={lead.location}
                          >
                            {lead.location}
                          </td>
                          <td
                            className="py-2.5 pr-3.5 pl-[11px] whitespace-nowrap overflow-hidden text-ellipsis align-middle text-left text-[13px] font-medium text-[#1a2332] bg-[#f0f7ff] border-l-[3px] border-l-[#3b82f6]"
                            title={lead.description}
                          >
                            {lead.description}
                          </td>
                          <td className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center">
                            <span
                              className={`inline-block px-2.5 py-[3px] rounded-xl text-[11px] font-semibold whitespace-nowrap ${getStageBadgeClass(
                                stage,
                              )}`}
                            >
                              {stage}
                            </span>
                          </td>
                          <td
                            className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center text-xs text-[#64748b] italic"
                            title={latestNoteText}
                          >
                            {latestNoteText ? (
                              latestNoteText
                            ) : (
                              <span className="text-[#94a3b8] not-italic text-[11px]">--</span>
                            )}
                          </td>
                          {isFollowUpView && (
                            <td className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center text-xs font-bold text-[#3b82f6] bg-[#eff6ff]">
                              {lead.followUpDate || '--'}
                            </td>
                          )}
                          <td className="px-3.5 py-2.5 whitespace-nowrap overflow-hidden text-ellipsis align-middle text-center text-xs text-[#94a3b8]">
                            {formatShortDate(lead.createdAt)}
                          </td>
                          <td
                            className="px-3.5 py-2.5 whitespace-nowrap align-middle text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center justify-center gap-2">
                              {waUrl ? (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Send WhatsApp"
                                  className="h-[30px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-[7px] bg-[#10b981] hover:bg-[#059669] text-white text-xs font-semibold transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>Send WhatsApp</span>
                                </a>
                              ) : (
                                <span
                                  title="Phone number unavailable"
                                  className="h-[30px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-[7px] bg-[#e2e8f0] text-[#94a3b8] text-xs font-semibold cursor-not-allowed"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>Send WhatsApp</span>
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={() => setSelectedLeadId(lead.id)}
                                title="Open details"
                                className="w-[30px] h-[30px] inline-flex items-center justify-center border-[1.5px] border-[#e1e5eb] rounded-[7px] bg-white text-[#64748b] hover:border-[#3b82f6] hover:text-[#3b82f6] hover:bg-[#eff6ff] transition-all cursor-pointer"
                              >
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* === PAGINATION === */}
          <div className="px-3 sm:px-6 pt-1 pb-5 flex flex-wrap justify-between items-center gap-3">
            <span className="text-xs text-[#94a3b8]">
              Showing {startItem}-{endItem} of {totalLeads.toLocaleString('en-IN')}
            </span>

            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="min-w-[34px] h-[34px] inline-flex items-center justify-center border-[1.5px] border-[#e1e5eb] rounded-[7px] bg-white text-[#64748b] text-[12.5px] font-medium hover:border-[#3b82f6] hover:text-[#3b82f6] hover:bg-[#f0f7ff] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer px-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {paginationItems.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`ellipsis_${idx}`}
                    className="min-w-[34px] h-[34px] inline-flex items-center justify-center text-[#94a3b8] text-[12.5px] opacity-60"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCurrentPage(item)}
                    className={`min-w-[34px] h-[34px] inline-flex items-center justify-center border-[1.5px] rounded-[7px] text-[12.5px] font-medium transition-all cursor-pointer px-1.5 ${
                      item === safePage
                        ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                        : 'border-[#e1e5eb] bg-white text-[#64748b] hover:border-[#3b82f6] hover:text-[#3b82f6] hover:bg-[#f0f7ff]'
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="min-w-[34px] h-[34px] inline-flex items-center justify-center border-[1.5px] border-[#e1e5eb] rounded-[7px] bg-white text-[#64748b] text-[12.5px] font-medium hover:border-[#3b82f6] hover:text-[#3b82f6] hover:bg-[#f0f7ff] disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer px-1.5"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* === SIDE PANEL OVERLAY === */}
      <div
        onClick={() => setSelectedLeadId(null)}
        className={`fixed inset-0 bg-[#0f172a]/30 z-40 transition-opacity duration-200 ${
          selectedLead ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* === RIGHT SIDE PANEL === */}
      <aside
        className={`fixed top-0 right-0 w-full sm:w-[440px] h-screen bg-white z-50 shadow-[0_10px_25px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.05)] flex flex-col transition-transform duration-250 ease-out ${
          selectedLead ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="px-6 py-4 border-b border-[#e1e5eb] flex items-center justify-between bg-[#f8fafc]">
          <h6 className="m-0 text-[15px] font-bold text-[#1a2332] flex items-center gap-2">
            <span>Lead Details</span>
            {selectedLead && (
              <span className="bg-[#eff6ff] text-[#3b82f6] text-xs font-semibold px-2 py-0.5 rounded-[5px]">
                {formatShortId(selectedLead.id)}
              </span>
            )}
          </h6>
          <button
            type="button"
            onClick={() => setSelectedLeadId(null)}
            className="w-8 h-8 flex items-center justify-center rounded-[7px] text-[#94a3b8] hover:bg-[#e2e8f0] hover:text-[#1a2332] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 crm-scroll">
          {/* Notes Section */}
          <div className="flex items-center justify-between mb-2.5">
            <h6 className="m-0 text-[13px] font-bold text-[#1a2332] inline-flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#64748b]" />
              <span>Notes</span>
            </h6>
            <span className="text-[11px] text-[#94a3b8] bg-[#f1f5f9] px-2 py-0.5 rounded-full font-medium">
              {leadNotes.length}
            </span>
          </div>

          <div className="max-h-[220px] overflow-y-auto mb-3 crm-scroll space-y-1.5">
            {loadingNotes ? (
              <div className="text-center py-5 text-[#94a3b8] text-xs bg-[#f8fafc] rounded-lg">
                Loading notes...
              </div>
            ) : leadNotes.length > 0 ? (
              leadNotes.map((note) => (
                <div
                  key={note.id}
                  className="px-3 py-2.5 bg-[#f8fafc] rounded-lg border-l-[3px] border-l-[#3b82f6]"
                >
                  <div className="text-[11px] text-[#94a3b8] font-medium mb-0.5">
                    {formatDateTime(note.createdAt)}
                    {note.counselor ? ` · ${note.counselor}` : ''}
                  </div>
                  <div className="text-[13px] text-[#1a2332] leading-relaxed">
                    {note.remark || note.action}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-5 text-[#94a3b8] text-xs bg-[#f8fafc] rounded-lg">
                <MessageSquare className="w-5 h-5 mx-auto mb-1.5 opacity-40" />
                No notes yet
              </div>
            )}
          </div>

          <div>
            <textarea
              rows={2}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Write a note..."
              className="w-full border-[1.5px] border-[#e1e5eb] rounded-lg px-3 py-2.5 text-[13px] text-[#1a2332] placeholder:text-[#94a3b8] outline-none resize-none min-h-[60px] focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
            />
          </div>

          <hr className="border-0 border-t border-[#edf0f4] my-4" />

          {/* Lead Fields */}
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  Contact
                </label>
                <input
                  type="text"
                  value={pContact}
                  onChange={(e) => setPContact(e.target.value)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  City
                </label>
                <select
                  value={pCity}
                  onChange={(e) => setPCity(e.target.value)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                >
                  {cityDropdownOptions.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  Standard
                </label>
                <select
                  value={pStandard}
                  onChange={(e) => setPStandard(e.target.value)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                >
                  <option value="">--</option>
                  {standardDropdownOptions.map((std) => (
                    <option key={std} value={std}>
                      {std}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={pLocation}
                  onChange={(e) => setPLocation(e.target.value)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  School
                </label>
                <input
                  type="text"
                  value={pSchool}
                  onChange={(e) => setPSchool(e.target.value)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  Source
                </label>
                <input
                  type="text"
                  value={pSource}
                  onChange={(e) => setPSource(e.target.value)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                  Lead Stage
                </label>
                <select
                  value={pLeadStage}
                  onChange={(e) => setPLeadStage(e.target.value as CrmLeadStage)}
                  className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                >
                  {CRM_LEAD_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none resize-y min-h-[50px] focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                Special Requirement
              </label>
              <textarea
                rows={2}
                value={pSpecialReq}
                onChange={(e) => setPSpecialReq(e.target.value)}
                className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none resize-y min-h-[50px] focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#64748b] uppercase tracking-[0.4px] mb-1">
                Follow-up Date
              </label>
              <input
                type="date"
                value={pFollowupDate}
                onChange={(e) => setPFollowupDate(e.target.value)}
                className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 py-2 text-[13px] text-[#1a2332] bg-white outline-none focus:border-[#3b82f6] focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
              />
            </div>

            {selectedLead && (
              <div className="flex flex-wrap gap-4 px-3 py-2 bg-[#f8fafc] rounded-[7px] text-[11.5px] text-[#94a3b8]">
                <span>
                  <strong className="text-[#64748b] font-semibold">Created</strong>{' '}
                  {formatDateTime(selectedLead.createdAt)}
                </span>
                <span>
                  <strong className="text-[#64748b] font-semibold">Updated</strong>{' '}
                  {formatDateTime(selectedLead.updatedAt)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Panel Footer */}
        <div className="px-6 py-4 border-t border-[#e1e5eb] bg-[#f8fafc] flex items-center gap-2.5 flex-wrap">
          {panelWhatsAppUrl ? (
            <a
              href={panelWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-lg bg-[#10b981] hover:bg-[#059669] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send WhatsApp</span>
            </a>
          ) : (
            <span className="h-10 px-4 rounded-lg bg-[#e2e8f0] text-[#94a3b8] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-not-allowed">
              <MessageCircle className="w-4 h-4" />
              <span>Send WhatsApp</span>
            </span>
          )}

          <button
            type="button"
            disabled={savingPanel || !selectedLead}
            onClick={handleSavePanel}
            className="flex-1 h-10 rounded-lg bg-[#3b82f6] hover:bg-[#2563eb] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all disabled:opacity-65 cursor-pointer"
          >
            {savingPanel ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSelectedLeadId(null)}
            className="h-10 px-5 rounded-lg border-[1.5px] border-[#e1e5eb] bg-white text-[#64748b] hover:bg-[#f1f5f9] hover:border-[#94a3b8] text-[13.5px] font-medium transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </aside>

      {/* === ADD LEADS MODAL === */}
      {addModalOpen && (
        <div
          onClick={() => setAddModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#0f172a]/40 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-[12px] border border-[#e1e5eb] shadow-[0_10px_25px_-3px_rgba(0,0,0,0.12)] overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#f8fafc] border-b border-[#e1e5eb] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#3b82f6]" />
                <h3 className="text-[15px] font-bold text-[#1a2332]">Add Leads</h3>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-[7px] text-[#94a3b8] hover:bg-[#e2e8f0] hover:text-[#1a2332] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <div className="inline-flex p-1 border border-[#e1e5eb] rounded-[9px] bg-[#f8fafc] gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setAddTab('single');
                    setAddError('');
                  }}
                  className={`h-8 px-3.5 rounded-[7px] text-xs font-semibold transition-all cursor-pointer ${
                    addTab === 'single'
                      ? 'bg-[#3b82f6] text-white'
                      : 'text-[#64748b] hover:text-[#1a2332]'
                  }`}
                >
                  Single Lead
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddTab('csv');
                    setAddError('');
                  }}
                  className={`h-8 px-3.5 rounded-[7px] text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    addTab === 'csv'
                      ? 'bg-[#3b82f6] text-white'
                      : 'text-[#64748b] hover:text-[#1a2332]'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Bulk CSV Upload</span>
                </button>
              </div>
            </div>

            {addError && (
              <div className="mx-6 mt-3 px-3.5 py-2.5 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-xs text-[#991b1b] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{addError}</span>
              </div>
            )}

            {addTab === 'single' ? (
              <form onSubmit={handleCreateSingleLead} className="p-6 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={addName}
                      onChange={(e) => setAddName(e.target.value)}
                      placeholder="Student or parent name"
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 text-[13px] outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      Contact *
                    </label>
                    <input
                      type="text"
                      required
                      value={addContact}
                      onChange={(e) => setAddContact(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 text-[13px] outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      City
                    </label>
                    <select
                      value={addCity}
                      onChange={(e) => setAddCity(e.target.value)}
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 text-[13px] bg-white outline-none focus:border-[#3b82f6]"
                    >
                      {CRM_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      Standard
                    </label>
                    <select
                      value={addStd}
                      onChange={(e) => setAddStd(e.target.value)}
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 text-[13px] bg-white outline-none focus:border-[#3b82f6]"
                    >
                      <option value="">--</option>
                      {STANDARD_NUMBERS.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={addLocation}
                      onChange={(e) => setAddLocation(e.target.value)}
                      placeholder="Area / locality"
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 text-[13px] outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      School
                    </label>
                    <input
                      type="text"
                      value={addSchool}
                      onChange={(e) => setAddSchool(e.target.value)}
                      placeholder="School name"
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 text-[13px] outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      Source
                    </label>
                    <input
                      type="text"
                      value={addSource}
                      onChange={(e) => setAddSource(e.target.value)}
                      placeholder="online / offline"
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 text-[13px] outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      Lead Stage
                    </label>
                    <select
                      value={addStage}
                      onChange={(e) => setAddStage(e.target.value as CrmLeadStage)}
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 text-[13px] bg-white outline-none focus:border-[#3b82f6]"
                    >
                      {CRM_LEAD_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                      Follow-up Date
                    </label>
                    <input
                      type="date"
                      value={addFollowup}
                      onChange={(e) => setAddFollowup(e.target.value)}
                      className="w-full h-9 border-[1.5px] border-[#e1e5eb] rounded-[7px] px-2.5 text-[13px] outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={addDesc}
                    onChange={(e) => setAddDesc(e.target.value)}
                    placeholder="Initial inquiry remarks..."
                    className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 py-2 text-[13px] outline-none focus:border-[#3b82f6]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#64748b] mb-1">
                    Special Requirement
                  </label>
                  <textarea
                    rows={2}
                    value={addSpecialReq}
                    onChange={(e) => setAddSpecialReq(e.target.value)}
                    placeholder="Optional tutor or timing preference..."
                    className="w-full border-[1.5px] border-[#e1e5eb] rounded-[7px] px-3 py-2 text-[13px] outline-none focus:border-[#3b82f6]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#edf0f4]">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="h-9 px-4 rounded-lg border-[1.5px] border-[#e1e5eb] bg-white text-[#64748b] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingNewLead}
                    className="h-9 px-5 rounded-lg bg-[#3b82f6] hover:bg-[#2563eb] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                  >
                    {savingNewLead ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>Save Lead</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[7px] border-[1.5px] border-[#e1e5eb] bg-white text-xs font-semibold text-[#64748b] hover:bg-[#f8fafc] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload CSV File</span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setCsvText(SAMPLE_CSV_DATA)}
                    className="text-xs font-semibold text-[#3b82f6] hover:underline cursor-pointer"
                  >
                    Load Sample CSV
                  </button>
                </div>

                <textarea
                  rows={6}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder="name,contact,city,std,location,school,description,source"
                  className="w-full font-mono text-xs border-[1.5px] border-[#e1e5eb] rounded-lg p-3 outline-none focus:border-[#3b82f6]"
                />

                <div className="flex items-center justify-between text-xs text-[#64748b]">
                  <span>
                    Detected <strong className="text-[#1a2332]">{parsedCsvPreview.length}</strong>{' '}
                    valid lead row(s)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAddModalOpen(false)}
                      className="h-9 px-4 rounded-lg border-[1.5px] border-[#e1e5eb] bg-white text-[#64748b] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={savingNewLead || parsedCsvPreview.length === 0}
                      onClick={handleBulkImportCsv}
                      className="h-9 px-5 rounded-lg bg-[#3b82f6] hover:bg-[#2563eb] text-white font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {savingNewLead ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>Import {parsedCsvPreview.length} Leads</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* === TOAST === */}
      <div
        className={`fixed bottom-6 right-6 px-5 py-3 rounded-[10px] text-[13px] font-medium text-white shadow-[0_10px_25px_-3px_rgba(0,0,0,0.18)] z-[60] flex items-center gap-2 transition-all duration-250 pointer-events-none ${
          toast.isError ? 'bg-[#ef4444]' : 'bg-[#1a2332]'
        } ${toast.visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`}
      >
        {toast.isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#10b981]" />
        )}
        <span>{toast.msg}</span>
      </div>
    </div>
  );
}
