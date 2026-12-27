import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  MessageSquareQuote,
  School,
} from 'lucide-react';
import {
  DEMO_PROCESS_STEPS,
  FAMILY_REVIEWS,
  HOMEPAGE_PARENT_FAQS,
  IMPACT_METRICS,
  ONE_ON_ONE_COMPARISON,
  PARTNER_SCHOOLS,
  TEACHER_SUPPORT_PILLARS,
} from '../data/truelearnData';
import { InteractiveScienceWhiteboard } from './InteractiveScienceWhiteboard';

export function ImpactMetricsStrip() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {IMPACT_METRICS.map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs text-center sm:text-left h-full"
          >
            <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#1E7E8B]">
              {item.value}
            </div>
            <div className="text-xs text-slate-600 font-medium mt-1 leading-snug">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WhyOneOnOneSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-3xl mx-auto text-center space-y-2.5">
        <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
          Why One-on-One?
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 text-balance">
          Suppose fractions are on Friday&apos;s test.
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Another Class 5 school might be doing decimals this week. Here is how a typical group class compares with a StudiesCorner one-on-one lesson for your child.
        </p>
      </div>

      <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-slate-900">
        <div className="grid grid-cols-1 md:grid-cols-12 border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
          <div className="md:col-span-3 px-6 py-3.5">Moment in the Week</div>
          <div className="md:col-span-4 px-6 py-3.5 border-t md:border-t-0 md:border-l border-slate-200 text-slate-500">
            Typical Group Class
          </div>
          <div className="md:col-span-5 px-6 py-3.5 border-t md:border-t-0 md:border-l border-slate-200 text-[#155E68] bg-teal-50/80">
            StudiesCorner One-on-One
          </div>
        </div>

        {ONE_ON_ONE_COMPARISON.map((row, idx) => (
          <div
            key={row.moment}
            className={`grid grid-cols-1 md:grid-cols-12 text-xs sm:text-sm ${
              idx < ONE_ON_ONE_COMPARISON.length - 1 ? 'border-b border-slate-200' : ''
            }`}
          >
            <div className="md:col-span-3 px-6 py-5 font-bold font-display text-slate-900 bg-white">
              {row.moment}
            </div>
            <div className="md:col-span-4 px-6 py-5 text-slate-600 border-t md:border-t-0 md:border-l border-slate-100 leading-relaxed">
              {row.groupClass}
            </div>
            <div className="md:col-span-5 px-6 py-5 text-slate-900 font-medium border-t md:border-t-0 md:border-l border-teal-100 bg-teal-50/35 leading-relaxed">
              {row.oneOnOne}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ScienceWhiteboardShowcase({
  onOpenDemo,
}: {
  onOpenDemo: () => void;
}) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="max-w-3xl mx-auto text-center space-y-2">
        <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
          A Page From Our Live Science Whiteboard
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 text-balance">
          Teacher and student draw, label, and test concepts together
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Flip the magnetic poles, pause field lines, or switch on Annotate Board to sketch right on the live Physics lesson diagram.
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <InteractiveScienceWhiteboard onBookDemo={onOpenDemo} />
      </div>
    </section>
  );
}

export function FamilyReviewsSection() {
  const [selectedId, setSelectedId] = useState<string>(FAMILY_REVIEWS[0].id);
  const activeReview =
    FAMILY_REVIEWS.find((r) => r.id === selectedId) ?? FAMILY_REVIEWS[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-3xl mx-auto text-center space-y-2">
        <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
          Parent &amp; Student Reviews
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 text-balance">
          What was tuition like for their family?
        </h2>
        <p className="text-xs sm:text-sm text-slate-600">
          Read real stories from CBSE and ICSE parents and students describing their one-on-one lessons.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto items-stretch">
        {/* Left: Selectable Family Story List */}
        <div className="lg:col-span-5 space-y-2.5">
          {FAMILY_REVIEWS.map((review) => {
            const active = review.id === activeReview.id;
            return (
              <button
                key={review.id}
                type="button"
                onClick={() => setSelectedId(review.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                  active
                    ? 'bg-slate-950 text-white border-teal-900/60 shadow-md'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-teal-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl font-bold font-display text-xs flex items-center justify-center shrink-0 ${
                    active ? 'bg-[#1E7E8B] text-white' : review.accentBg
                  }`}
                >
                  {review.initials}
                </div>
                <div className="min-w-0">
                  <div
                    className={`text-[11px] font-medium ${
                      active ? 'text-teal-300' : 'text-slate-500'
                    }`}
                  >
                    {review.context}
                  </div>
                  <div className="text-sm font-bold font-display truncate">
                    {review.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Featured Review Card */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-9 shadow-sm h-full flex flex-col justify-between space-y-6 text-slate-900">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-semibold text-[#1E7E8B]">
                    {activeReview.context}
                  </div>
                  <h3 className="text-xl font-bold font-display text-slate-900 mt-0.5">
                    {activeReview.title}
                  </h3>
                </div>
                <MessageSquareQuote className="w-7 h-7 text-[#288B96] shrink-0" />
              </div>

              <blockquote className="text-sm sm:text-base text-slate-700 leading-relaxed">
                &ldquo;{activeReview.quote}&rdquo;
              </blockquote>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {activeReview.studentOrParent}
                </div>
                <div className="text-xs text-emerald-700 font-semibold mt-0.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{activeReview.outcome}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SchoolsAndGlobalReachSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Schools Our Students Attend */}
      <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 shadow-sm space-y-6 text-slate-900">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-semibold text-[#1E7E8B] flex items-center gap-1.5">
              <School className="w-4 h-4" />
              <span>Schools Our Students Attend</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
              Families from leading Indian schools learn with us.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              From Shiv Nadar School to Greenwood High, students bring their own textbooks, homework worksheets, and school exam calendars to their private lessons.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {PARTNER_SCHOOLS.map((schoolName) => (
            <div
              key={schoolName}
              className="px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-800 flex items-center justify-center text-center leading-snug"
            >
              {schoolName}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TeachersSupportAndFeesSection({
  onViewFaqs,
}: {
  onViewFaqs: () => void;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-24">
      {/* Teachers and Parent Support */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl mx-auto text-center space-y-2">
          <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
            Teachers &amp; Parent Support
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 text-balance">
            Know what your child is learning and what comes next.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {TEACHER_SUPPORT_PILLARS.map((pillar) => (
            <div
              key={pillar.number}
              className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs space-y-3 h-full text-slate-900"
            >
              <div className="text-xs font-mono font-bold text-[#1E7E8B]">
                {pillar.number}.
              </div>
              <h3 className="text-lg font-bold font-display text-slate-900 leading-snug">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Questions Parents Ask (Homepage Accordion) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
            Parent Questions
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
            Questions parents ask.
          </h2>
        </div>

        <div className="space-y-3">
          {HOMEPAGE_PARENT_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden text-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-bold font-display text-slate-900">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#1E7E8B]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={onViewFaqs}
            className="text-xs font-semibold text-slate-700 hover:text-[#1E7E8B] underline underline-offset-4 cursor-pointer transition-colors"
          >
            View all FAQs &amp; Student Results →
          </button>
        </div>
      </section>

      {/* Try a One-on-One Lesson (3-Step Walkthrough before bottom Demo Form) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <div className="text-xs font-semibold text-[#1E7E8B] tracking-wide">
            Try a One-on-One Lesson
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 text-balance">
            Bring a chapter to your first lesson.
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            It can be tonight&apos;s homework or a question for next week&apos;s test. Here is what happens when you request a demo below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DEMO_PROCESS_STEPS.map((s) => (
            <div
              key={s.step}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2 text-slate-900"
            >
              <div className="text-xs font-mono font-bold text-[#1E7E8B]">
                Step {s.step}
              </div>
              <h3 className="text-base font-bold font-display text-slate-900">
                {s.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
