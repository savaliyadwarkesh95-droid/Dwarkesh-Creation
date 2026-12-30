import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  FilePlus2,
  FileText,
  History,
  IndianRupee,
  Lock,
  Receipt,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { invoiceApi } from '../utils/api';
import { formatINR } from '../utils/numberToWords';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalRevenue: 0,
    thisMonthCount: 0,
    thisMonthRevenue: 0,
    latestInvoiceNo: null,
  });
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const res = await invoiceApi.list({
          sort: 'newest',
          limit: 5,
          summaryOnly: true,
        });
        if (!active) return;
        setStats(res.stats || {});
        setRecentInvoices(res.invoices || []);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF6EE]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Welcome Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#7A0909] via-[#8F0B0B] to-[#5B0505] p-7 sm:p-10 text-white shadow-xl shadow-maroon-900/15">
          <div
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(#F6E9A6 1.2px, transparent 1.2px)',
              backgroundSize: '22px 22px',
            }}
          />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F6E9A6]/30 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F6E9A6]">
                <Sparkles className="h-3.5 w-3.5" />
                {user?.businessName || 'Dwarkesh Creation'} • Billing Dashboard
              </div>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-[#FFF9E6]">
                Namaste, {user?.name || 'Proprietor'}
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#F7DFD7]/90">
                Create GST tax invoices using the official Dwarkesh Creation embroidery template or
                open your saved invoice archive to download PDFs anytime.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onClick={() => navigate('/create')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F6E9A6] px-4 py-3 text-xs sm:text-sm font-bold text-[#5A0606] shadow-md transition hover:bg-[#FFF3BA]"
              >
                <FilePlus2 className="h-4 w-4" />
                New Invoice
              </button>
              <button
                type="button"
                onClick={() => navigate('/history')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F6E9A6]/40 bg-white/10 px-4 py-3 text-xs sm:text-sm font-semibold text-[#FFF8E1] transition hover:bg-white/20"
              >
                <History className="h-4 w-4" />
                View History
              </button>
            </div>
          </div>
        </section>

        {/* Stats Row */}
        <section className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E6DAC2] bg-[#FFFDF8] p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#7C6755]">
                Total Invoices
              </span>
              <span className="rounded-lg bg-maroon-50 p-1.5 sm:p-2 text-maroon-700">
                <Receipt className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </div>
            <p className="mt-2.5 text-lg sm:text-2xl font-extrabold text-[#221A15]">
              {loading ? '—' : stats.totalInvoices}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#7C6755]">Saved in MongoDB</p>
          </div>

          <div className="rounded-2xl border border-[#E6DAC2] bg-[#FFFDF8] p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#7C6755]">
                Total Billed
              </span>
              <span className="rounded-lg bg-amber-50 p-1.5 sm:p-2 text-amber-700">
                <IndianRupee className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </div>
            <p className="mt-2.5 truncate text-lg sm:text-2xl font-extrabold text-[#221A15]">
              {loading ? '—' : `₹${formatINR(stats.totalRevenue)}`}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#7C6755]">Cumulative after tax</p>
          </div>

          <div className="rounded-2xl border border-[#E6DAC2] bg-[#FFFDF8] p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#7C6755]">
                This Month
              </span>
              <span className="rounded-lg bg-emerald-50 p-1.5 sm:p-2 text-emerald-700">
                <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </div>
            <p className="mt-2.5 text-lg sm:text-2xl font-extrabold text-[#221A15]">
              {loading ? '—' : `${stats.thisMonthCount} Bills`}
            </p>
            <p className="mt-1 truncate text-[11px] sm:text-xs text-[#7C6755]">
              {loading ? '' : `₹${formatINR(stats.thisMonthRevenue)} billed`}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6DAC2] bg-[#FFFDF8] p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#7C6755]">
                Latest No.
              </span>
              <span className="rounded-lg bg-maroon-50 p-1.5 sm:p-2 text-maroon-700">
                <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </div>
            <p className="mt-2.5 truncate text-lg sm:text-2xl font-extrabold text-maroon-800">
              {loading ? '—' : stats.latestInvoiceNo || 'None yet'}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#7C6755]">Auto-increments</p>
          </div>
        </section>

        {/* Primary Two Options: CREATE & HISTORY */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-[#221A15]">
              Choose an Action
            </h2>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7C6755]">
              Dwarkesh Creation Billing Workflow
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Option 1: CREATE */}
            <button
              type="button"
              onClick={() => navigate('/create')}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-maroon-700/20 bg-gradient-to-br from-[#FFFDF8] to-[#FDF5DC] p-7 sm:p-8 text-left shadow-md transition-all duration-200 hover:-translate-y-1 hover:border-maroon-700 hover:shadow-xl hover:shadow-maroon-900/10"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-maroon-700 to-maroon-900 text-[#F6E9A6] shadow-md transition-transform group-hover:scale-105">
                    <FilePlus2 className="h-7 w-7" />
                  </div>
                  <span className="rounded-full bg-maroon-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-maroon-800">
                    Editable Template
                  </span>
                </div>

                <h3 className="mt-6 font-serif text-2xl sm:text-3xl font-bold text-maroon-800">
                  Create Invoice
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5D4B3E]">
                  Open the authentic <strong>Dwarkesh Creation Tax Invoice</strong> bill format.
                  Every field is editable—enter party details, embroidery particulars, HSN/SAC, qty,
                  rates, discount &amp; GST, then save to MongoDB &amp; download the A4 PDF.
                </p>
              </div>

              <div className="mt-7 flex flex-col items-start gap-2 border-t border-[#E8D9B5] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-semibold text-[#7C6755]">
                  Auto-calculates Discount, SGST, CGST, IGST &amp; Rs. in words
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-maroon-700 group-hover:translate-x-1 transition-transform">
                  Open Template <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>

            {/* Option 2: HISTORY */}
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#DFD1B8] bg-[#FFFDF8] p-7 sm:p-8 text-left shadow-md transition-all duration-200 hover:-translate-y-1 hover:border-maroon-700 hover:shadow-xl hover:shadow-maroon-900/10"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#382B24] text-[#F6E9A6] shadow-md transition-transform group-hover:scale-105">
                    <History className="h-7 w-7" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
                    <Lock className="h-3 w-3" /> Read-Only Archive
                  </span>
                </div>

                <h3 className="mt-6 font-serif text-2xl sm:text-3xl font-bold text-[#221A15]">
                  Invoice History
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5D4B3E]">
                  Browse all saved bills stored in MongoDB. Click any invoice record to open the
                  bill template automatically pre-filled with saved data—locked from editing and
                  ready for instant PDF download.
                </p>
              </div>

              <div className="mt-7 flex flex-col items-start gap-2 border-t border-[#EFE5D2] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs font-semibold text-[#7C6755]">
                  {loading ? 'Loading records...' : `${stats.totalInvoices} saved invoice(s) available`}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-maroon-700 group-hover:translate-x-1 transition-transform">
                  Open History <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Recent Invoices Quick List */}
        <section className="mt-10 rounded-3xl border border-[#E6DAC2] bg-[#FFFDF8] p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-[#221A15]">
                Recent Saved Bills
              </h3>
              <p className="text-xs text-[#7C6755]">
                Click any bill to view the pre-filled template and download PDF
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="text-xs font-bold text-maroon-700 hover:underline"
            >
              View All History →
            </button>
          </div>

          {loading ? (
            <div className="py-8 text-center text-sm text-[#7C6755]">Loading recent invoices...</div>
          ) : recentInvoices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DFD1B8] bg-[#FAF6EE] py-10 text-center">
              <p className="text-sm font-semibold text-[#5D4B3E]">No invoices saved yet.</p>
              <p className="mt-1 text-xs text-[#8C7A6B]">
                Click &ldquo;Create Invoice&rdquo; above to generate your first Dwarkesh Creation tax invoice.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {recentInvoices.map((inv) => (
                  <button
                    key={inv._id}
                    type="button"
                    onClick={() => navigate(`/history/${inv._id}`)}
                    className="w-full rounded-2xl border border-[#EFE5D2] bg-[#FAF6EE]/60 p-4 text-left transition hover:border-maroon-700/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-maroon-800">{inv.invoiceNo}</span>
                      <span className="text-xs font-medium text-[#7C6755]">{inv.invoiceDate}</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-bold text-[#221A15]">
                      {inv.partyName}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-[#EAE0CC] pt-2.5">
                      <span className="text-sm font-extrabold text-[#221A15]">
                        ₹{formatINR(inv.totalAfterTax)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-maroon-50 px-2.5 py-1 text-xs font-bold text-maroon-700">
                        Open &amp; PDF
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EFE5D2] text-xs font-bold uppercase tracking-wider text-[#7C6755]">
                      <th className="py-3 px-3">Invoice No.</th>
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Party (M/s.)</th>
                      <th className="py-3 px-3">Items</th>
                      <th className="py-3 px-3 text-right">Total Amount</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4ECDC]">
                    {recentInvoices.map((inv) => (
                      <tr
                        key={inv._id}
                        onClick={() => navigate(`/history/${inv._id}`)}
                        className="cursor-pointer transition hover:bg-[#FAF6EE]"
                      >
                        <td className="py-3.5 px-3 font-bold text-maroon-800">{inv.invoiceNo}</td>
                        <td className="py-3.5 px-3 text-[#5D4B3E]">{inv.invoiceDate}</td>
                        <td className="py-3.5 px-3 font-medium text-[#221A15]">{inv.partyName}</td>
                        <td className="py-3.5 px-3 text-[#7C6755]">{inv.items?.length || 0} row(s)</td>
                        <td className="py-3.5 px-3 text-right font-bold text-[#221A15]">
                          ₹{formatINR(inv.totalAfterTax)}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-maroon-50 px-2.5 py-1 text-xs font-bold text-maroon-700">
                            Open &amp; PDF
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
