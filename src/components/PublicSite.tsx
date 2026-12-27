import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Flame,
  Globe,
  GraduationCap,
  HelpCircle,
  ListOrdered,
  Menu,
  PhoneCall,
  ShieldCheck,
  Star,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  BEST_CALL_TIMES,
  SUBJECT_CONCEPT_CHECKS,
  SUBJECT_INTEREST_OPTIONS,
} from '../data/truelearnData';
import { submitTrueLearnLead } from '../services/leadsService';
import {
  DEMO_CITIES,
  STANDARDS,
} from '../types/crm';
import { DemoModal } from './DemoModal';
import {
  ContactPage,
  FaqsAndResultsPage,
  InfoPolicyPage,
} from './SubPages';
import {
  ScienceWhiteboardShowcase,
  TeachersSupportAndFeesSection,
  WhyOneOnOneSection,
} from './TruestudezSections';

type PublicPage =
  | 'home'
  | 'faqs'
  | 'contact'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'refund';

function StudiesCornerLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/studiescorner-mark.png"
        alt="StudiesCorner Emblem"
        className={`${
          compact ? 'h-9 w-9' : 'h-10 w-10'
        } object-contain shrink-0 drop-shadow-[0_1px_2px_rgba(15,23,42,0.12)]`}
      />
      <span
        className={`font-display font-extrabold uppercase tracking-[0.14em] leading-none ${
          compact ? 'text-[15px]' : 'text-[17px]'
        }`}
      >
        <span className="text-slate-900">STUDIES</span>
        <span className="text-[#288B96]">CORNER</span>
      </span>
    </span>
  );
}

export function PublicSite() {
  const [page, setPage] = useState<PublicPage>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoModalCity, setDemoModalCity] = useState<string | undefined>(undefined);

  // Instant 15-min callback form state
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackSent, setCallbackSent] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const [callbackBusy, setCallbackBusy] = useState(false);

  // Interactive Everyday Concept Check toggle in Subjects section
  const [revealedConcept, setRevealedConcept] = useState<
    'maths' | 'science' | 'sst' | 'english' | null
  >(null);

  // Hero & Bottom Demo Registration Form state (exact TrueLearn fields + optional scheduling context)
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [standard, setStandard] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [school, setSchool] = useState('');
  const [subjectInterest, setSubjectInterest] = useState('');
  const [timeZone, setTimeZone] = useState('');
  const [bestCallTime, setBestCallTime] = useState('');
  const [helpNotes, setHelpNotes] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function openDemoModal(cityName?: string) {
    setDemoModalCity(cityName);
    setDemoModalOpen(true);
  }

  function navigatePage(next: PublicPage) {
    setPage(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleCallbackSubmit(e: FormEvent) {
    e.preventDefault();
    setCallbackError(null);
    if (!callbackPhone.trim()) return;
    setCallbackBusy(true);
    try {
      await submitTrueLearnLead({
        name: 'Callback Request',
        contact: callbackPhone.trim(),
        city: 'Other City',
        std: '',
        board: '',
        location: '',
        school: '',
        description: '15-Min Instant Callback Request from StudiesCorner Hero',
      });
      setCallbackSent(true);
      setCallbackPhone('');
      setTimeout(() => setCallbackSent(false), 8000);
    } catch (err) {
      setCallbackError(
        err instanceof Error ? err.message : 'Please enter a valid mobile number.',
      );
    } finally {
      setCallbackBusy(false);
    }
  }

  async function handleDemoFormSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormSubmitting(true);
    try {
      const extraDetails = [
        subjectInterest ? `Subject: ${subjectInterest}` : '',
        timeZone ? `Time Zone: ${timeZone}` : '',
        bestCallTime ? `Best Call Time: ${bestCallTime}` : '',
        helpNotes.trim() ? `Topic/Help: ${helpNotes.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const composedDescription = extraDetails
        ? `Register Now for Demo (StudiesCorner Website Form) | ${extraDetails}`
        : 'Register Now for Demo (StudiesCorner Website Form)';

      await submitTrueLearnLead({
        name: studentName,
        city: city || 'Other City',
        std: standard || 'Class 10',
        board: board || 'CBSE',
        contact: phone,
        location: locality,
        school,
        description: composedDescription.slice(0, 990),
      });
      setFormSubmitted(true);
      setTimeout(() => setFormSubmitted(false), 10000);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit demo registration. Please verify your details.',
      );
    } finally {
      setFormSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Clean 3-Zone Top Bar (Zero CRM Links) */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigatePage('home')}
            aria-label="StudiesCorner Home"
            className="flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 group py-1 transition-transform hover:scale-[1.02]"
          >
            <StudiesCornerLogo />
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigatePage('home')}
              className={`hover:text-[#1E7E8B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'home' ? 'text-[#155E68] font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigatePage('faqs')}
              className={`hover:text-[#1E7E8B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'faqs' ? 'text-[#155E68] font-semibold' : ''
              }`}
            >
              FAQs &amp; Results
            </button>
            <button
              type="button"
              onClick={() => navigatePage('contact')}
              className={`hover:text-[#1E7E8B] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'contact' ? 'text-[#155E68] font-semibold' : ''
              }`}
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openDemoModal()}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1E7E8B] hover:bg-[#155E68] active:bg-[#114D56] rounded-lg transition-colors shadow-xs whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <span>Book Free Demo</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1.5">
            <button
              type="button"
              onClick={() => navigatePage('home')}
              className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigatePage('faqs')}
              className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              FAQs &amp; Results
            </button>
            <button
              type="button"
              onClick={() => navigatePage('contact')}
              className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Contact
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {page === 'home' && (
          <div className="space-y-24 pb-20">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-b from-teal-50/60 via-cyan-50/20 to-white pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                  {/* Left Column */}
                  <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
                    <div className="text-xs font-semibold tracking-wide text-[#155E68] flex flex-wrap items-center justify-center lg:justify-start gap-2">
                      <span>Admissions Open 2026-27</span>
                      <span aria-hidden="true">·</span>
                      <span>Classes 3 to 10</span>
                      <span aria-hidden="true">·</span>
                      <span>Live 1-on-1 Online Tuition</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-display leading-[1.14] text-slate-900 text-balance">
                      Personalized Online Tuition with{' '}
                      <span className="bg-gradient-to-r from-[#114D56] via-[#1E7E8B] to-teal-500 bg-clip-text text-transparent">
                        Verified Subject Experts
                      </span>
                      .
                    </h1>

                    <p className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0 text-slate-700">
                      Experience India&apos;s leading live 1-on-1 online classes with vetted university-certified subject specialists. Real-time interactive digital whiteboard, recorded revision sessions, monthly subjective tests, and verified mentor progress tracking across all Indian school boards.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs text-slate-700 text-left">
                      <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-teal-100 text-[#155E68] flex items-center justify-center shrink-0">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            Live 1-on-1 Classes
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Dedicated subject teachers
                          </div>
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            Subjective Tests
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Bi-weekly handwritten review
                          </div>
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-800 flex items-center justify-center shrink-0">
                          <Globe className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            All Indian Boards
                          </div>
                          <div className="text-[11px] text-slate-500">
                            CBSE, ICSE &amp; 20+ State Boards
                          </div>
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                          <Timer className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            Free 60-Min Trial
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Diagnostic assessment included
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Instant Callback Form */}
                    <div className="pt-2">
                      <div className="text-xs font-semibold text-slate-800 mb-2 flex items-center justify-center lg:justify-start gap-1.5">
                        <PhoneCall className="w-3.5 h-3.5 text-[#1E7E8B]" />
                        <span>Prefer an instant call? Get connected in 15 minutes:</span>
                      </div>
                      <form
                        onSubmit={handleCallbackSubmit}
                        className="flex flex-col sm:flex-row items-center gap-2 max-w-md mx-auto lg:mx-0"
                      >
                        <div className="relative w-full">
                          <input
                            type="tel"
                            required
                            placeholder="Enter mobile number for instant callback..."
                            value={callbackPhone}
                            onChange={(e) => setCallbackPhone(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white"
                          />
                          <PhoneCall className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                        </div>
                        <button
                          type="submit"
                          disabled={callbackBusy}
                          className="w-full sm:w-auto px-4 py-2.5 bg-slate-950 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer"
                        >
                          {callbackBusy ? 'Logging...' : 'Call in 15 Mins'}
                        </button>
                      </form>
                      {callbackError && (
                        <div className="text-xs text-red-600 font-medium mt-2">
                          {callbackError}
                        </div>
                      )}
                      {callbackSent && (
                        <div className="text-xs text-emerald-600 font-medium mt-2 flex items-center justify-center lg:justify-start gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            Callback request received. An academic counselor is contacting you!
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Aadhaar &amp; Police Verified</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-[#1E7E8B]" />
                        <span>94.8% Board Score Avg</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span>4.9/5 Parent Rating</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Register Now for Demo Card */}
                  <div className="lg:col-span-6 relative mt-4 lg:mt-0">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-2 border-teal-200/90 relative overflow-hidden text-left text-slate-900">
                      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
                        <div className="text-[11px] font-bold text-slate-800 tracking-wide font-mono">
                          LIVE SLOTS:{' '}
                          <span className="text-[#1E7E8B]">4 Remaining Today</span>
                        </div>
                        <span className="text-[11px] font-bold text-[#155E68]">
                          Free Demo 60 Min · 12,400+ Demos
                        </span>
                      </div>

                      <div className="mb-4">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display tracking-tight flex items-center gap-2">
                          <span>Register Now for Demo</span>
                          <Flame className="w-5 h-5 text-[#288B96]" />
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Free 60-minute 1-on-1 personalized live online demo class with an audited mentor
                        </p>
                      </div>

                      {formSubmitted ? (
                        <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
                          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                          <h4 className="font-bold text-slate-900 text-lg font-display">
                            Demo Registration Submitted!
                          </h4>
                          <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                            Thank you! Our academic coordinator will connect with you on WhatsApp / Phone within 15 minutes.
                          </p>
                          <div className="pt-2 text-xs font-semibold text-emerald-700">
                            Class: {standard || 'Selected'} · Board: {board || 'CBSE'}
                          </div>
                        </div>
                      ) : (
                        <form onSubmit={handleDemoFormSubmit} className="space-y-3">
                          {formError && (
                            <div className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                              {formError}
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                First name
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="Student Name"
                                value={studentName}
                                onChange={(e) => setStudentName(e.target.value)}
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400 transition-colors hover:border-slate-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Select Your City
                              </label>
                              <select
                                required
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700 transition-colors hover:border-slate-400"
                              >
                                <option value="" disabled>
                                  Select Your City
                                </option>
                                {DEMO_CITIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Standard
                              </label>
                              <select
                                required
                                value={standard}
                                onChange={(e) => setStandard(e.target.value)}
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700 transition-colors hover:border-slate-400"
                              >
                                <option value="" disabled>
                                  Standard of Student
                                </option>
                                {STANDARDS.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Select the Board
                              </label>
                              <select
                                required
                                value={board}
                                onChange={(e) => setBoard(e.target.value)}
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700 font-medium transition-colors hover:border-slate-400"
                              >
                                <option value="" disabled>
                                  Select Education Board
                                </option>
                                {['CBSE', 'ICSE', 'IB', 'IGCSE', 'State Board'].map((b) => (
                                  <option key={b} value={b}>
                                    {b}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Phone
                              </label>
                              <input
                                type="tel"
                                required
                                placeholder="Your Phone"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400 transition-colors hover:border-slate-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Locality
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="Your Locality"
                                value={locality}
                                onChange={(e) => setLocality(e.target.value)}
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400 transition-colors hover:border-slate-400"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              School
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="Your School"
                              value={school}
                              onChange={(e) => setSchool(e.target.value)}
                              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400 transition-colors hover:border-slate-400"
                            />
                          </div>

                          <div className="pt-2">
                            <button
                              type="submit"
                              disabled={formSubmitting}
                              className="w-full py-3.5 px-6 rounded-xl text-white font-bold text-sm bg-gradient-to-r from-[#155E68] via-[#1E7E8B] to-[#288B96] hover:from-[#104952] hover:via-[#155E68] hover:to-[#1E7E8B] shadow-md hover:shadow-xl shadow-teal-700/25 active:scale-[0.99] transition-all transform flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-60"
                            >
                              <span>
                                {formSubmitting
                                  ? 'Submitting...'
                                  : 'Submit & Book Free Demo Class'}
                              </span>
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                            </button>
                          </div>

                          <div className="pt-2 flex items-center justify-center gap-3 text-[11px] text-slate-500">
                            <span>100% Free</span>
                            <span aria-hidden="true">·</span>
                            <span>15-Min Confirmation</span>
                            <span aria-hidden="true">·</span>
                            <span>Zero Card Needed</span>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Why One-on-One? Real-World Comparison */}
            <WhyOneOnOneSection />

            {/* Subjects Covered + Everyday Concept Checks */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="text-center space-y-3">
                <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
                  Big Ideas Start With Everyday Questions
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 text-balance">
                  Subjects Covered in Live 1-on-1 Classes
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
                  Aligned to CBSE, ICSE, IB, IGCSE, and Indian State Board textbooks. Tap any concept question below to see how our mentors explain ideas step by step.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-teal-300 transition-colors flex flex-col justify-between space-y-4 h-full text-center">
                  <div className="flex flex-col items-center space-y-3">
                    <div className="w-full rounded-xl overflow-hidden border border-teal-100 bg-[#fff1d6]">
                      <img
                        src="/images/tuition-fractions.svg"
                        alt="Orange divided into four equal quarters illustrating one quarter"
                        className="w-full h-28 object-cover block"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {SUBJECT_CONCEPT_CHECKS.maths.grades}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 font-display">
                        Maths
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Conceptual clarity, algebra, geometry, and step-by-step problem derivations.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-left space-y-2">
                    <div className="text-[11px] font-semibold text-slate-800 leading-snug">
                      <span className="text-[#1E7E8B] font-bold">Q: </span>
                      {SUBJECT_CONCEPT_CHECKS.maths.question}
                    </div>
                    {revealedConcept === 'maths' && (
                      <div className="p-2.5 rounded-lg bg-teal-50/80 border border-teal-100 text-[11px] text-slate-700 leading-relaxed">
                        <strong className="text-[#155E68]">Answer: </strong>
                        {SUBJECT_CONCEPT_CHECKS.maths.answer}
                      </div>
                    )}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedConcept((prev) => (prev === 'maths' ? null : 'maths'))
                        }
                        className="text-[11px] font-semibold text-slate-700 hover:text-[#1E7E8B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-[#1E7E8B]" />
                        <span>{revealedConcept === 'maths' ? 'Hide Answer' : 'Reveal Answer'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-teal-300 transition-colors flex flex-col justify-between space-y-4 h-full text-center">
                  <div className="flex flex-col items-center space-y-3">
                    <div className="w-full rounded-xl overflow-hidden border border-emerald-100 bg-[#dff2e7]">
                      <img
                        src="/images/tuition-seed.svg"
                        alt="Bean seed germination stages"
                        className="w-full h-28 object-cover block"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {SUBJECT_CONCEPT_CHECKS.science.grades}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 font-display">
                        Science
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Physics, Chemistry, and Biology with experiments, diagrams, and formulas.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-left space-y-2">
                    <div className="text-[11px] font-semibold text-slate-800 leading-snug">
                      <span className="text-[#1E7E8B] font-bold">Q: </span>
                      {SUBJECT_CONCEPT_CHECKS.science.question}
                    </div>
                    {revealedConcept === 'science' && (
                      <div className="p-2.5 rounded-lg bg-cyan-50/80 border border-cyan-100 text-[11px] text-slate-700 leading-relaxed">
                        <strong className="text-cyan-900">Answer: </strong>
                        {SUBJECT_CONCEPT_CHECKS.science.answer}
                      </div>
                    )}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedConcept((prev) =>
                            prev === 'science' ? null : 'science',
                          )
                        }
                        className="text-[11px] font-semibold text-slate-700 hover:text-[#1E7E8B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-[#1E7E8B]" />
                        <span>
                          {revealedConcept === 'science' ? 'Hide Answer' : 'Reveal Answer'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-teal-300 transition-colors flex flex-col justify-between space-y-4 h-full text-center">
                  <div className="flex flex-col items-center space-y-3">
                    <div className="w-full rounded-xl overflow-hidden border border-teal-100 bg-[#e6f1ee]">
                      <img
                        src="/images/tuition-directions.svg"
                        alt="Map showing School, Park to the East, and North compass arrow"
                        className="w-full h-28 object-cover block"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {SUBJECT_CONCEPT_CHECKS.sst.grades}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 font-display">
                        S.St (3-8)
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      History timelines, geography cartography, and civics concepts made memorable.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-left space-y-2">
                    <div className="text-[11px] font-semibold text-slate-800 leading-snug">
                      <span className="text-[#1E7E8B] font-bold">Q: </span>
                      {SUBJECT_CONCEPT_CHECKS.sst.question}
                    </div>
                    {revealedConcept === 'sst' && (
                      <div className="p-2.5 rounded-lg bg-teal-50/80 border border-teal-100 text-[11px] text-slate-700 leading-relaxed">
                        <strong className="text-[#155E68]">Answer: </strong>
                        {SUBJECT_CONCEPT_CHECKS.sst.answer}
                      </div>
                    )}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedConcept((prev) => (prev === 'sst' ? null : 'sst'))
                        }
                        className="text-[11px] font-semibold text-slate-700 hover:text-[#1E7E8B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-[#1E7E8B]" />
                        <span>{revealedConcept === 'sst' ? 'Hide Answer' : 'Reveal Answer'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-teal-300 transition-colors flex flex-col justify-between space-y-4 h-full text-center">
                  <div className="flex flex-col items-center space-y-3">
                    <div className="w-full rounded-xl overflow-hidden border border-teal-100 bg-slate-900">
                      <img
                        src="/images/tuition-english.png"
                        alt="English study desk illustration"
                        className="w-full h-28 object-cover object-center block"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {SUBJECT_CONCEPT_CHECKS.english.grades}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 font-display">
                        English
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Grammar foundation, reading fluency, comprehension, and expressive writing.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-left space-y-2">
                    <div className="text-[11px] font-semibold text-slate-800 leading-snug">
                      <span className="text-[#1E7E8B] font-bold">Q: </span>
                      {SUBJECT_CONCEPT_CHECKS.english.question}
                    </div>
                    {revealedConcept === 'english' && (
                      <div className="p-2.5 rounded-lg bg-emerald-50/80 border border-emerald-100 text-[11px] text-slate-700 leading-relaxed">
                        <strong className="text-emerald-900">Answer: </strong>
                        {SUBJECT_CONCEPT_CHECKS.english.answer}
                      </div>
                    )}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedConcept((prev) =>
                            prev === 'english' ? null : 'english',
                          )
                        }
                        className="text-[11px] font-semibold text-slate-700 hover:text-[#1E7E8B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-[#1E7E8B]" />
                        <span>
                          {revealedConcept === 'english' ? 'Hide Answer' : 'Reveal Answer'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Interactive Live Science Whiteboard (Bar Magnet Field Simulation) */}
            <ScienceWhiteboardShowcase onOpenDemo={() => openDemoModal()} />

            {/* Weekly Classes & Subjective Tests */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              {/* 1 English Class / week */}
              <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200 shadow-xs space-y-4 text-slate-900">
                  <h2 className="text-3xl font-bold text-slate-900 font-display">
                    1 English Class / week
                  </h2>
                  <p className="text-slate-600 text-base leading-relaxed">
                    An online group English class, emphasizing{' '}
                    <strong className="text-slate-900">
                      reading, writing, and grammar
                    </strong>
                    , is designed for a{' '}
                    <strong className="text-slate-900">
                      small class size of only six students
                    </strong>
                    . This setting fosters individualized attention and promotes the overall improvement of students&apos; communication skills and personalities.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Max 6 Students
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Voice &amp; Accent Modulation
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Debate Preparation
                    </span>
                  </div>
                </div>
              </div>

              {/* 1 Revision Class / week */}
              <div className="max-w-4xl mx-auto text-center space-y-4 p-8 sm:p-10 bg-slate-50 rounded-3xl border border-slate-200 text-slate-900">
                <h2 className="text-3xl font-bold text-slate-900 font-display">
                  1 Revision Class / week
                </h2>
                <p className="text-slate-600 text-base leading-relaxed max-w-2xl mx-auto">
                  An online revision class is held with a{' '}
                  <strong className="text-slate-900">
                    limited number of students
                  </strong>{' '}
                  to enhance their problem-solving skills. This weekly session serves as a comprehensive review of the material covered in tuition, strategically preparing students for competitive exams like{' '}
                  <strong className="text-slate-900">
                    JEE, NEET, NTSE, KVPY, and Olympiads
                  </strong>
                  .
                </p>
              </div>

              {/* 2 Subjective Tests / Month */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-10 shadow-lg border border-slate-800 space-y-6">
                    <div className="text-2xl font-bold tracking-tight font-display">
                      Exercise 16.1
                    </div>
                    <div className="text-lg font-medium text-slate-300">
                      Areas of Parallelogram and rectangle
                    </div>
                    <div className="space-y-4 pt-4 border-t border-slate-800">
                      <div className="flex items-center gap-4 text-xl font-bold text-slate-100">
                        <FileText className="w-7 h-7 text-emerald-400" />
                        <span>Mathematics</span>
                      </div>
                      <div className="flex items-center gap-4 text-xl font-bold text-slate-100">
                        <Timer className="w-7 h-7 text-emerald-400" />
                        <span>60 Minutes</span>
                      </div>
                      <div className="flex items-center gap-4 text-xl font-bold text-slate-100">
                        <ListOrdered className="w-7 h-7 text-emerald-400" />
                        <span>24 Questions</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200 shadow-xs space-y-4 text-slate-900">
                    <h2 className="text-3xl font-bold text-slate-900 font-display">
                      2 Subjective Tests / Month
                    </h2>
                    <p className="text-slate-600 text-base leading-relaxed">
                      Subjective Questions are chosen which{' '}
                      <strong className="text-slate-900">perfectly matches</strong>{' '}
                      students need and are aligned for better performance.{' '}
                      <strong className="text-slate-900">
                        These questions are both subjective and MCQs
                      </strong>{' '}
                      so they help a lot in improving school exam results. Tests are sent to student and they have to attempt it in certain time limit.
                    </p>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => openDemoModal()}
                        className="px-5 py-2.5 bg-[#1E7E8B] hover:bg-[#155E68] text-white font-semibold rounded-lg text-xs transition-colors shadow-xs cursor-pointer"
                      >
                        Sample a Test Assessment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Teachers & Parent Support + Homepage FAQs + 3-Step Demo Walkthrough */}
            <TeachersSupportAndFeesSection
              onViewFaqs={() => navigatePage('faqs')}
            />

            {/* Bottom Register Now for Demo Section */}
            <section
              id="demo-section"
              className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative"
            >
              <div className="bg-white rounded-3xl border-2 border-teal-200/90 p-8 sm:p-12 shadow-lg space-y-6 relative overflow-hidden text-slate-900">
                <div className="text-center space-y-2">
                  <div className="text-xs font-bold text-[#155E68] tracking-wide">
                    Free Demo · 60-Minute Trial Class
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                    Register Now for Demo
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
                    Free 60-minute personalized 1-on-1 online demo class for Classes 3 to 10 with verified subject mentors.
                  </p>
                </div>

                {formSubmitted ? (
                  <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                    <h4 className="font-bold text-slate-900 text-lg font-display">
                      Demo Registration Submitted!
                    </h4>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Thank you! Our academic coordinator will connect with you on WhatsApp / Phone within 15 minutes.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleDemoFormSubmit} className="space-y-4">
                    {formError && (
                      <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                        {formError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          First name
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Student Name"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Select Your City
                        </label>
                        <select
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700"
                        >
                          <option value="" disabled>
                            Select Your City
                          </option>
                          {DEMO_CITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Standard
                        </label>
                        <select
                          required
                          value={standard}
                          onChange={(e) => setStandard(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700"
                        >
                          <option value="" disabled>
                            Standard of Student
                          </option>
                          {STANDARDS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Select the Board
                        </label>
                        <select
                          required
                          value={board}
                          onChange={(e) => setBoard(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700 font-medium"
                        >
                          <option value="" disabled>
                            Select Education Board
                          </option>
                          {['CBSE', 'ICSE', 'IB', 'IGCSE', 'State Board'].map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Phone
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="Your Phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Locality
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Your Locality"
                          value={locality}
                          onChange={(e) => setLocality(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        School
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Your School"
                        value={school}
                        onChange={(e) => setSchool(e.target.value)}
                        className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400"
                      />
                    </div>

                    {/* Optional Subject, Time Zone, Best Call Time & Chapter Context */}
                    <div className="pt-2 border-t border-slate-100 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Which subject needs attention?{' '}
                            <span className="text-slate-400 font-normal">(optional)</span>
                          </label>
                          <select
                            value={subjectInterest}
                            onChange={(e) => setSubjectInterest(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700"
                          >
                            <option value="">Select subject focus</option>
                            {SUBJECT_INTEREST_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Your Time Zone{' '}
                            <span className="text-slate-400 font-normal">(optional)</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g., IST, GMT, EST, GST"
                            value={timeZone}
                            onChange={(e) => setTimeZone(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Best Time to Call{' '}
                            <span className="text-slate-400 font-normal">(optional)</span>
                          </label>
                          <select
                            value={bestCallTime}
                            onChange={(e) => setBestCallTime(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white text-slate-700"
                          >
                            <option value="">Preferred call window</option>
                            {BEST_CALL_TIMES.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          What would you like help with?{' '}
                          <span className="text-slate-400 font-normal">
                            (optional — chapter, homework, or upcoming test)
                          </span>
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Example: Class 7 Fractions test on Friday, or ICSE Physics Magnetism..."
                          value={helpNotes}
                          onChange={(e) => setHelpNotes(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white placeholder:text-slate-400 resize-none"
                        />
                      </div>
                    </div>

                    <div className="pt-3 text-center">
                      <button
                        type="submit"
                        disabled={formSubmitting}
                        className="w-full sm:w-auto px-12 py-3.5 bg-gradient-to-r from-[#155E68] via-[#1E7E8B] to-[#288B96] hover:from-[#104952] hover:via-[#155E68] hover:to-[#1E7E8B] text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl shadow-teal-700/25 active:scale-[0.99] transition-all transform inline-flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-60"
                      >
                        <span>
                          {formSubmitting
                            ? 'Submitting...'
                            : 'Submit & Book Free Demo Class'}
                        </span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                      </button>
                      <div className="pt-2.5 flex items-center justify-center gap-3 text-[11px] text-slate-500">
                        <span>Safe &amp; Confidential</span>
                        <span aria-hidden="true">·</span>
                        <span>15-Min Response</span>
                        <span aria-hidden="true">·</span>
                        <span>Zero Obligation</span>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </section>

            {/* Dark CTA Banner */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-gradient-to-r from-slate-950 via-[#0C2229] to-[#133A42] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 border border-teal-900/40">
                <div className="space-y-3 max-w-xl">
                  <h3 className="text-2xl sm:text-3xl font-bold font-display text-balance">
                    Give Your Child the Advantage of an Organized Academic Ecosystem
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                    Book a free 60-minute live online diagnostic demo session. We assess current understanding, identify learning gaps, and assign an audited subject mentor.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => openDemoModal()}
                    className="px-8 py-3.5 bg-[#288B96] hover:bg-[#1E7E8B] text-white font-bold rounded-xl text-sm transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    Book Free Online Trial Session
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {page === 'faqs' && (
          <FaqsAndResultsPage onOpenDemo={() => openDemoModal()} />
        )}

        {page === 'contact' && (
          <ContactPage onOpenDemo={() => openDemoModal()} />
        )}

        {(page === 'about' ||
          page === 'privacy' ||
          page === 'terms' ||
          page === 'refund') && (
          <InfoPolicyPage
            page={page}
            onBackToHome={() => navigatePage('home')}
            onOpenDemo={() => openDemoModal()}
          />
        )}
      </main>

      {/* Clean 3-Column TrueLearn Footer */}
      <footer className="bg-slate-100 text-slate-700 text-sm border-t border-slate-200 pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-8 items-start">
            <div className="text-center md:text-left space-y-3">
              <h4 className="text-slate-900 font-bold text-base mb-3 font-display">
                Online Classes
              </h4>
              <div className="space-y-2 text-xs text-slate-600">
                <div>
                  <button
                    type="button"
                    onClick={() => openDemoModal()}
                    className="hover:text-[#1E7E8B] transition-colors font-semibold text-slate-800 text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Online Tuition – Pan India &amp; Global</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto md:mx-0">
                  Live 1-on-1 personalized academic tuition since 2019 for CBSE, ICSE, IB, IGCSE, and State Boards across India.
                </p>
              </div>
            </div>

            <div className="text-center md:text-left space-y-3">
              <h4 className="text-slate-900 font-bold text-base mb-3 font-display">
                Company
              </h4>
              <div className="space-y-2 text-xs text-slate-600">
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('about')}
                    className="hover:text-[#1E7E8B] transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('faqs')}
                    className="hover:text-[#1E7E8B] transition-colors cursor-pointer"
                  >
                    FAQs &amp; Results
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('contact')}
                    className="hover:text-[#1E7E8B] transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('privacy')}
                    className="hover:text-[#1E7E8B] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('terms')}
                    className="hover:text-[#1E7E8B] transition-colors cursor-pointer"
                  >
                    Terms and Conditions
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('refund')}
                    className="hover:text-[#1E7E8B] transition-colors cursor-pointer"
                  >
                    Refund and Cancellation
                  </button>
                </div>
              </div>
            </div>

            <div className="text-center md:text-right space-y-4 flex flex-col items-center md:items-end">
              <StudiesCornerLogo compact />
              <div className="flex items-center gap-3">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center hover:opacity-90 transition-opacity"
                  title="Facebook"
                >
                  <img
                    src="/images/facebook-icon.png"
                    alt="Facebook"
                    className="w-8 h-8 object-contain block"
                  />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center hover:opacity-90 transition-opacity"
                  title="Instagram"
                >
                  <img
                    src="/images/instagram-icon.png"
                    alt="Instagram"
                    className="w-8 h-8 object-contain block"
                  />
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center hover:opacity-90 transition-opacity"
                  title="YouTube"
                >
                  <img
                    src="/images/youtube-icon.png"
                    alt="YouTube"
                    className="w-8 h-8 object-contain block"
                  />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center hover:opacity-90 transition-opacity"
                  title="LinkedIn"
                >
                  <img
                    src="/images/linkedin-icon.png"
                    alt="LinkedIn"
                    className="w-8 h-8 object-contain block"
                  />
                </a>
              </div>
              <div className="text-[11px] text-slate-500 space-y-1">
                <div className="font-semibold text-slate-700 tracking-wide uppercase">
                  © STUDIESCORNER EDUCATION PRIVATE LIMITED
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <DemoModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        defaultCity={demoModalCity}
      />
    </div>
  );
}
