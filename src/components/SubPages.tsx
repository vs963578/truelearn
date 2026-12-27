import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Globe,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Search,
  Users,
  Video,
} from 'lucide-react';
import {
  CITY_HUBS,
  FAQ_ITEMS,
  GLOBAL_COUNTRIES,
  PER_CLASS_PACKAGES,
  SUPPORT_CHANNELS,
  TEACHER_SUPPORT_PILLARS,
} from '../data/truelearnData';

interface TuitionServicesPageProps {
  onOpenDemo: () => void;
}

export function TuitionServicesPage({ onOpenDemo }: TuitionServicesPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="text-xs font-semibold text-[#1E7E8B] uppercase tracking-wider">
          Structured Pedagogical Offerings
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 font-display">
          Comprehensive Tuition &amp; Mentorship Programs
        </h1>
        <p className="text-slate-600 text-sm leading-relaxed">
          Choose a 3-month or 6-month one-on-one package starting at ₹350 per class, or explore our comprehensive academic bundles designed around CBSE, ICSE, IB, Cambridge, and State Boards.
        </p>
      </div>

      {/* Per-Class Transparent Packages (3 Live 1-on-1 Classes / Week) */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs font-semibold text-[#1E7E8B]">
              Personal Teaching · Starting at ₹350 per Class
            </div>
            <h2 className="text-2xl font-bold text-slate-900 font-display mt-0.5">
              One-on-One Online Tuition Packages (Classes 3–10)
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Both packages include 3 private online lessons every week aligned to your child&apos;s school syllabus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PER_CLASS_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`bg-white rounded-3xl p-8 flex flex-col justify-between space-y-6 ${
                pkg.recommended
                  ? 'border-2 border-[#288B96] shadow-md'
                  : 'border border-slate-200 shadow-sm'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-xl font-bold text-slate-900 font-display">
                    {pkg.name}
                  </h3>
                  {pkg.recommended && (
                    <span className="text-xs font-semibold text-[#155E68]">
                      Most Popular
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-slate-900 font-mono tabular-nums">
                    {pkg.pricePerClass}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {pkg.cadence} · 3 classes / week
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pkg.summary}
                </p>
                <div className="space-y-2 pt-3 border-t border-slate-100 text-xs text-slate-700">
                  {pkg.highlights.map((item) => (
                    <div key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenDemo}
                className={`w-full py-3 px-5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  pkg.recommended
                    ? 'bg-[#1E7E8B] hover:bg-[#155E68] text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                Request a Free Demo for {pkg.name}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-b border-slate-200 pb-3">
        <h2 className="text-xl font-bold text-slate-900 font-display">
          Specialized Academic Programs &amp; In-Home Bundles
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#1E7E8B] flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 font-display">
                Comprehensive Academic Bundle
              </h2>
              <p className="text-xs text-[#1E7E8B] font-semibold mt-0.5">
                Maths + Science + Weekly English &amp; Revision Labs
              </p>
            </div>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Structured year-long academic mentorship with dedicated problem-solving labs before unit tests. Tutors follow structured lesson blueprints aligned directly with school test dates.
            </p>
            <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Dedicated subject experts for Mathematics, Science, and English</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>75-minute in-depth sessions with step-by-step formula derivations</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Bi-weekly subjective assessments with handwritten answer sheet review</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Parent Portal with real-time session entitlement ledger</span>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-500">Starting from</div>
              <div className="text-2xl font-bold text-slate-900 font-mono">
                ₹9,200<span className="text-xs font-normal text-slate-500">/mo</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDemo}
              className="px-5 py-2.5 bg-[#1E7E8B] hover:bg-[#155E68] text-white font-semibold rounded-xl text-xs transition-colors shadow-2xs cursor-pointer"
            >
              Book Free Trial
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
              <Home className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 font-display">
                Premier In-Home 1-on-1 Tuition
              </h2>
              <p className="text-xs text-cyan-700 font-semibold mt-0.5">
                3 Sessions / Week (12 Sessions Per Month) · Doorstep Visits
              </p>
            </div>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Ideal for students needing dedicated individual attention in their core challenging subjects. The assigned tutor travels directly to your home at your chosen evening or weekend time slot.
            </p>
            <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Zero commute fatigue for the child</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Full school textbook &amp; homework coverage</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Direct parental interaction after each lesson</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Monthly verified progress report with topic mastery</span>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-500">Starting from</div>
              <div className="text-2xl font-bold text-slate-900 font-mono">
                ₹7,800<span className="text-xs font-normal text-slate-500">/mo</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDemo}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Book Free Trial
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Video className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 font-display">
                Live Interactive Online 1-on-1
              </h2>
              <p className="text-xs text-teal-600 font-semibold mt-0.5">
                Digital Whiteboard · HD Audio/Video · Cloud Study Notes
              </p>
            </div>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Connect with top educators across India regardless of neighborhood geography. Features real-time two-way equation solving, digital assignments, and recorded sessions for exam revision.
            </p>
            <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Access premier educators from Bengaluru &amp; Delhi hubs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Recorded recaps available 24/7 for exam revision</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Flexible rescheduling with 4 hours advance notice</span>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-500">Starting from</div>
              <div className="text-2xl font-bold text-slate-900 font-mono">
                ₹5,200<span className="text-xs font-normal text-slate-500">/mo</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDemo}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Book Free Trial
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 font-display">
                Spoken English &amp; Communication Lab
              </h2>
              <p className="text-xs text-[#1E7E8B] font-semibold mt-0.5">
                Fluency Bootcamp · Public Speaking · Grammar Mastery
              </p>
            </div>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Dismantle communication anxiety and develop natural English fluency. Tailored for school debate preparation, speech competitions, and personality enhancement.
            </p>
            <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Certified speech &amp; voice articulation mentors</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Interactive impromptu speaking drills</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Small cohorts (max 4 students) or 1-on-1 option</span>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-500">Starting from</div>
              <div className="text-2xl font-bold text-slate-900 font-mono">
                ₹3,600<span className="text-xs font-normal text-slate-500">/mo</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDemo}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Book Free Trial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqsAndResultsPage({ onOpenDemo }: { onOpenDemo: () => void }) {
  const [tab, setTab] = useState<'FAQS' | 'RESULTS' | 'POLICIES'>('FAQS');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex items-center justify-center">
        <div className="inline-flex p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setTab('FAQS')}
            className={`px-5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'FAQS'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Frequently Asked Questions
          </button>
          <button
            type="button"
            onClick={() => setTab('RESULTS')}
            className={`px-5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'RESULTS'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Student Results &amp; Outcomes
          </button>
          <button
            type="button"
            onClick={() => setTab('POLICIES')}
            className={`px-5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'POLICIES'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Refund &amp; Cancellation Policy
          </button>
        </div>
      </div>

      {tab === 'FAQS' && (
        <div className="space-y-4">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
              Clear Answers to Your Tuition Queries
            </h2>
            <p className="text-xs text-slate-500 mt-2">
              Everything you need to know about our home tutoring, schedules, and accountability.
            </p>
          </div>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => (
              <div
                key={item.q}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-slate-900 text-sm">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      openIdx === idx ? 'rotate-180 text-[#1E7E8B]' : ''
                    }`}
                  />
                </button>
                {openIdx === idx && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'RESULTS' && (
        <div className="space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
              Proven Board Examination Outcomes
            </h2>
            <p className="text-xs text-slate-500 mt-2">
              Consistently verified performance metrics across CBSE, ICSE, and IB cohorts.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2 shadow-xs">
              <div className="text-4xl font-bold text-[#1E7E8B] font-mono">
                94.8%
              </div>
              <div className="font-semibold text-slate-900 text-sm">
                Class 10 Average Score
              </div>
              <p className="text-xs text-slate-500">
                Across 1,240+ students in 12 metropolitan hubs
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2 shadow-xs">
              <div className="text-4xl font-bold text-emerald-600 font-mono">
                +28%
              </div>
              <div className="font-semibold text-slate-900 text-sm">
                Average Grade Improvement
              </div>
              <p className="text-xs text-slate-500">
                Observed within 90 days of personalized 1-on-1 tutoring
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2 shadow-xs">
              <div className="text-4xl font-bold text-cyan-700 font-mono">
                98.2%
              </div>
              <div className="font-semibold text-slate-900 text-sm">
                Parent Retention Rate
              </div>
              <p className="text-xs text-slate-500">
                Parents renewing packages for consecutive academic quarters
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'POLICIES' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs text-xs text-slate-700 leading-relaxed">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-display">
                Refund and Cancellation Policy: StudiesCorner
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Official policy applicable to every product and service bought from StudiesCorner.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDemo}
              className="px-4 py-2 bg-[#1E7E8B] hover:bg-[#155E68] text-white font-semibold rounded-lg text-xs cursor-pointer transition-colors"
            >
              Book Free Demo
            </button>
          </div>
          <p>
            Unused session entitlements remain fully transferable across subjects or eligible for pro-rata refund upon 7-day notice. If a tutor replacement is requested under our 100% Free Tutor Replacement Guarantee, an alternate verified subject expert is assigned within 48 hours at zero penalty.
          </p>
        </div>
      )}
    </div>
  );
}

export function CitiesPage({
  onOpenDemoForCity,
}: {
  onOpenDemoForCity: (cityName: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | 'TIER1' | 'TIER2'>('ALL');

  const filtered = CITY_HUBS.filter((c) => {
    const matchText =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.state.toLowerCase().includes(search.toLowerCase()) ||
      c.localities.some((l) => l.toLowerCase().includes(search.toLowerCase()));
    if (tierFilter === 'TIER1') return matchText && c.isTier1;
    if (tierFilter === 'TIER2') return matchText && !c.isTier1;
    return matchText;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="text-xs font-semibold text-[#1E7E8B] uppercase tracking-wider">
          Pan-India Coverage
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 font-display">
          Operating Cities &amp; Regional Learning Hubs
        </h1>
        <p className="text-slate-600 text-sm leading-relaxed">
          StudiesCorner operates across 12 high-density metropolitan and tier-2 academic centers. Every branch maintains dedicated academic coordinators, verified tutor pools, and local curriculum experts.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="relative w-full max-w-sm">
            <input
              type="text"
              placeholder="Search city, state, or locality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#288B96] bg-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setTierFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                tierFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Hubs ({CITY_HUBS.length})
            </button>
            <button
              type="button"
              onClick={() => setTierFilter('TIER1')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                tierFilter === 'TIER1'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tier 1 Metros
            </button>
            <button
              type="button"
              onClick={() => setTierFilter('TIER2')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                tierFilter === 'TIER2'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Regional Centers
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((city) => (
          <div
            key={city.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-slate-900 font-display">
                      {city.name}
                    </h3>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        city.isTier1
                          ? 'bg-teal-50 text-[#155E68] border border-teal-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {city.isTier1 ? 'Tier 1 Metro' : 'Regional Hub'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{city.state}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#1E7E8B] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
              </div>

              <div className="text-xs text-slate-600 flex items-center gap-1.5">
                <span className="font-semibold text-slate-800">Branch:</span>
                <span>{city.branchName}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <div>
                  <div className="text-slate-400">Verified Tutors</div>
                  <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
                    {city.tutorCount}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Active Students</div>
                  <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
                    {city.studentCount}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Top Neighborhood Service Zones
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {city.localities.map((loc) => (
                    <span
                      key={loc}
                      className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md"
                    >
                      {loc}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 mt-5 flex items-center justify-between">
              <span className="text-xs text-slate-500">In-Home &amp; Online</span>
              <button
                type="button"
                onClick={() => onOpenDemoForCity(city.name)}
                className="px-3.5 py-1.5 bg-[#1E7E8B] hover:bg-[#155E68] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Find Tutor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage({
  onOpenDemo,
}: {
  onOpenDemo: () => void;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
          Direct Academic &amp; Parent Support Desk
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display text-balance">
          Let&apos;s Talk About Your Child&apos;s Lessons
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Request a 60-minute free demo or speak directly with our academic team about subjects, packages, school board alignment, and class timings in your local time zone.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#1E7E8B] flex items-center justify-center">
            <PhoneCall className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 font-display">
            New Tuition Enquiries
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Speak with our academic coordinator to match a subject teacher and confirm your child&apos;s demo slot.
          </p>
          <a
            href={SUPPORT_CHANNELS.enquiriesTel}
            className="inline-block text-sm font-bold font-mono text-[#1E7E8B] hover:text-[#155E68]"
          >
            {SUPPORT_CHANNELS.enquiriesPhone}
          </a>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <MessageCircle className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 font-display">
            Parent &amp; Student Support
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Rescheduling, syllabus changes, test preparation updates, and ongoing parent follow-ups.
          </p>
          <div className="space-y-1">
            <a
              href={SUPPORT_CHANNELS.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="block text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              WhatsApp: {SUPPORT_CHANNELS.whatsappNumber}
            </a>
            <a
              href={`mailto:${SUPPORT_CHANNELS.email}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-[#1E7E8B]"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{SUPPORT_CHANNELS.email}</span>
            </a>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 font-display">
            Teacher &amp; Tutor Partner Enquiries
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Experienced Maths, Science, or English educators interested in joining our vetted faculty network.
          </p>
          <a
            href={SUPPORT_CHANNELS.tutorPartnerTel}
            className="inline-block text-sm font-bold font-mono text-cyan-800 hover:text-[#155E68]"
          >
            {SUPPORT_CHANNELS.tutorPartnerPhone}
          </a>
        </div>
      </div>

      <div className="bg-gradient-to-r from-slate-950 via-[#0C2229] to-[#133A42] text-white rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-teal-900/40">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
            <Globe className="w-4 h-4" />
            <span>Global Time-Zone Scheduling</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-display">
            Enquiring from outside India?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            We teach families across {GLOBAL_COUNTRIES.map((c) => c.name).join(', ')}. Tell us your time zone and preferred slot when booking a demo.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenDemo}
          className="px-6 py-3 bg-[#288B96] hover:bg-[#1E7E8B] text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Request a Free Demo
        </button>
      </div>
    </div>
  );
}

export function InfoPolicyPage({
  page,
  onBackToHome,
  onOpenDemo,
}: {
  page: 'about' | 'privacy' | 'terms' | 'refund';
  onBackToHome: () => void;
  onOpenDemo: () => void;
}) {
  if (page === 'about') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="space-y-4 max-w-3xl">
          <div className="text-xs font-semibold text-[#1E7E8B]">
            Teaching School Students Since 2019
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900">
            Helping Students Learn One-on-One Since 2019
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            We started with personalized home tuition in India. Today our vetted teachers work live online with students in Classes 3 to 10 across India and five countries abroad, following each child&apos;s own school syllabus with unhurried time for every single question.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEACHER_SUPPORT_PILLARS.map((pillar) => (
            <div
              key={pillar.number}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5 shadow-xs"
            >
              <div className="text-xs font-mono font-bold text-[#1E7E8B]">
                {pillar.number}.
              </div>
              <h2 className="text-base font-bold text-slate-900 font-display">
                {pillar.title}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-700 leading-relaxed">
          Registered under StudiesCorner Education Private Limited. Every educator completes Aadhaar verification, degree &amp; transcript validation, live pedagogical audit, and background checks prior to teaching.
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenDemo}
            className="px-5 py-2.5 bg-[#1E7E8B] hover:bg-[#155E68] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
          >
            Request a Free Demo
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const title =
    page === 'privacy'
      ? 'Privacy Policy'
      : page === 'terms'
        ? 'Terms and Conditions'
        : 'Refund and Cancellation Policy: StudiesCorner';

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
      <h1 className="text-3xl font-bold font-display text-slate-900">{title}</h1>
      <p className="text-slate-600 text-sm leading-relaxed">
        StudiesCorner Education Private Limited maintains strict data protection, child safety, and transparent fee settlement policies across all live online and in-home tutoring programs. All parent and student contact records submitted via our demo registration forms are handled confidentially by verified academic counselors.
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToHome}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
        >
          Back to Home
        </button>
        <button
          type="button"
          onClick={onOpenDemo}
          className="px-4 py-2 bg-[#1E7E8B] hover:bg-[#155E68] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
        >
          Book Free Demo
        </button>
      </div>
    </div>
  );
}
