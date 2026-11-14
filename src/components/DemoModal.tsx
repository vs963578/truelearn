import { FormEvent, useState } from 'react';
import { CheckCircle2, GraduationCap, X } from 'lucide-react';
import { submitTrueLearnLead } from '../services/leadsService';
import {
  DEMO_CITIES,
  INTERNATIONAL_BOARDS,
  NATIONAL_BOARDS,
  STANDARDS,
  STATE_BOARDS,
} from '../types/crm';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCity?: string;
}

export function DemoModal({ isOpen, onClose, defaultCity }: DemoModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [city, setCity] = useState(defaultCity || '');
  const [std, setStd] = useState('');
  const [board, setBoard] = useState('CBSE (Central Board of Secondary Education)');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [school, setSchool] = useState('');

  if (!isOpen) return null;

  function handleClose() {
    setSubmitted(false);
    setErrorMsg(null);
    setName('');
    setCity(defaultCity || '');
    setStd('');
    setBoard('CBSE (Central Board of Secondary Education)');
    setContact('');
    setLocation('');
    setSchool('');
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await submitTrueLearnLead({
        name,
        city: city || 'Other City',
        std: std || 'Class 10',
        board: board || 'CBSE (Central Board of Secondary Education)',
        contact,
        location,
        school,
        description: 'Demo Modal Registration',
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit demo registration. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white p-6 relative border-b border-slate-700">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-orange-300 text-xs font-semibold uppercase tracking-wider mb-1">
            <GraduationCap className="w-4 h-4 text-orange-400" />
            <span>Interactive Online Tuition · Classes 3 to 10</span>
          </div>
          <h2 className="text-2xl font-bold font-display">
            Register Now for Demo
          </h2>
          <p className="text-slate-300 text-xs mt-1 leading-relaxed">
            Personalized 1-on-1 live online trial class with a verified subject specialist.
          </p>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 font-display">
              Demo Registration Submitted!
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              We have received your demo request for{' '}
              <strong className="text-slate-900">{name}</strong>. Our academic coordinator will contact you within 15 minutes.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {errorMsg && (
              <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                {errorMsg}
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
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                  value={std}
                  onChange={(e) => setStd(e.target.value)}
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
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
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
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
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

            <div className="pt-3 text-center space-y-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-12 py-3.5 bg-gradient-to-r from-orange-600 via-[#f05a28] to-amber-600 hover:from-orange-700 hover:via-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl shadow-orange-500/25 active:scale-[0.99] transition-all transform inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'Securing Your Demo Slot...'
                    : 'Confirm & Book Free Demo Class'}
                </span>
              </button>
              <div className="flex items-center justify-center gap-3 text-[10px] text-slate-500">
                <span>100% Free Trial</span>
                <span>•</span>
                <span>15-Min Callback</span>
                <span>•</span>
                <span>No Card Needed</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
