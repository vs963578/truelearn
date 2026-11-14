import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Atom,
  Calculator,
  CheckCircle2,
  FileText,
  Flame,
  Globe,
  GraduationCap,
  ListOrdered,
  Menu,
  Mic,
  PhoneCall,
  ShieldCheck,
  Star,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { TOPPERS_2023, TOPPERS_2024 } from '../data/truelearnData';
import { submitTrueLearnLead } from '../services/leadsService';
import {
  DEMO_CITIES,
  INTERNATIONAL_BOARDS,
  NATIONAL_BOARDS,
  STANDARDS,
  STATE_BOARDS,
} from '../types/crm';
import { DemoModal } from './DemoModal';
import {
  CitiesPage,
  FaqsAndResultsPage,
  InfoPolicyPage,
  TuitionServicesPage,
} from './SubPages';

type PublicPage =
  | 'home'
  | 'pricing'
  | 'faqs'
  | 'cities'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'refund';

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

  // Hero & Bottom Demo Registration Form state (exact TrueLearn fields)
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [standard, setStandard] = useState('');
  const [board, setBoard] = useState('CBSE (Central Board of Secondary Education)');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [school, setSchool] = useState('');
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
        description: '15-Min Instant Callback Request from TrueLearn Hero',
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
      await submitTrueLearnLead({
        name: studentName,
        city: city || 'Other City',
        std: standard || 'Class 10',
        board: board || 'CBSE (Central Board of Secondary Education)',
        contact: phone,
        location: locality,
        school,
        description: 'Register Now for Demo (TrueLearn Website Form)',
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
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Exact TrueLearn Header */}
      <header className="sticky top-0 z-40 bg-white/98 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigatePage('home')}
            className="flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 group py-1"
          >
            <img
              src="/logo.png"
              alt="TrueLearn Logo"
              className="h-11 w-auto max-h-12 object-contain transition-transform group-hover:scale-105"
            />
          </button>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigatePage('home')}
              className={`hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'home' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigatePage('pricing')}
              className={`hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'pricing' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Tuition Services
            </button>
            <button
              type="button"
              onClick={() => navigatePage('faqs')}
              className={`hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'faqs' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              FAQs &amp; Results
            </button>
            <button
              type="button"
              onClick={() => navigatePage('cities')}
              className={`hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'cities' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Cities
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openDemoModal()}
              className="px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 active:bg-orange-800 rounded-lg transition-all shadow-xs hover:shadow whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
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
              onClick={() => navigatePage('pricing')}
              className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Tuition Services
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
              onClick={() => navigatePage('cities')}
              className="block w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Cities
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {page === 'home' && (
          <div className="space-y-24 pb-20">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/60 via-white to-slate-50 pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-slate-200">
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-orange-400/15 via-rose-300/10 to-amber-300/15 rounded-full blur-3xl pointer-events-none -z-10 animate-glow-pulse" />

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                  {/* Left Column */}
                  <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-800 bg-orange-100/90 px-4 py-1.5 rounded-full border border-orange-200/80 shadow-2xs">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                      </span>
                      <span className="font-semibold text-slate-800">
                        Admissions Open 2026-27
                      </span>
                      <span className="text-slate-400">|</span>
                      <span className="text-orange-700">Classes 3 to 10</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight font-display leading-[1.15]">
                      Personalized Online Tuition with{' '}
                      <span className="bg-gradient-to-r from-orange-600 via-rose-600 to-amber-600 bg-clip-text text-transparent">
                        Verified Subject Experts
                      </span>
                      .
                    </h1>

                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                      Experience India&apos;s leading live 1-on-1 online classes with vetted university-certified subject specialists. Real-time interactive digital whiteboard, recorded revision sessions, monthly subjective tests, and verified mentor progress tracking across all Indian school boards.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs text-slate-700 text-left">
                      <div className="p-3 bg-white/80 backdrop-blur-xs rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 font-bold">
                          🎯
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
                      <div className="p-3 bg-white/80 backdrop-blur-xs rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold">
                          📝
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
                      <div className="p-3 bg-white/80 backdrop-blur-xs rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 font-bold">
                          🌐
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
                      <div className="p-3 bg-white/80 backdrop-blur-xs rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 font-bold">
                          ⚡
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            Free 45-Min Trial
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Diagnostic assessment included
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Instant Callback Form */}
                    <div className="pt-2">
                      <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-center lg:justify-start gap-1.5">
                        <PhoneCall className="w-3.5 h-3.5 text-orange-600" />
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
                            className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                          />
                          <PhoneCall className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                        </div>
                        <button
                          type="submit"
                          disabled={callbackBusy}
                          className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer"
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

                    <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Aadhaar &amp; Police Verified</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-indigo-600" />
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
                    <div className="absolute -top-4 -right-2 sm:-right-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl border border-orange-200 flex items-center gap-2 z-20 animate-float pointer-events-none">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        ★
                      </div>
                      <div className="text-left">
                        <div className="text-[11px] font-bold text-slate-900 leading-tight">
                          4.9 / 5 Rating
                        </div>
                        <div className="text-[9px] text-slate-500">
                          12,400+ Demos Delivered
                        </div>
                      </div>
                    </div>

                    <div className="absolute -bottom-4 -left-2 sm:-left-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl border border-emerald-200 flex items-center gap-2 z-20 animate-float-slow hidden sm:flex pointer-events-none">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                        ✓
                      </div>
                      <div className="text-left">
                        <div className="text-[11px] font-bold text-slate-900 leading-tight">
                          100% Free Demo
                        </div>
                        <div className="text-[9px] text-emerald-600 font-semibold">
                          Zero Credit Card Needed
                        </div>
                      </div>
                    </div>

                    <div className="absolute -inset-1.5 bg-gradient-to-r from-orange-500/35 via-rose-500/25 to-amber-500/35 rounded-3xl blur-xl opacity-80 transition duration-700 animate-glow-pulse -z-10" />

                    <div className="bg-white/98 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-orange-200/90 relative overflow-hidden text-left transition-all hover:shadow-orange-500/10">
                      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-600" />
                          </span>
                          <span className="text-[11px] font-bold text-slate-800 tracking-wide font-mono">
                            LIVE SLOTS:{' '}
                            <span className="text-orange-600">4 Remaining Today</span>
                          </span>
                        </div>
                        <span className="text-[10px] font-extrabold bg-orange-50 text-orange-600 px-2.5 py-0.5 rounded-full border border-orange-200 uppercase tracking-wide">
                          ₹0 Trial
                        </span>
                      </div>

                      <div className="mb-4">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display tracking-tight flex items-center gap-2">
                          <span>Register Now for Demo</span>
                          <Flame className="w-5 h-5 text-orange-600 animate-pulse" />
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          1-on-1 personalized live online class with an audited mentor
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
                          <div className="pt-2 text-xs font-semibold text-emerald-700 bg-emerald-100/70 py-1.5 px-3 rounded-lg inline-block">
                            ✓ Class: {standard || 'Selected'} · Board:{' '}
                            {board || 'CBSE'}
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
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white placeholder:text-slate-400 transition-all hover:border-slate-400"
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
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white text-slate-700 transition-all hover:border-slate-400"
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
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white text-slate-700 transition-all hover:border-slate-400"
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
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white text-slate-700 font-medium transition-all hover:border-slate-400"
                              >
                                <option value="" disabled>
                                  Select Education Board
                                </option>
                                <optgroup label="─── National Boards ───">
                                  {NATIONAL_BOARDS.map((b) => (
                                    <option key={b} value={b}>
                                      {b}
                                    </option>
                                  ))}
                                </optgroup>
                                <optgroup label="─── International Boards Running in India ───">
                                  {INTERNATIONAL_BOARDS.map((b) => (
                                    <option key={b} value={b}>
                                      {b}
                                    </option>
                                  ))}
                                </optgroup>
                                <optgroup label="─── State Boards in India ───">
                                  {STATE_BOARDS.map((b) => (
                                    <option key={b} value={b}>
                                      {b}
                                    </option>
                                  ))}
                                </optgroup>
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
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white placeholder:text-slate-400 transition-all hover:border-slate-400"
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
                                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white placeholder:text-slate-400 transition-all hover:border-slate-400"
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
                              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white placeholder:text-slate-400 transition-all hover:border-slate-400"
                            />
                          </div>

                          <div className="pt-2">
                            <button
                              type="submit"
                              disabled={formSubmitting}
                              className="w-full py-3.5 px-6 rounded-xl text-white font-bold text-sm bg-gradient-to-r from-orange-600 via-[#f05a28] to-amber-600 hover:from-orange-700 hover:via-orange-600 hover:to-amber-700 shadow-md hover:shadow-xl shadow-orange-500/30 active:scale-[0.99] transition-all transform flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-60"
                            >
                              <span>
                                {formSubmitting
                                  ? 'Submitting...'
                                  : 'Submit & Book Free Demo Class'}
                              </span>
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                            </button>
                          </div>

                          <div className="pt-2 flex items-center justify-center gap-3 text-[10px] text-slate-500">
                            <span>🔒 100% Free</span>
                            <span>•</span>
                            <span>⚡ 15-Min Confirmation</span>
                            <span>•</span>
                            <span>🚫 No Card Needed</span>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Subjects Covered */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-10">
              <div>
                <span className="bg-orange-600 text-white font-bold text-sm px-6 py-2 rounded-lg shadow-xs inline-block tracking-wide">
                  Subjects Covered
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs hover:shadow-md transition-all flex flex-col items-center space-y-4 group">
                  <div className="w-24 h-24 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-105 transition-transform">
                    <div className="relative flex items-center justify-center">
                      <Calculator className="w-10 h-10 text-indigo-500" />
                      <span className="absolute -top-2 -right-3 text-sm font-bold font-mono text-indigo-700">
                        π
                      </span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-display">
                    Maths
                  </h3>
                  <p className="text-xs text-slate-500 text-center leading-relaxed">
                    Conceptual clarity, algebra, geometry, and step-by-step problem derivations.
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs hover:shadow-md transition-all flex flex-col items-center space-y-4 group">
                  <div className="w-24 h-24 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-105 transition-transform">
                    <Atom className="w-10 h-10 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-display">
                    Science
                  </h3>
                  <p className="text-xs text-slate-500 text-center leading-relaxed">
                    Physics, Chemistry, and Biology with experiments, diagrams, and formulas.
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs hover:shadow-md transition-all flex flex-col items-center space-y-4 group">
                  <div className="w-24 h-24 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
                    <Globe className="w-10 h-10 text-amber-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-display">
                    S.St (4-8)
                  </h3>
                  <p className="text-xs text-slate-500 text-center leading-relaxed">
                    History timelines, geography cartography, and civics concepts made memorable.
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs hover:shadow-md transition-all flex flex-col items-center space-y-4 group">
                  <div className="w-24 h-24 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
                    <GraduationCap className="w-10 h-10 text-emerald-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-display">
                    English
                  </h3>
                  <p className="text-xs text-slate-500 text-center leading-relaxed">
                    Grammar foundation, reading fluency, comprehension, and expressive writing.
                  </p>
                </div>
              </div>
            </section>

            {/* Weekly Classes & Subjective Tests */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              {/* 1 English Class / week */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 bg-slate-950 rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-800">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="aspect-4/3 bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-blue-600/30 text-blue-300 font-bold flex items-center justify-center text-sm">
                        AR
                      </div>
                      <div className="absolute bottom-2 left-2 text-[10px] text-white bg-black/60 px-2 py-0.5 rounded flex items-center gap-1">
                        <span>Aarav (Class 7)</span>
                      </div>
                    </div>

                    <div className="aspect-4/3 bg-purple-900/60 rounded-xl overflow-hidden relative border border-purple-700/50 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-purple-700 text-white font-bold flex items-center justify-center text-base font-serif">
                        t
                      </div>
                      <div className="absolute bottom-2 left-2 text-[10px] text-white bg-purple-950/80 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>Tutor Ananya</span>
                      </div>
                    </div>

                    <div className="aspect-4/3 bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-emerald-600/30 text-emerald-300 font-bold flex items-center justify-center text-sm">
                        DY
                      </div>
                      <div className="absolute bottom-2 left-2 text-[10px] text-white bg-black/60 px-2 py-0.5 rounded">
                        <span>Diya (Class 7)</span>
                      </div>
                    </div>

                    <div className="aspect-4/3 bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-amber-600/30 text-amber-300 font-bold flex items-center justify-center text-sm">
                        KB
                      </div>
                      <div className="absolute bottom-2 left-2 text-[10px] text-white bg-black/60 px-2 py-0.5 rounded">
                        <span>Kabir (Class 7)</span>
                      </div>
                    </div>

                    <div className="aspect-4/3 bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center col-span-2">
                      <div className="flex items-center gap-2 text-slate-400 text-xs">
                        <Mic className="w-4 h-4 text-emerald-400 animate-pulse" />
                        <span>Interactive Speech Practice in Progress...</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-4">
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
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium">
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
              <div className="max-w-4xl mx-auto text-center space-y-4 p-8 bg-slate-50 rounded-3xl border border-slate-200">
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
                <div className="lg:col-span-6 bg-slate-950 text-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-slate-800 space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-emerald-400" />
                    <span className="text-2xl font-bold tracking-tight font-display">
                      Exercise 16.1
                    </span>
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

                <div className="lg:col-span-6 space-y-4">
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
                      className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg text-xs transition-colors shadow-xs cursor-pointer"
                    >
                      Sample a Test Assessment
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Our Toppers */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
              <div>
                <span className="bg-orange-600 text-white font-bold text-sm px-6 py-2 rounded-lg shadow-xs inline-block tracking-wide">
                  Our Toppers
                </span>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  Class 10 Results (2024)
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
                  {TOPPERS_2024.map((topper) => (
                    <div
                      key={topper.name}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col items-center space-y-3"
                    >
                      <div
                        className={`w-24 h-24 rounded-full bg-gradient-to-tr ${topper.ringGradient} p-1`}
                      >
                        <div
                          className={`w-full h-full rounded-full bg-slate-100 flex items-center justify-center font-bold ${topper.textColor} text-2xl font-display`}
                        >
                          {topper.initials}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 font-display">
                          {topper.name}
                        </h4>
                        <div className="text-xs text-slate-600 font-medium mt-0.5">
                          <strong className="text-slate-900">{topper.score}</strong>{' '}
                          {topper.board}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6 pt-6">
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  Class 10 Results (2023)
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
                  {TOPPERS_2023.map((topper) => (
                    <div
                      key={topper.name}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col items-center space-y-3"
                    >
                      <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-2xl font-display">
                        {topper.initials}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 font-display">
                          {topper.name}
                        </h4>
                        <div className="text-xs text-slate-600 font-medium mt-0.5">
                          <strong className="text-slate-900">{topper.score}</strong>{' '}
                          {topper.board}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Bottom Register Now for Demo Section */}
            <section
              id="demo-section"
              className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative"
            >
              <div className="absolute -inset-2 bg-gradient-to-r from-orange-500/25 via-rose-500/15 to-amber-500/25 rounded-3xl blur-2xl opacity-70 animate-glow-pulse -z-10" />
              <div className="bg-white/98 backdrop-blur-xl rounded-3xl border-2 border-orange-200/90 p-8 sm:p-12 shadow-2xl space-y-6 relative overflow-hidden">
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100/90 border border-orange-200 text-orange-800 text-xs font-bold tracking-wide uppercase">
                    <Flame className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
                    <span>Zero-Cost 45-Minute Trial Class</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                    Register Now for Demo
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
                    Personalized 1-on-1 online demo class for Classes 3 to 10 with verified subject mentors.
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
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f05a28] bg-white placeholder:text-slate-400"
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
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f05a28] bg-white text-slate-700"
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
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f05a28] bg-white text-slate-700"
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
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f05a28] bg-white text-slate-700 font-medium"
                        >
                          <option value="" disabled>
                            Select Education Board
                          </option>
                          <optgroup label="─── National Boards ───">
                            {NATIONAL_BOARDS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="─── International Boards Running in India ───">
                            {INTERNATIONAL_BOARDS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="─── State Boards in India ───">
                            {STATE_BOARDS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </optgroup>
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
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f05a28] bg-white placeholder:text-slate-400"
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
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f05a28] bg-white placeholder:text-slate-400"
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
                        className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f05a28] bg-white placeholder:text-slate-400"
                      />
                    </div>

                    <div className="pt-3 text-center">
                      <button
                        type="submit"
                        disabled={formSubmitting}
                        className="w-full sm:w-auto px-12 py-3.5 bg-gradient-to-r from-orange-600 via-[#f05a28] to-amber-600 hover:from-orange-700 hover:via-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl shadow-orange-500/25 active:scale-[0.99] transition-all transform inline-flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-60"
                      >
                        <span>
                          {formSubmitting
                            ? 'Submitting...'
                            : 'Submit & Book Free Demo Class'}
                        </span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                      </button>
                      <div className="pt-2.5 flex items-center justify-center gap-3 text-[10px] text-slate-500">
                        <span>🔒 Safe &amp; Confidential</span>
                        <span>•</span>
                        <span>⚡ 15-Min Response</span>
                        <span>•</span>
                        <span>🎯 Zero Obligation</span>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </section>

            {/* Dark CTA Banner */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-orange-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 border border-slate-800">
                <div className="space-y-3 max-w-xl">
                  <h3 className="text-2xl sm:text-3xl font-bold font-display">
                    Give Your Child the Advantage of an Organized Academic Ecosystem
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                    Book a zero-risk 45-minute live online diagnostic trial session. We assess current understanding, identify learning gaps, and assign an audited subject mentor.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => openDemoModal()}
                    className="px-8 py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-sm transition-all shadow-sm cursor-pointer"
                  >
                    Book Free Online Trial Session
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {page === 'pricing' && (
          <TuitionServicesPage onOpenDemo={() => openDemoModal()} />
        )}

        {page === 'faqs' && (
          <FaqsAndResultsPage onOpenDemo={() => openDemoModal()} />
        )}

        {page === 'cities' && (
          <CitiesPage onOpenDemoForCity={(c) => openDemoModal(c)} />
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

      {/* Exact TrueLearn Footer */}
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
                    onClick={() => navigatePage('cities')}
                    className="hover:text-orange-600 transition-colors font-semibold text-slate-800 text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Online Tuition – Pan India</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto md:mx-0">
                  Live 1-on-1 personalized academic tuition for CBSE, ICSE, and State Boards across all states and cities in India.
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
                    className="hover:text-orange-600 transition-colors cursor-pointer"
                  >
                    About
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('faqs')}
                    className="hover:text-orange-600 transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('privacy')}
                    className="hover:text-orange-600 transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('terms')}
                    className="hover:text-orange-600 transition-colors cursor-pointer"
                  >
                    Terms and Conditions
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigatePage('refund')}
                    className="hover:text-orange-600 transition-colors cursor-pointer"
                  >
                    Refund and Cancellation
                  </button>
                </div>
              </div>
            </div>

            <div className="text-center md:text-right space-y-4 flex flex-col items-center md:items-end">
              <img
                src="/logo.png"
                alt="TrueLearn Logo"
                className="h-10 w-auto object-contain"
              />
              <div className="flex items-center gap-3">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:opacity-90 transition-opacity font-bold text-sm"
                  title="Facebook"
                >
                  f
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FD1D1D] via-[#E1306C] to-[#405DE6] text-white flex items-center justify-center hover:opacity-90 transition-opacity text-xs font-bold"
                  title="Instagram"
                >
                  ig
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full bg-[#FF0000] text-white flex items-center justify-center hover:opacity-90 transition-opacity text-xs font-bold"
                  title="YouTube"
                >
                  ▶
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-full bg-[#0A66C2] text-white flex items-center justify-center hover:opacity-90 transition-opacity text-xs font-bold"
                  title="LinkedIn"
                >
                  in
                </a>
              </div>
              <div className="text-[11px] text-slate-500 space-y-1">
                <div className="font-semibold text-slate-700 tracking-wide uppercase">
                  © TRUELEARN EDUCATION PRIVATE LIMITED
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
