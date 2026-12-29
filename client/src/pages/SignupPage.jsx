import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    businessName: 'Dwarkesh Creation',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Full name, email, and password are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        businessName: form.businessName.trim() || 'Dwarkesh Creation',
        password: form.password,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF6EE]">
      {/* Left Heritage Brand Panel */}
      <div className="relative lg:w-[44%] overflow-hidden bg-gradient-to-br from-[#6A0606] via-[#8F0B0B] to-[#520404] px-6 py-7 sm:p-10 lg:p-14 text-[#FAF6EE] flex flex-col justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(#F6E9A6 1.2px, transparent 1.2px), radial-gradient(#F6E9A6 1.2px, transparent 1.2px)',
            backgroundSize: '28px 28px',
            backgroundPosition: '0 0, 14px 14px',
          }}
        />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F6E9A6]/30 bg-white/10 px-3 py-1 text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-[#F6E9A6]">
            <Sparkles className="h-3.5 w-3.5" />
            Dwarkesh Creation • Surat
          </div>

          <div className="mt-4 flex items-center gap-4 lg:block">
            <div className="w-28 sm:w-40 lg:w-64 shrink-0 overflow-hidden rounded-2xl border border-[#F6E9A6]/50 bg-[#FFFDF8] p-2 shadow-xl">
              <img
                src="/dwarkesh-logo.png"
                alt="Dwarkesh Creation Logo"
                className="h-auto w-full object-contain"
              />
            </div>

            <h1 className="lg:mt-5 font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#FFF8DF]">
              Embroidery Billing Made Effortless
            </h1>
          </div>

          <p className="mt-3 hidden sm:block max-w-md text-sm leading-relaxed text-[#F5DFD7]/85">
            Set up your billing account to issue GST Tax Invoices with the authentic Dwarkesh
            Creation template, save every bill directly to MongoDB, and export PDFs anytime.
          </p>
        </div>

        <div className="relative z-10 mt-8 hidden lg:grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-[#F6E9A6]/20 bg-black/20 p-4">
            <p className="font-bold text-[#F6E9A6]">Exact Bill Template</p>
            <p className="mt-1 text-[#FBEFD2]/80">
              All fields editable in Create mode with automatic GST &amp; Discount calculation.
            </p>
          </div>
          <div className="rounded-xl border border-[#F6E9A6]/20 bg-black/20 p-4">
            <p className="font-bold text-[#F6E9A6]">Immutable History</p>
            <p className="mt-1 text-[#FBEFD2]/80">
              Saved bills open pre-filled in read-only mode ready for instant PDF download.
            </p>
          </div>
        </div>
      </div>

      {/* Right Sign Up Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-10">
        <div className="w-full max-w-lg rounded-3xl border border-[#E6DAC2] bg-[#FFFDF8] p-6 sm:p-10 shadow-xl shadow-[#8F0B0B]/5">
          <div className="mb-7">
            <span className="inline-block rounded-lg bg-maroon-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-maroon-700">
              Create Account
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#221A15]">
              Register Your Billing Access
            </h2>
            <p className="mt-1.5 text-sm text-[#6E5D4F]">
              Start creating and archiving Dwarkesh Creation tax invoices in seconds.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Your name"
                    required
                    className="w-full rounded-xl border border-[#DDD0B8] bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    placeholder="76987 88783"
                    className="w-full rounded-xl border border-[#DDD0B8] bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                Business Name
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                <input
                  type="text"
                  value={form.businessName}
                  onChange={handleChange('businessName')}
                  placeholder="Dwarkesh Creation"
                  className="w-full rounded-xl border border-[#DDD0B8] bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                <input
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="you@dwarkeshcreation.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-[#DDD0B8] bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange('password')}
                    placeholder="Min 6 characters"
                    autoComplete="new-password"
                    required
                    className="w-full rounded-xl border border-[#DDD0B8] bg-white py-2.5 pl-10 pr-9 text-sm outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8C7A6B] hover:text-maroon-700"
                    aria-label="Toggle password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    placeholder="Repeat password"
                    autoComplete="new-password"
                    required
                    className="w-full rounded-xl border border-[#DDD0B8] bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-maroon-700 to-maroon-800 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-maroon-900/20 transition hover:from-maroon-800 hover:to-maroon-900 disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6E5D4F]">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-bold text-maroon-700 underline decoration-maroon-700/30 underline-offset-4 hover:text-maroon-900"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
