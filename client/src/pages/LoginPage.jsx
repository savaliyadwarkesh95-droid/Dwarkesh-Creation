import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  FileCheck2,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF6EE]">
      {/* Left Heritage Brand Panel */}
      <div className="relative lg:w-[46%] overflow-hidden bg-gradient-to-br from-[#6A0606] via-[#8F0B0B] to-[#520404] px-6 py-7 sm:p-10 lg:p-14 text-[#FAF6EE] flex flex-col justify-between">
        {/* Decorative embroidery motif background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(#F6E9A6 1.2px, transparent 1.2px), radial-gradient(#F6E9A6 1.2px, transparent 1.2px)',
            backgroundSize: '28px 28px',
            backgroundPosition: '0 0, 14px 14px',
          }}
        />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#F6E9A6]/20" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-80 w-80 rounded-full border border-[#F6E9A6]/15" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F6E9A6]/30 bg-white/10 px-3 py-1 text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-[#F6E9A6]">
            <Sparkles className="h-3.5 w-3.5" />
            Shree Ganeshaya Namah
          </div>

          <div className="mt-4 flex items-center gap-4 lg:block">
            <div className="w-28 sm:w-40 lg:w-64 shrink-0 overflow-hidden rounded-2xl border border-[#F6E9A6]/50 bg-[#FFFDF8] p-2 shadow-xl">
              <img
                src="/dwarkesh-logo.png"
                alt="Dwarkesh Creation Logo"
                className="h-auto w-full object-contain"
              />
            </div>

            <div>
              <h1 className="lg:mt-5 font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#FFF8DF]">
                Dwarkesh Creation
              </h1>
              <p className="mt-1 lg:mt-2 text-xs sm:text-base lg:text-lg font-medium text-[#F6E9A6]">
                All Types Exclusive Fancy Embroidery Work
              </p>
            </div>
          </div>

          <p className="mt-3 hidden sm:block max-w-md text-sm leading-relaxed text-[#F5DFD7]/85">
            Official GST Tax Invoice billing portal for generating editable bills, exporting
            print-ready A4 PDFs, and maintaining a secure, tamper-proof billing archive.
          </p>
        </div>

        <div className="relative z-10 mt-8 hidden lg:block rounded-2xl border border-[#F6E9A6]/25 bg-black/20 p-5 backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-[#F6E9A6]" />
            <div className="text-xs leading-relaxed text-[#FBEFD2]/90 space-y-1">
              <p className="font-bold text-[#F6E9A6]">Registered Business Details</p>
              <p>31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.</p>
              <p className="font-semibold">GSTIN: 24GBHPS1073M1Z8 • Mo. 76987 88783</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-10">
        <div className="w-full max-w-md rounded-3xl border border-[#E6DAC2] bg-[#FFFDF8] p-6 sm:p-10 shadow-xl shadow-[#8F0B0B]/5">
          <div className="mb-8">
            <span className="inline-block rounded-lg bg-maroon-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-maroon-700">
              Account Sign In
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#221A15]">
              Welcome Back
            </h2>
            <p className="mt-1.5 text-sm text-[#6E5D4F]">
              Log in to create tax invoices and download saved billing history.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@dwarkeshcreation.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-[#DDD0B8] bg-white py-3 pl-10 pr-4 text-sm text-[#1F1A17] outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-[#DDD0B8] bg-white py-3 pl-10 pr-11 text-sm text-[#1F1A17] outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8C7A6B] hover:text-maroon-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-maroon-700 to-maroon-800 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-maroon-900/20 transition hover:from-maroon-800 hover:to-maroon-900 disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#6E5D4F]">
            New to Dwarkesh Creation Portal?{' '}
            <Link
              to="/signup"
              className="font-bold text-maroon-700 underline decoration-maroon-700/30 underline-offset-4 hover:text-maroon-900"
            >
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
