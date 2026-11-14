import { ChangeEvent, FormEvent, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Filter,
  LayoutGrid,
  Loader2,
  LogOut,
  MessageSquare,
  PhoneCall,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import {
  bulkImportCrmLeads,
  createCrmLead,
  deleteLeadRecord,
  logLeadCallDisposition,
  subscribeToLeadActivities,
  subscribeToLeads,
  updateLeadRecord,
} from '../services/leadsService';
import {
  BLUEPRINT_CONSTRAINTS,
  COUNSELORS,
  CrmLeadCreateInput,
  LEAD_STATUSES,
  LeadActivityRecord,
  LeadRecord,
  LeadSource,
  LeadStatus,
} from '../types/crm';
import { QUICK_DISPOSITIONS, SAMPLE_CSV_DATA } from '../data/truelearnData';

interface LeadsCrmProps {
  user: User | null;
  authReady: boolean;
  onNavigatePublic: () => void;
}

type SegmentKey = 'all' | 'followup' | 'ai_missed' | 'offline' | 'online';

type SortField = 'id' | 'name' | 'city' | 'std' | 'location' | 'leadStatus' | 'counselor';
type SortDir = 'asc' | 'desc';

type FilterField =
  | 'name'
  | 'contact'
  | 'city'
  | 'std'
  | 'location'
  | 'school'
  | 'description'
  | 'leadStatus'
  | 'counselor'
  | 'source'
  | 'id';

type FilterConditionType =
  | 'contains'
  | 'equals'
  | 'starts_with'
  | 'not_equals'
  | 'is_empty'
  | 'is_not_empty';

interface FilterRule {
  id: string;
  field: FilterField;
  condition: FilterConditionType;
  value: string;
}

const SEGMENTS: { key: SegmentKey; label: string }[] = [
  { key: 'all', label: 'All Leads' },
  { key: 'followup', label: 'Follow-up' },
  { key: 'ai_missed', label: 'AI Missed' },
  { key: 'offline', label: 'Offline' },
  { key: 'online', label: 'Online' },
];

const LEAD_SOURCE_OPTIONS: { value: LeadSource; label: string }[] = [
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'ai_missed', label: 'AI Missed' },
];

const FILTER_FIELDS: { value: FilterField; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'contact', label: 'Contact' },
  { value: 'city', label: 'City' },
  { value: 'std', label: 'Std (Class)' },
  { value: 'location', label: 'Location' },
  { value: 'school', label: 'School' },
  { value: 'description', label: 'Tagging' },
  { value: 'leadStatus', label: 'Lead Status' },
  { value: 'counselor', label: 'Counselor' },
  { value: 'source', label: 'Source' },
  { value: 'id', label: 'Lead ID' },
];

const FILTER_CONDITIONS: {
  value: FilterConditionType;
  label: string;
  needsValue: boolean;
}[] = [
  { value: 'contains', label: 'contains', needsValue: true },
  { value: 'equals', label: 'equals', needsValue: true },
  { value: 'starts_with', label: 'starts with', needsValue: true },
  { value: 'not_equals', label: 'does not equal', needsValue: true },
  { value: 'is_empty', label: 'is empty', needsValue: false },
  { value: 'is_not_empty', label: 'is not empty', needsValue: false },
];

function formatSourceSuffix(source: LeadSource): string {
  switch (source) {
    case 'online':
      return '(online)';
    case 'offline':
      return '(offline)';
    case 'ai_missed':
      return '(AI missed)';
  }
}

function getStatusDisplay(status: LeadStatus): {
  shortCode: string;
  textClass: string;
  dotColor: string;
} {
  switch (status) {
    case 'Enrolled':
      return {
        shortCode: 'Enr',
        textClass: 'text-emerald-700 font-semibold',
        dotColor: 'text-emerald-600',
      };
    case 'Demo Booked':
      return {
        shortCode: 'Demo',
        textClass: 'text-blue-700 font-semibold',
        dotColor: 'text-blue-600',
      };
    case 'Follow-up':
      return {
        shortCode: 'FU',
        textClass: 'text-amber-700 font-medium',
        dotColor: 'text-amber-600',
      };
    case 'Callback':
      return {
        shortCode: 'C',
        textClass: 'text-sky-700 font-medium',
        dotColor: 'text-sky-600',
      };
    case 'New':
      return {
        shortCode: 'New',
        textClass: 'text-slate-900 font-semibold',
        dotColor: 'text-slate-700',
      };
    case 'Not Interested':
      return {
        shortCode: 'No',
        textClass: 'text-red-700 font-semibold',
        dotColor: 'text-red-600',
      };
    case 'Duplicate':
      return {
        shortCode: 'Dup',
        textClass: 'text-slate-500 font-medium',
        dotColor: 'text-slate-400',
      };
  }
}

function formatContactNumber(contact: string): string {
  const cleaned = contact.replace(/\s+/g, '');
  if (cleaned.startsWith('+91') && cleaned.length === 13) {
    return `+91 ${cleaned.slice(3, 8)} ${cleaned.slice(8)}`;
  }
  if (/^\d{10}$/.test(cleaned)) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return contact;
}

function formatFollowUp(value: string): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function getMinDateTimeLocal(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function isPastDateTime(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return false;
  const nowFloor = new Date();
  nowFloor.setSeconds(0, 0);
  return parsed.getTime() < nowFloor.getTime();
}

function shortLeadCode(id: string): string {
  return id.length > 6 ? id.slice(-6).toUpperCase() : id;
}

function escapeCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function normalizeSource(raw: string): LeadSource {
  const v = raw.trim().toLowerCase();
  if (v === 'offline' || v.includes('booth') || v.includes('campus')) return 'offline';
  if (v === 'ai_missed' || v.includes('missed') || v.includes('ai')) return 'ai_missed';
  return 'online';
}

function parseCsvLeads(text: string): CrmLeadCreateInput[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const firstCols = parseCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCols.includes('name') ||
    firstCols.includes('contact') ||
    firstCols.includes('phone');

  const headerMap: Record<string, number> = {};
  if (hasHeader) {
    firstCols.forEach((h, idx) => {
      headerMap[h] = idx;
    });
  }

  const startIndex = hasHeader ? 1 : 0;
  const parsed: CrmLeadCreateInput[] = [];

  for (let i = startIndex; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    const getCol = (names: string[], fallbackIdx: number) => {
      for (const n of names) {
        if (headerMap[n] !== undefined) {
          return (cols[headerMap[n]] || '').trim();
        }
      }
      return (cols[fallbackIdx] || '').trim();
    };

    const name = getCol(['name', 'student'], 0).slice(0, BLUEPRINT_CONSTRAINTS.name.max);
    const contact = getCol(['contact', 'phone', 'mobile'], 1).slice(
      0,
      BLUEPRINT_CONSTRAINTS.contact.max,
    );
    const city = (getCol(['city'], 2) || 'Other').slice(0, BLUEPRINT_CONSTRAINTS.city.max);
    const std = getCol(['std', 'class', 'standard'], 3).slice(0, BLUEPRINT_CONSTRAINTS.std.max);
    const location = getCol(['location', 'locality'], 4).slice(
      0,
      BLUEPRINT_CONSTRAINTS.location.max,
    );
    const school = getCol(['school'], 5).slice(0, BLUEPRINT_CONSTRAINTS.school.max);
    const source = normalizeSource(getCol(['source'], 6));
    const description = getCol(['tagging', 'description', 'notes'], 7).slice(
      0,
      BLUEPRINT_CONSTRAINTS.description.max,
    );
    const board = getCol(['board'], 8).slice(0, BLUEPRINT_CONSTRAINTS.board.max);

    if (
      name.length < BLUEPRINT_CONSTRAINTS.name.min ||
      contact.length < BLUEPRINT_CONSTRAINTS.contact.min ||
      !BLUEPRINT_CONSTRAINTS.contact.pattern.test(contact) ||
      !description
    ) {
      continue;
    }

    parsed.push({
      name,
      contact,
      source,
      city,
      std,
      board,
      location,
      school,
      description,
      leadStatus: 'New',
      counselor: 'Pintu Kumar Das',
      followUpDate: '',
    });
  }

  return parsed;
}

export function LeadsCrm({ user, authReady, onNavigatePublic }: LeadsCrmProps) {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Search, Segment, Filter state (exact leads-crm.ai.studio behavior)
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeSegment, setActiveSegment] = useState<SegmentKey>('all');

  const [filterField, setFilterField] = useState<FilterField | ''>('');
  const [filterCondition, setFilterCondition] = useState<FilterConditionType>('contains');
  const [filterValue, setFilterValue] = useState('');
  const [draftFilters, setDraftFilters] = useState<FilterRule[]>([]);
  const [appliedFilters, setAppliedFilters] = useState<FilterRule[]>([]);

  // Sort, Pagination, Selection
  const [sortBy, setSortBy] = useState<SortField>('id');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Bulk toolbar state
  const [bulkCounselor, setBulkCounselor] = useState('');
  const [bulkStatus, setBulkStatus] = useState('');
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Slide-over Drawer state
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [activities, setActivities] = useState<LeadActivityRecord[]>([]);
  const [drawerForm, setDrawerForm] = useState({
    name: '',
    contact: '',
    source: 'online' as LeadSource,
    city: '',
    std: '',
    location: '',
    school: '',
    description: '',
    counselor: 'Pintu Kumar Das',
    leadStatus: 'New' as LeadStatus,
    followUpDate: '',
  });
  const [callNote, setCallNote] = useState('');
  const [callOutcomeStatus, setCallOutcomeStatus] = useState<LeadStatus>('Follow-up');
  const [callCounselor, setCallCounselor] = useState('Pintu Kumar Das');
  const [callFollowUpAt, setCallFollowUpAt] = useState('');
  const [callError, setCallError] = useState('');
  const [drawerError, setDrawerError] = useState('');
  const [savingDrawer, setSavingDrawer] = useState(false);
  const [loggingCall, setLoggingCall] = useState(false);
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [confirmDrawerDelete, setConfirmDrawerDelete] = useState(false);

  // Add Leads Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTab, setAddTab] = useState<'single' | 'bulk'>('single');
  const [addError, setAddError] = useState('');
  const [savingNewLead, setSavingNewLead] = useState(false);
  const [singleForm, setSingleForm] = useState({
    name: '',
    contact: '+91',
    source: 'online' as LeadSource,
    city: 'Other',
    std: '',
    location: '',
    school: '',
    description: '',
    leadStatus: 'New' as LeadStatus,
    counselor: 'Pintu Kumar Das',
    followUpDate: '',
  });
  const [csvText, setCsvText] = useState('');

  // Bottom-right Toast
  const [toast, setToast] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  // Debounce search input (180ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // `/` keyboard shortcut to focus search
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close drawer on Escape
  const selectedLead = useMemo(
    () => leads.find((item) => item.id === selectedLeadId) || null,
    [leads, selectedLeadId],
  );

  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape' && selectedLeadId) {
        setSelectedLeadId(null);
      }
    }
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [selectedLeadId]);

  // Sync drawer form when selecting a lead
  useEffect(() => {
    if (selectedLead) {
      setDrawerForm({
        name: selectedLead.name,
        contact: selectedLead.contact,
        source: selectedLead.source,
        city: selectedLead.city,
        std: selectedLead.std,
        location: selectedLead.location,
        school: selectedLead.school,
        description: selectedLead.description || '',
        counselor: selectedLead.counselor || 'Unassigned',
        leadStatus: selectedLead.leadStatus,
        followUpDate: selectedLead.followUpDate || '',
      });
      setCallOutcomeStatus(selectedLead.leadStatus === 'New' ? 'Callback' : selectedLead.leadStatus);
      setCallCounselor(
        selectedLead.counselor && selectedLead.counselor !== 'Unassigned'
          ? selectedLead.counselor
          : 'Pintu Kumar Das',
      );
      setCallFollowUpAt(selectedLead.followUpDate || '');
      setCallNote('');
      setCallError('');
      setDrawerError('');
      setConfirmDrawerDelete(false);
    }
  }, [selectedLead]);

  // Subscribe to Firestore leads
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setLeads([]);
      setLoading(false);
      setPermissionDenied(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    setPermissionDenied(false);
    const unsubscribe = subscribeToLeads(
      (items) => {
        setLeads(items);
        setLoading(false);
        setPermissionDenied(false);
      },
      (err) => {
        setLoading(false);
        if (err.message.toLowerCase().includes('permission')) {
          setPermissionDenied(true);
        } else {
          setLoadError('Unable to load leads. Please check your connection and try again.');
        }
      },
    );
    return () => unsubscribe();
  }, [authReady, user]);

  // Subscribe to Call & Disposition History for selected lead
  useEffect(() => {
    if (!selectedLeadId || !user || permissionDenied) {
      setActivities([]);
      return;
    }
    const unsubscribe = subscribeToLeadActivities(selectedLeadId, (items) => {
      setActivities(items);
    });
    return () => unsubscribe();
  }, [selectedLeadId, user, permissionDenied]);

  const counts = useMemo(() => {
    return {
      all: leads.length,
      followup: leads.filter(
        (l) => l.leadStatus === 'Follow-up' || l.leadStatus === 'Callback',
      ).length,
      ai_missed: leads.filter((l) => l.source === 'ai_missed').length,
      offline: leads.filter((l) => l.source === 'offline').length,
      online: leads.filter((l) => l.source === 'online').length,
    };
  }, [leads]);

  const filteredAndSortedLeads = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    const filtered = leads.filter((lead) => {
      if (activeSegment === 'followup') {
        if (lead.leadStatus !== 'Follow-up' && lead.leadStatus !== 'Callback') return false;
      } else if (activeSegment === 'ai_missed') {
        if (lead.source !== 'ai_missed') return false;
      } else if (activeSegment === 'offline') {
        if (lead.source !== 'offline') return false;
      } else if (activeSegment === 'online') {
        if (lead.source !== 'online') return false;
      }

      for (const rule of appliedFilters) {
        const raw = String(lead[rule.field] ?? '').toLowerCase();
        const target = rule.value.trim().toLowerCase();
        if (rule.condition === 'is_empty' && raw.trim() !== '') return false;
        if (rule.condition === 'is_not_empty' && raw.trim() === '') return false;
        if (rule.condition === 'contains' && target && !raw.includes(target)) return false;
        if (rule.condition === 'equals' && target && raw !== target) return false;
        if (rule.condition === 'starts_with' && target && !raw.startsWith(target)) return false;
        if (rule.condition === 'not_equals' && target && raw === target) return false;
      }

      if (!q) return true;
      const haystack = [
        lead.id,
        shortLeadCode(lead.id),
        lead.name,
        lead.contact,
        lead.city,
        lead.std,
        lead.school,
        lead.location,
        lead.description,
        lead.counselor,
        lead.leadStatus,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortBy === 'id') {
      // Firestore returns createdAt desc by default; flip only if asc requested
      return sortDir === 'desc' ? filtered : [...filtered].reverse();
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === 'std') {
        const numA = Number.parseInt(a.std.replace(/\D/g, ''), 10) || 0;
        const numB = Number.parseInt(b.std.replace(/\D/g, ''), 10) || 0;
        if (numA !== numB) {
          return sortDir === 'asc' ? numA - numB : numB - numA;
        }
      }
      const valA = String(a[sortBy] ?? '').toLowerCase();
      const valB = String(b[sortBy] ?? '').toLowerCase();
      const cmp = valA.localeCompare(valB);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [leads, activeSegment, appliedFilters, debouncedSearch, sortBy, sortDir]);

  const total = filteredAndSortedLeads.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageLeads = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSortedLeads.slice(start, start + pageSize);
  }, [filteredAndSortedLeads, safePage, pageSize]);

  const parsedCsvPreview = useMemo(() => parseCsvLeads(csvText), [csvText]);

  const selectedConditionMeta = FILTER_CONDITIONS.find((c) => c.value === filterCondition);
  const conditionNeedsValue = !selectedConditionMeta || selectedConditionMeta.needsValue;
  const canBuildFilterRule =
    filterField !== '' && (!conditionNeedsValue || filterValue.trim() !== '');

  function buildFilterRule(): FilterRule | null {
    if (!canBuildFilterRule || !filterField) return null;
    return {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      field: filterField,
      condition: filterCondition,
      value: conditionNeedsValue ? filterValue.trim() : '',
    };
  }

  function handleAddFilterRule() {
    const rule = buildFilterRule();
    if (!rule) return;
    setDraftFilters((prev) => [...prev, rule]);
    setFilterField('');
    setFilterCondition('contains');
    setFilterValue('');
  }

  function handleApplyFilters() {
    const rule = buildFilterRule();
    const next = rule ? [...draftFilters, rule] : [...draftFilters];
    if (rule) {
      setDraftFilters(next);
      setFilterField('');
      setFilterCondition('contains');
      setFilterValue('');
    }
    setAppliedFilters(next);
    setPage(1);
    setSelectedIds([]);
  }

  function handleRemoveDraftFilter(id: string) {
    const next = draftFilters.filter((r) => r.id !== id);
    setDraftFilters(next);
    setAppliedFilters(next);
    setPage(1);
    setSelectedIds([]);
  }

  function handleClearAllFilters() {
    setDraftFilters([]);
    setAppliedFilters([]);
    setFilterField('');
    setFilterCondition('contains');
    setFilterValue('');
    setPage(1);
    setSelectedIds([]);
  }

  function handleResetAll() {
    setSearchInput('');
    setDebouncedSearch('');
    setActiveSegment('all');
    handleClearAllFilters();
  }

  function handleSortChange(field: SortField) {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir(field === 'id' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  function renderSortIcon(field: SortField) {
    if (sortBy === field) {
      return sortDir === 'asc' ? (
        <ArrowUp className="w-3 h-3 text-blue-600" />
      ) : (
        <ArrowDown className="w-3 h-3 text-blue-600" />
      );
    }
    return <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-500" />;
  }

  function handleToggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleToggleSelectAll() {
    const allPageSelected =
      pageLeads.length > 0 && pageLeads.every((item) => selectedIds.includes(item.id));
    if (allPageSelected) {
      const pageSet = new Set(pageLeads.map((item) => item.id));
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...pageLeads.map((item) => item.id)]);
      setSelectedIds(Array.from(merged));
    }
  }

  async function handleCopyContact(e: MouseEvent, id: string, contact: string) {
    e.stopPropagation();
    try {
      await navigator.clipboard?.writeText(contact);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard blocked
    }
  }

  async function handleQuickStatusChange(lead: LeadRecord, nextStatus: LeadStatus) {
    if (!user?.email || lead.leadStatus === nextStatus) return;
    await updateLeadRecord(lead.id, { leadStatus: nextStatus }, user.email, {
      action: `Status updated to ${nextStatus}`,
      remark: `Changed status from ${lead.leadStatus} to ${nextStatus}`,
      statusAfter: nextStatus,
      counselor: lead.counselor || 'Unassigned',
    });
    showToast(`Lead #${shortLeadCode(lead.id)} updated`);
  }

  async function handleDeleteLead(id: string) {
    await deleteLeadRecord(id);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    if (selectedLeadId === id) {
      setSelectedLeadId(null);
    }
    showToast(`Lead #${shortLeadCode(id)} removed.`);
  }

  async function handleBulkUpdate(updates: Partial<CrmLeadCreateInput>) {
    if (!user?.email || selectedIds.length === 0) return;
    for (const id of selectedIds) {
      const target = leads.find((l) => l.id === id);
      await updateLeadRecord(id, updates, user.email, {
        action: updates.counselor
          ? `Assigned counselor: ${updates.counselor}`
          : `Status updated to ${updates.leadStatus || ''}`,
        remark: 'Bulk update from Leads CRM',
        statusAfter: (updates.leadStatus || target?.leadStatus || 'New') as LeadStatus,
        counselor: updates.counselor || target?.counselor || 'Unassigned',
      });
    }
    const count = selectedIds.length;
    setSelectedIds([]);
    showToast(`Updated ${count} selected lead(s).`);
  }

  async function handleBulkDelete() {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    for (const id of selectedIds) {
      await deleteLeadRecord(id);
    }
    setSelectedIds([]);
    setConfirmBulkDelete(false);
    showToast(`Deleted ${count} lead(s).`);
  }

  async function handleLogCallSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedLead || !user?.email) return;
    setCallError('');
    const trimmed = callNote.trim();
    if (!trimmed) {
      setCallError('Disposition / Tagging is mandatory.');
      return;
    }
    if (callFollowUpAt && isPastDateTime(callFollowUpAt)) {
      setCallError('Before current date & time is not allowed. Select a future follow-up date and time.');
      return;
    }
    setLoggingCall(true);
    const formattedNote = trimmed.includes(`-${callCounselor}`)
      ? trimmed
      : `${trimmed}-${callCounselor}`;
    try {
      await logLeadCallDisposition(selectedLead.id, {
        remark: formattedNote.slice(0, BLUEPRINT_CONSTRAINTS.remark.max),
        statusAfter: callOutcomeStatus,
        counselor: callCounselor,
        followUpDate: callFollowUpAt,
        actorEmail: user.email,
      });
      setCallNote('');
      showToast(`Call logged for #${shortLeadCode(selectedLead.id)}`);
    } finally {
      setLoggingCall(false);
    }
  }

  async function handleDrawerSaveChanges(e: FormEvent) {
    e.preventDefault();
    if (!selectedLead || !user?.email) return;
    setDrawerError('');
    const trimmedTagging = drawerForm.description.trim();
    if (!trimmedTagging) {
      setDrawerError('Tagging / Disposition is mandatory.');
      return;
    }
    if (
      drawerForm.followUpDate &&
      drawerForm.followUpDate !== selectedLead.followUpDate &&
      isPastDateTime(drawerForm.followUpDate)
    ) {
      setDrawerError('Before current date & time is not allowed for Scheduled Follow-up.');
      return;
    }
    setSavingDrawer(true);
    try {
      await updateLeadRecord(
        selectedLead.id,
        {
          name: drawerForm.name,
          contact: drawerForm.contact,
          source: drawerForm.source,
          city: drawerForm.city || 'Other',
          std: drawerForm.std,
          location: drawerForm.location,
          school: drawerForm.school,
          description: trimmedTagging,
          counselor: drawerForm.counselor,
          leadStatus: drawerForm.leadStatus,
          followUpDate: drawerForm.followUpDate,
        },
        user.email,
        {
          action: 'Lead details updated',
          remark: `Updated lead profile (${drawerForm.leadStatus})`,
          statusAfter: drawerForm.leadStatus,
          counselor: drawerForm.counselor,
        },
      );
      showToast(`Lead #${shortLeadCode(selectedLead.id)} updated`);
    } finally {
      setSavingDrawer(false);
    }
  }

  async function handleCreateSingleLead(e: FormEvent) {
    e.preventDefault();
    setAddError('');
    const name = singleForm.name.trim();
    const contact = singleForm.contact.trim();
    const tagging = singleForm.description.trim();

    if (name.length < BLUEPRINT_CONSTRAINTS.name.min || !contact) {
      setAddError('Student/Parent name and contact number are required.');
      return;
    }
    if (
      contact.length < BLUEPRINT_CONSTRAINTS.contact.min ||
      !BLUEPRINT_CONSTRAINTS.contact.pattern.test(contact)
    ) {
      setAddError('Please enter a valid contact number (7–24 digits).');
      return;
    }
    if (!tagging) {
      setAddError('Tagging / Disposition is mandatory.');
      return;
    }
    if (singleForm.followUpDate && isPastDateTime(singleForm.followUpDate)) {
      setAddError('Before current date & time is not allowed for Follow-up At.');
      return;
    }

    setSavingNewLead(true);
    try {
      const { leadId } = await createCrmLead({
        name,
        contact,
        source: singleForm.source,
        city: singleForm.city.trim() || 'Other',
        std: singleForm.std.trim(),
        board: '',
        location: singleForm.location.trim(),
        school: singleForm.school.trim(),
        description: tagging,
        leadStatus: singleForm.leadStatus,
        counselor: singleForm.counselor,
        followUpDate: singleForm.followUpDate.trim(),
      });
      setSingleForm({
        name: '',
        contact: '+91',
        source: 'online',
        city: 'Other',
        std: '',
        location: '',
        school: '',
        description: '',
        leadStatus: 'New',
        counselor: 'Pintu Kumar Das',
        followUpDate: '',
      });
      setAddModalOpen(false);
      showToast(`Lead #${shortLeadCode(leadId)} (${name}) added.`);
    } catch {
      setAddError('Could not save lead. Please try again.');
    } finally {
      setSavingNewLead(false);
    }
  }

  async function handleBulkImportCsv() {
    setAddError('');
    if (parsedCsvPreview.length === 0) {
      setAddError('No valid rows found. Ensure each line includes Name, Contact, and Tagging.');
      return;
    }
    setSavingNewLead(true);
    try {
      const imported = await bulkImportCrmLeads(parsedCsvPreview);
      setCsvText('');
      setAddModalOpen(false);
      showToast(`Imported ${imported} lead(s) successfully.`);
    } catch {
      setAddError('Failed to import leads.');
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

  function handleExportCsv() {
    const headers = [
      'ID',
      'Name',
      'Contact',
      'City',
      'Std',
      'Location',
      'Tagging',
      'Lead Status',
      'Counselor',
      'School',
      'Follow-up',
      'Source',
    ];
    const rows = filteredAndSortedLeads.map((l) => [
      shortLeadCode(l.id),
      l.name,
      l.contact,
      l.city,
      l.std,
      l.location,
      l.description,
      l.leadStatus,
      l.counselor,
      l.school,
      l.followUpDate,
      l.source,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leads-crm-export.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('CSV exported.');
  }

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

  async function handleSignOut() {
    setSelectedLeadId(null);
    await signOut(auth);
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-7 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-slate-900">
                Leads CRM
              </span>
            </div>
            <button
              type="button"
              onClick={onNavigatePublic}
              className="text-xs text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              TrueLearn Website
            </button>
          </div>

          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 mb-2">
            Counselor & Admin Sign-In
          </h1>
          <p className="text-xs text-slate-600 mb-6 leading-relaxed">
            Sign in with your authorized Google account to access the Leads CRM pipeline, call
            disposition logs, and live student inquiries from TrueLearn.
          </p>

          {authError && (
            <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full h-10 px-4 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {signingIn ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  if (permissionDenied) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center px-6 py-12">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg p-7 shadow-xs">
          <h1 className="font-display text-lg font-bold text-slate-900 mb-2">
            Counselor access required
          </h1>
          <p className="text-xs text-slate-600 mb-5 leading-relaxed">
            Signed in as <span className="font-semibold text-slate-900">{user.email}</span>.
            This account does not currently have Leads CRM admin permissions.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="h-9 px-4 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Switch Account
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-9 px-4 bg-white border border-slate-200 text-slate-700 text-xs font-medium rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onNavigatePublic}
              className="h-9 px-3 text-slate-600 text-xs font-medium hover:text-slate-900 cursor-pointer"
            >
              TrueLearn Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const startItem = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, total);
  const allPageSelected =
    pageLeads.length > 0 && pageLeads.every((item) => selectedIds.includes(item.id));
  const hasActiveFilters =
    debouncedSearch.trim() !== '' || activeSegment !== 'all' || appliedFilters.length > 0;

  const whatsAppTemplate = selectedLead
    ? `Hello ${selectedLead.name}, this is ${callCounselor} from TrueLearn Academic Counseling regarding Class ${selectedLead.std || 'study'} mentorship. Let us know a convenient time to connect!`
    : '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Exact leads-crm.ai.studio Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 flex-1 min-w-0">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Leads CRM
              </h1>
            </div>

            <div className="relative flex-1 max-w-2xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, contact, city, school, location, ID, or tagging..."
                aria-label="Search leads"
                className="w-full h-9 pl-9 pr-14 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-colors"
              />
              {searchInput ? (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-mono text-slate-400 bg-white border border-slate-200 rounded absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  /
                </kbd>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <span className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
              {total === counts.all
                ? `${counts.all.toLocaleString('en-IN')} leads`
                : `${total.toLocaleString('en-IN')} of ${counts.all.toLocaleString('en-IN')} leads`}
            </span>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onNavigatePublic}
                className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                <span>TrueLearn Site</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAddError('');
                  setAddModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Leads</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                title={`Signed in as ${user.email}`}
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-medium text-slate-500 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Exact Segment Tabs + Inline Multi-Condition Filter Bar */}
      <section className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div
            role="tablist"
            aria-label="Lead segment filter"
            className="flex items-center gap-1 overflow-x-auto pb-0.5 xl:pb-0"
          >
            {SEGMENTS.map((seg) => {
              const active = activeSegment === seg.key;
              const count = counts[seg.key];
              return (
                <button
                  key={seg.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveSegment(seg.key);
                    setPage(1);
                    setSelectedIds([]);
                  }}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span>{seg.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 tracking-wide mr-1 whitespace-nowrap shrink-0">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Filter</span>
            </div>

            <select
              value={filterField}
              onChange={(e) => setFilterField(e.target.value as FilterField | '')}
              aria-label="Filter field"
              className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:bg-white focus:border-blue-500"
            >
              <option value="">Field...</option>
              {FILTER_FIELDS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            <select
              value={filterCondition}
              onChange={(e) => setFilterCondition(e.target.value as FilterConditionType)}
              aria-label="Filter condition"
              className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:bg-white focus:border-blue-500"
            >
              <option value="">Condition...</option>
              {FILTER_CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={filterValue}
              disabled={!conditionNeedsValue}
              onChange={(e) => setFilterValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canBuildFilterRule) {
                  e.preventDefault();
                  handleApplyFilters();
                }
              }}
              placeholder={conditionNeedsValue ? 'Value...' : 'No value needed'}
              aria-label="Filter value"
              className="h-8 w-36 sm:w-44 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />

            <button
              type="button"
              onClick={handleAddFilterRule}
              disabled={!canBuildFilterRule}
              className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Filter</span>
            </button>

            <button
              type="button"
              onClick={handleApplyFilters}
              disabled={
                draftFilters.length === 0 && !canBuildFilterRule && appliedFilters.length === 0
              }
              className="inline-flex items-center gap-1 h-8 px-3 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>
          </div>
        </div>

        {draftFilters.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Active rules:</span>
            {draftFilters.map((rule, idx) => {
              const isApplied = appliedFilters.some((r) => r.id === rule.id);
              const fieldLabel =
                FILTER_FIELDS.find((f) => f.value === rule.field)?.label || rule.field;
              const condLabel =
                FILTER_CONDITIONS.find((c) => c.value === rule.condition)?.label || rule.condition;
              return (
                <div
                  key={rule.id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs ${
                    isApplied
                      ? 'bg-blue-50/70 border-blue-200 text-slate-800'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {idx > 0 && <span className="text-slate-400 font-medium mr-0.5">AND</span>}
                  <span className="font-semibold text-slate-900">{fieldLabel}</span>
                  <span className="text-slate-500">{condLabel}</span>
                  {rule.value && <span className="font-mono text-blue-700">“{rule.value}”</span>}
                  {!isApplied && (
                    <span className="text-[11px] text-amber-700 font-medium ml-1">(pending)</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveDraftFilter(rule.id)}
                    aria-label={`Remove ${fieldLabel} filter`}
                    className="ml-0.5 text-slate-400 hover:text-slate-800 p-0.5 rounded cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleClearAllFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 px-2 py-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear all</span>
            </button>
          </div>
        )}
      </section>

      {/* Main High-Density Table Workspace */}
      <main className="flex-1 p-4 sm:p-5 max-w-full">
        {loadError && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-md flex items-center justify-between text-xs text-red-700">
            <span>{loadError}</span>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          {/* Bulk Actions / Horizontal Scroll Toolbar */}
          <div className="px-4 py-2 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 min-h-[42px]">
            {selectedIds.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="font-semibold text-slate-900 font-mono tabular-nums">
                  {selectedIds.length} selected
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  |
                </span>
                <div className="flex items-center gap-1.5">
                  <select
                    value={bulkCounselor}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) {
                        setBulkCounselor('');
                        void handleBulkUpdate({ counselor: val });
                      }
                    }}
                    aria-label="Bulk assign counselor"
                    className="h-7 px-2 text-xs bg-white border border-slate-200 rounded text-slate-700 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Assign counselor...</option>
                    {COUNSELORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={bulkStatus}
                    onChange={(e) => {
                      const val = e.target.value as LeadStatus | '';
                      if (val) {
                        setBulkStatus('');
                        void handleBulkUpdate({ leadStatus: val });
                      }
                    }}
                    aria-label="Bulk update status"
                    className="h-7 px-2 text-xs bg-white border border-slate-200 rounded text-slate-700 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Set lead status...</option>
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {confirmBulkDelete ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleBulkDelete()}
                      className="h-7 px-2.5 text-xs font-semibold text-white bg-red-600 rounded hover:bg-red-700 transition-colors cursor-pointer"
                    >
                      Confirm delete ({selectedIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(false)}
                      className="h-7 px-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDelete(true)}
                    className="inline-flex items-center gap-1 h-7 px-2.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ArrowLeftRight className="w-3.5 h-3.5 text-slate-400" />
                <span>Horizontal scroll</span>
              </div>
            )}

            <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums ml-auto">
              <span>
                Showing <strong className="font-medium text-slate-800">{startItem}–{endItem}</strong> of{' '}
                <strong className="font-medium text-slate-800">{total}</strong>
              </span>
            </div>
          </div>

          {/* 13-Column Sticky-Left Spreadsheet Table */}
          <div className="overflow-x-auto crm-scroll">
            <table className="w-full border-collapse text-left min-w-[1280px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold tracking-wider text-slate-500">
                  <th className="w-10 px-3 py-2.5 text-center md:sticky md:left-0 md:bg-slate-50 md:z-10">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={handleToggleSelectAll}
                      aria-label="Select all visible leads"
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="w-24 px-3 py-2.5 md:sticky md:left-10 md:bg-slate-50 md:z-10">
                    <button
                      type="button"
                      onClick={() => handleSortChange('id')}
                      className="group inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 cursor-pointer"
                    >
                      <span>ID</span>
                      {renderSortIcon('id')}
                    </button>
                  </th>
                  <th className="w-56 px-3 py-2.5 md:sticky md:left-[136px] md:bg-slate-50 md:z-10 md:shadow-[1px_0_0_0_#e2e8f0]">
                    <button
                      type="button"
                      onClick={() => handleSortChange('name')}
                      className="group inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 cursor-pointer"
                    >
                      <span>NAME</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="w-44 px-3 py-2.5 uppercase">CONTACT</th>
                  <th className="w-28 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSortChange('city')}
                      className="group inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 cursor-pointer"
                    >
                      <span>CITY</span>
                      {renderSortIcon('city')}
                    </button>
                  </th>
                  <th className="w-20 px-3 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => handleSortChange('std')}
                      className="group inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 cursor-pointer"
                    >
                      <span>STD</span>
                      {renderSortIcon('std')}
                    </button>
                  </th>
                  <th className="w-36 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSortChange('location')}
                      className="group inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 cursor-pointer"
                    >
                      <span>LOCATION</span>
                      {renderSortIcon('location')}
                    </button>
                  </th>
                  <th className="min-w-[290px] px-3 py-2.5 uppercase">TAGGING</th>
                  <th className="w-40 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSortChange('leadStatus')}
                      className="group inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 cursor-pointer"
                    >
                      <span>LEAD STATUS</span>
                      {renderSortIcon('leadStatus')}
                    </button>
                  </th>
                  <th className="w-28 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSortChange('counselor')}
                      className="group inline-flex items-center gap-1 font-semibold uppercase hover:text-slate-900 cursor-pointer"
                    >
                      <span>COUNSELOR</span>
                      {renderSortIcon('counselor')}
                    </button>
                  </th>
                  <th className="w-48 px-3 py-2.5 uppercase">SCHOOL</th>
                  <th className="w-40 px-3 py-2.5 uppercase">FOLLOW-UP</th>
                  <th className="w-28 px-3 py-2.5 text-right uppercase">ACTIONS</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-[13px] text-slate-700">
                {loading ? (
                  Array.from({ length: 8 }).map((_, idx) => (
                    <tr key={`skeleton-${idx}`} className="h-11">
                      <td className="px-3 py-2.5">
                        <div className="w-3.5 h-3.5 bg-slate-100 rounded mx-auto animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-14 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-36 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-28 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-16 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-6 h-4 bg-slate-100 rounded mx-auto animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-24 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-56 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-24 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-16 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-32 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-24 h-4 bg-slate-100 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="w-14 h-4 bg-slate-100 rounded ml-auto animate-pulse" />
                      </td>
                    </tr>
                  ))
                ) : pageLeads.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="px-6 py-16 text-center">
                      <div className="max-w-md mx-auto">
                        <p className="font-display text-base font-semibold text-slate-900">
                          No matching leads found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {hasActiveFilters
                            ? 'Try adjusting your search query, segment tab, or filter conditions.'
                            : 'Get started by adding your first student or counseling lead.'}
                        </p>
                        <div className="mt-4 flex items-center justify-center gap-2.5">
                          {hasActiveFilters && (
                            <button
                              type="button"
                              onClick={handleResetAll}
                              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reset Filters</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setAddModalOpen(true)}
                            className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Leads</span>
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageLeads.map((lead) => {
                    const checked = selectedIds.includes(lead.id);
                    const statusMeta = getStatusDisplay(lead.leadStatus);
                    const shortCode = shortLeadCode(lead.id);
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedLeadId(lead.id)}
                        className={`group h-11 cursor-pointer transition-colors ${
                          checked ? 'bg-blue-50/60 hover:bg-blue-50' : 'bg-white hover:bg-slate-50/90'
                        }`}
                      >
                        <td
                          className={`px-3 py-2 text-center md:sticky md:left-0 md:z-10 ${
                            checked ? 'md:bg-blue-50/95' : 'md:bg-white md:group-hover:bg-slate-50'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleSelect(lead.id)}
                            aria-label={`Select lead #${shortCode}`}
                            className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>

                        <td
                          className={`px-3 py-2 font-mono text-xs font-medium text-slate-500 md:sticky md:left-10 md:z-10 ${
                            checked ? 'md:bg-blue-50/95' : 'md:bg-white md:group-hover:bg-slate-50'
                          }`}
                        >
                          #{shortCode}
                        </td>

                        <td
                          className={`px-3 py-2 md:sticky md:left-[136px] md:z-10 md:shadow-[1px_0_0_0_#f1f5f9] ${
                            checked ? 'md:bg-blue-50/95' : 'md:bg-white md:group-hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-baseline gap-1 max-w-[205px] truncate">
                            <span className="font-medium text-slate-900 truncate">{lead.name}</span>
                            <span className="text-xs text-slate-400 shrink-0">
                              {formatSourceSuffix(lead.source)}
                            </span>
                          </div>
                        </td>

                        <td
                          className="px-3 py-2 font-mono text-xs text-slate-600 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <span>{formatContactNumber(lead.contact)}</span>
                            <button
                              type="button"
                              onClick={(e) => void handleCopyContact(e, lead.id, lead.contact)}
                              title="Copy contact number"
                              aria-label={`Copy ${lead.contact}`}
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-blue-600 rounded transition-opacity cursor-pointer"
                            >
                              {copiedId === lead.id ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        </td>

                        <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                          {lead.city || 'Other'}
                        </td>

                        <td className="px-3 py-2 text-center font-mono text-xs text-slate-700 tabular-nums">
                          {lead.std ? lead.std.replace(/^Class\s+/i, '') : '—'}
                        </td>

                        <td className="px-3 py-2 text-slate-600 whitespace-nowrap max-w-[140px] truncate">
                          {lead.location || '—'}
                        </td>

                        <td className="px-3 py-2 text-slate-700 max-w-[320px]">
                          <div className="truncate" title={lead.description}>
                            {lead.description || (
                              <span className="text-slate-400">No tagging notes yet</span>
                            )}
                          </div>
                        </td>

                        <td
                          className="px-3 py-2 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className={`font-mono text-xs w-9 shrink-0 ${statusMeta.dotColor}`}>
                              {statusMeta.shortCode}
                            </span>
                            <select
                              value={lead.leadStatus}
                              onChange={(e) =>
                                void handleQuickStatusChange(lead, e.target.value as LeadStatus)
                              }
                              aria-label={`Lead status for ${lead.name}`}
                              className={`text-xs bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-500 focus:bg-white rounded px-1 py-0.5 cursor-pointer focus:outline-none ${statusMeta.textClass}`}
                            >
                              {LEAD_STATUSES.map((s) => (
                                <option key={s} value={s} className="text-slate-900 font-normal">
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>

                        <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                          {lead.counselor || 'Unassigned'}
                        </td>

                        <td
                          className="px-3 py-2 text-slate-600 max-w-[180px] truncate"
                          title={lead.school}
                        >
                          {lead.school || '—'}
                        </td>

                        <td className="px-3 py-2 font-mono text-xs text-slate-500 whitespace-nowrap">
                          {formatFollowUp(lead.followUpDate)}
                        </td>

                        <td
                          className="px-3 py-2 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedLeadId(lead.id)}
                              title="Log call & view details"
                              aria-label={`Log call for ${lead.name}`}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteLead(lead.id)}
                              title="Delete lead"
                              aria-label={`Delete ${lead.name}`}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

          {/* Exact Pagination Footer */}
          <div className="px-4 py-2.5 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="h-7 px-2 bg-white border border-slate-200 rounded text-xs text-slate-700 focus:outline-none focus:border-blue-500"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-center gap-2 tabular-nums">
              <span className="text-slate-500 mr-1">
                Page <strong className="font-semibold text-slate-800">{safePage}</strong> of{' '}
                <strong className="font-semibold text-slate-800">{totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
                aria-label="Previous page"
                className="inline-flex items-center gap-1 h-7 px-2.5 bg-white border border-slate-200 rounded text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
                aria-label="Next page"
                className="inline-flex items-center gap-1 h-7 px-2.5 bg-white border border-slate-200 rounded text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Exact Slide-Over Lead Detail & Call Disposition Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/35 transition-opacity"
            onClick={() => setSelectedLeadId(null)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`Lead details for ${selectedLead.name}`}
            className="relative z-10 w-full max-w-xl bg-white h-full border-l border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-white">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-700">
                    #{shortLeadCode(selectedLead.id)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatSourceSuffix(selectedLead.source).replace(/[()]/g, '')}</span>
                  <span aria-hidden="true">·</span>
                  <span className={getStatusDisplay(selectedLead.leadStatus).textClass}>
                    {getStatusDisplay(selectedLead.leadStatus).shortCode} · {selectedLead.leadStatus}
                  </span>
                </div>
                <h2 className="mt-1 font-display text-lg font-bold text-slate-900 truncate">
                  {selectedLead.name}
                </h2>
                <div className="mt-0.5 flex items-center gap-3 text-xs font-mono text-slate-600">
                  <span>{formatContactNumber(selectedLead.contact)}</span>
                  {selectedLead.location && (
                    <>
                      <span className="text-slate-300" aria-hidden="true">
                        |
                      </span>
                      <span className="font-sans text-slate-500">{selectedLead.location}</span>
                    </>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                aria-label="Close lead details"
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto crm-scroll p-6 space-y-8">
              {/* Section 1: Log Call & Disposition */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-blue-600" />
                    <span>Log Call & Disposition</span>
                  </h3>
                  <span className="text-xs text-slate-500">Updates tagging &amp; timeline</span>
                </div>

                <div className="mb-3 flex flex-wrap gap-1.5">
                  {QUICK_DISPOSITIONS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => {
                        setCallNote(chip.text);
                        setCallOutcomeStatus(chip.suggestedStatus);
                        setCallError('');
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 hover:border-slate-300 transition-colors cursor-pointer"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={(e) => void handleLogCallSubmit(e)} className="space-y-3">
                  {callError && (
                    <div className="px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded">
                      {callError}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Disposition / Tagging *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={callNote}
                      onChange={(e) => {
                        setCallNote(e.target.value);
                        if (callError) setCallError('');
                      }}
                      placeholder="Enter mandatory disposition / tagging note (e.g. details explained, two students, followup)..."
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Outcome Status
                      </label>
                      <select
                        value={callOutcomeStatus}
                        onChange={(e) => setCallOutcomeStatus(e.target.value as LeadStatus)}
                        className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Counselor
                      </label>
                      <select
                        value={callCounselor}
                        onChange={(e) => setCallCounselor(e.target.value)}
                        className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
                      >
                        {COUNSELORS.filter((c) => c !== 'Unassigned').map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Follow-up At
                      </label>
                      <input
                        type="datetime-local"
                        min={getMinDateTimeLocal()}
                        value={callFollowUpAt}
                        onChange={(e) => {
                          setCallFollowUpAt(e.target.value);
                          if (callError) setCallError('');
                        }}
                        className="w-full h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loggingCall}
                      className="inline-flex items-center gap-1.5 h-8 px-3.5 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{loggingCall ? 'Logging...' : 'Log Call Note'}</span>
                    </button>
                  </div>
                </form>
              </section>

              <hr className="border-slate-200" />

              {/* Section 2: WhatsApp Follow-up Message */}
              <section>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span>WhatsApp Follow-up Message</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(whatsAppTemplate);
                      setCopiedTemplate(true);
                      setTimeout(() => setCopiedTemplate(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    {copiedTemplate ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy template</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md p-3 leading-relaxed">
                  {whatsAppTemplate}
                </p>
              </section>

              <hr className="border-slate-200" />

              {/* Section 3: Student & Lead Information */}
              <section>
                <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">
                  Student & Lead Information
                </h3>
                <form onSubmit={(e) => void handleDrawerSaveChanges(e)} className="space-y-3">
                  {drawerError && (
                    <div className="px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded">
                      {drawerError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Student / Parent Name
                      </label>
                      <input
                        type="text"
                        required
                        value={drawerForm.name}
                        onChange={(e) => setDrawerForm({ ...drawerForm, name: e.target.value })}
                        className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Contact Number
                      </label>
                      <input
                        type="text"
                        required
                        value={drawerForm.contact}
                        onChange={(e) => setDrawerForm({ ...drawerForm, contact: e.target.value })}
                        className="w-full h-9 px-3 text-sm font-mono bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={drawerForm.city}
                        onChange={(e) => setDrawerForm({ ...drawerForm, city: e.target.value })}
                        className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Location / Locality
                      </label>
                      <input
                        type="text"
                        value={drawerForm.location}
                        onChange={(e) => setDrawerForm({ ...drawerForm, location: e.target.value })}
                        className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Standard (Grade)
                      </label>
                      <input
                        type="text"
                        value={drawerForm.std}
                        onChange={(e) => setDrawerForm({ ...drawerForm, std: e.target.value })}
                        placeholder="e.g. 6, 9, 10"
                        className="w-full h-9 px-3 text-sm font-mono bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        School Name
                      </label>
                      <input
                        type="text"
                        value={drawerForm.school}
                        onChange={(e) => setDrawerForm({ ...drawerForm, school: e.target.value })}
                        className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Lead Source
                      </label>
                      <select
                        value={drawerForm.source}
                        onChange={(e) =>
                          setDrawerForm({ ...drawerForm, source: e.target.value as LeadSource })
                        }
                        className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      >
                        {LEAD_SOURCE_OPTIONS.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Assigned Counselor
                      </label>
                      <select
                        value={drawerForm.counselor}
                        onChange={(e) => setDrawerForm({ ...drawerForm, counselor: e.target.value })}
                        className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      >
                        {COUNSELORS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Lead Status
                      </label>
                      <select
                        value={drawerForm.leadStatus}
                        onChange={(e) =>
                          setDrawerForm({ ...drawerForm, leadStatus: e.target.value as LeadStatus })
                        }
                        className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Scheduled Follow-up
                      </label>
                      <input
                        type="datetime-local"
                        min={getMinDateTimeLocal()}
                        value={drawerForm.followUpDate}
                        onChange={(e) => {
                          setDrawerForm({ ...drawerForm, followUpDate: e.target.value });
                          if (drawerError) setDrawerError('');
                        }}
                        className="w-full h-9 px-2.5 text-xs bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Tagging *
                    </label>
                    <input
                      type="text"
                      required
                      value={drawerForm.description}
                      onChange={(e) => {
                        setDrawerForm({ ...drawerForm, description: e.target.value });
                        if (drawerError) setDrawerError('');
                      }}
                      placeholder="Enter mandatory tagging / disposition..."
                      className="w-full h-9 px-3 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    {confirmDrawerDelete ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDeleteLead(selectedLead.id)}
                          className="h-8 px-3 text-xs font-semibold text-white bg-red-600 rounded hover:bg-red-700 cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDrawerDelete(false)}
                          className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDrawerDelete(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete lead</span>
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={savingDrawer}
                      className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingDrawer ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              </section>

              <hr className="border-slate-200" />

              {/* Section 4: Call & Disposition History */}
              <section>
                <h3 className="font-display text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <span>Call & Disposition History</span>
                </h3>
                {activities.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    No call attempts logged for this lead yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activities.map((act) => (
                      <div
                        key={act.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-slate-500">
                          <span className="font-medium text-slate-800">
                            {act.counselor || 'Counselor'}
                          </span>
                          <span className="font-mono">
                            {act.createdAt
                              ? act.createdAt.toLocaleString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : 'Just now'}
                          </span>
                        </div>
                        <p className="text-slate-700">{act.remark || act.action}</p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          <span>Status: {act.statusAfter}</span>
                          {selectedLead.followUpDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>{formatFollowUp(selectedLead.followUpDate)}</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </aside>
        </div>
      )}

      {/* Exact Add Leads Modal (Single Lead + Bulk CSV Import) */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setAddModalOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add Leads"
            className="relative z-10 w-full max-w-2xl bg-white border border-slate-200 rounded-lg overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">Add Leads</h2>
                <p className="text-xs text-slate-500">
                  Create an individual student enquiry or bulk import CSV rows.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pt-3 border-b border-slate-200 flex items-center gap-4 bg-slate-50/70">
              <button
                type="button"
                onClick={() => {
                  setAddTab('single');
                  setAddError('');
                }}
                className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  addTab === 'single'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Single Lead
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddTab('bulk');
                  setAddError('');
                }}
                className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  addTab === 'bulk'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Bulk CSV Import
              </button>
            </div>

            {addError && (
              <div className="mx-6 mt-4 px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded">
                {addError}
              </div>
            )}

            {addTab === 'single' ? (
              <form onSubmit={(e) => void handleCreateSingleLead(e)} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Student / Parent Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={singleForm.name}
                      onChange={(e) => setSingleForm({ ...singleForm, name: e.target.value })}
                      placeholder="e.g. Rohan Verma"
                      className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Contact Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={singleForm.contact}
                      onChange={(e) => setSingleForm({ ...singleForm, contact: e.target.value })}
                      placeholder="+9198XXXXXXXX"
                      className="w-full h-9 px-3 text-sm font-mono border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Lead Source
                    </label>
                    <select
                      value={singleForm.source}
                      onChange={(e) =>
                        setSingleForm({ ...singleForm, source: e.target.value as LeadSource })
                      }
                      className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    >
                      {LEAD_SOURCE_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Standard (Class)
                    </label>
                    <input
                      type="text"
                      value={singleForm.std}
                      onChange={(e) => setSingleForm({ ...singleForm, std: e.target.value })}
                      placeholder="e.g. 6, 9, 10"
                      className="w-full h-9 px-3 text-sm font-mono border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      value={singleForm.city}
                      onChange={(e) => setSingleForm({ ...singleForm, city: e.target.value })}
                      placeholder="Kolkata, Mumbai, Delhi, Other"
                      className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Location / Locality
                    </label>
                    <input
                      type="text"
                      value={singleForm.location}
                      onChange={(e) => setSingleForm({ ...singleForm, location: e.target.value })}
                      placeholder="e.g. Gurgaon, Varanasi, Chennai"
                      className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      School Name
                    </label>
                    <input
                      type="text"
                      value={singleForm.school}
                      onChange={(e) => setSingleForm({ ...singleForm, school: e.target.value })}
                      placeholder="e.g. Delhi Public School"
                      className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Counselor
                      </label>
                      <select
                        value={singleForm.counselor}
                        onChange={(e) => setSingleForm({ ...singleForm, counselor: e.target.value })}
                        className="w-full h-9 px-2.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                      >
                        {COUNSELORS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Status
                      </label>
                      <select
                        value={singleForm.leadStatus}
                        onChange={(e) =>
                          setSingleForm({
                            ...singleForm,
                            leadStatus: e.target.value as LeadStatus,
                          })
                        }
                        className="w-full h-9 px-2.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tagging / Disposition *
                    </label>
                    <input
                      type="text"
                      required
                      value={singleForm.description}
                      onChange={(e) => setSingleForm({ ...singleForm, description: e.target.value })}
                      placeholder="e.g. details explained, followup-Pintu Kumar Das"
                      className="w-full h-9 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Follow-up At
                    </label>
                    <input
                      type="datetime-local"
                      min={getMinDateTimeLocal()}
                      value={singleForm.followUpDate}
                      onChange={(e) =>
                        setSingleForm({ ...singleForm, followUpDate: e.target.value })
                      }
                      className="w-full h-9 px-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="h-9 px-4 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingNewLead}
                    className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{savingNewLead ? 'Creating...' : 'Save Lead'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded cursor-pointer hover:bg-slate-100">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload .csv file</span>
                    <input
                      type="file"
                      accept=".csv,.txt"
                      onChange={handleCsvFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setCsvText(SAMPLE_CSV_DATA)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Load sample CSV</span>
                  </button>
                </div>

                <div>
                  <p className="text-[11px] text-slate-500 mb-1.5">
                    Columns:{' '}
                    <span className="font-mono">
                      Name, Contact, City, Std, Location, School, Source, Tagging (mandatory)
                    </span>
                  </p>
                  <textarea
                    rows={6}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    placeholder="Paste CSV rows here..."
                    className="w-full p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-600 tabular-nums">
                    Ready to import: <strong>{parsedCsvPreview.length}</strong> valid lead(s)
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAddModalOpen(false)}
                      className="h-9 px-4 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={parsedCsvPreview.length === 0 || savingNewLead}
                      onClick={() => void handleBulkImportCsv()}
                      className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-45 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {savingNewLead
                          ? 'Importing...'
                          : `Import ${parsedCsvPreview.length} Leads`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom-right Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-md shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
