import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  Download,
  Eye,
  FilePlus2,
  Lock,
  Search,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { invoiceApi } from '../utils/api';
import { formatINR } from '../utils/numberToWords';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { getTemplateMeta } from '../utils/invoiceThemes';

export default function HistoryListPage() {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await invoiceApi.list({ search, sort });
        if (active) setInvoices(res.invoices || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load invoice history.');
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, sort]);

  const handleQuickDownload = async (e, inv) => {
    e.stopPropagation();
    setDownloadingId(inv._id);
    try {
      await downloadInvoicePdf(inv, inv.invoiceNo);
    } catch (err) {
      setError(err.message || 'Could not generate PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-14">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3 py-1.5 text-xs font-bold text-[#4A3B32] hover:bg-[#FAF6EE]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Dashboard
              </button>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                <Lock className="h-3 w-3" /> Read-Only • Download Only
              </span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-bold text-[#221A15]">
              Invoice History
            </h1>
            <p className="mt-1 text-sm text-[#6E5D4F]">
              Click any saved invoice to auto-fill the bill template in read-only mode and download its PDF.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/create')}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-maroon-700 to-maroon-800 px-5 py-3 text-sm font-bold text-white shadow-md shadow-maroon-900/15 hover:from-maroon-800 hover:to-maroon-900"
          >
            <FilePlus2 className="h-4 w-4" />
            Create New Invoice
          </button>
        </div>

        {/* Search & Sort Controls */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#E6DAC2] bg-[#FFFDF8] p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Invoice No., Party (M/s.), Party GST, Ch. No., or Date..."
              className="w-full rounded-xl border border-[#DDD0B8] bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/15"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-[#7C6755]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-[#DDD0B8] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#3D2E25] outline-none focus:border-maroon-700"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* History Table */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-[#E6DAC2] bg-[#FFFDF8] shadow-sm">
          {loading ? (
            <div className="py-16 text-center text-sm font-medium text-[#7C6755]">
              Loading saved invoices from MongoDB...
            </div>
          ) : invoices.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-base font-bold text-[#3D2E25]">No saved invoices found</p>
              <p className="mt-1 text-sm text-[#7C6755]">
                {search
                  ? 'Try clearing your search filter or searching with a different keyword.'
                  : 'Create your first invoice and it will appear here automatically.'}
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="divide-y divide-[#EFE5D2] md:hidden">
                {invoices.map((inv) => {
                  const tplMeta = getTemplateMeta(inv.templateId);
                  return (
                    <div
                      key={inv._id}
                      onClick={() => navigate(`/history/${inv._id}`)}
                      className="cursor-pointer p-4 transition hover:bg-[#FAF6EE]/80"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-sm font-extrabold text-maroon-800">
                            {inv.invoiceNo}
                          </span>
                          <span className="ml-2 text-xs font-medium text-[#6E5D4F]">
                            • {inv.invoiceDate}
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-[#221A15]">
                          ₹{formatINR(inv.totalAfterTax)}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm font-bold text-[#221A15]">
                        {inv.partyName}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#6E5D4F]">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C0] bg-[#FAF6EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#4A3B32]">
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/20"
                            style={{ backgroundColor: inv.backgroundColor || tplMeta.defaultBg }}
                          />
                          {tplMeta.name}
                        </span>
                        {inv.partyGst && (
                          <span className="font-mono text-[11px]">GST: {inv.partyGst}</span>
                        )}
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/history/${inv._id}`);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs font-bold text-[#3D2E25]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Bill
                        </button>
                        <button
                          type="button"
                          disabled={downloadingId === inv._id}
                          onClick={(e) => handleQuickDownload(e, inv)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-maroon-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-60"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {downloadingId === inv._id ? 'Exporting...' : 'Download PDF'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6DAC2] bg-[#FAF6EE] text-xs font-bold uppercase tracking-wider text-[#6E5D4F]">
                      <th className="py-3.5 px-4">Invoice No.</th>
                      <th className="py-3.5 px-4">Invoice Date</th>
                      <th className="py-3.5 px-4">Party Name (M/s.)</th>
                      <th className="py-3.5 px-4">Template</th>
                      <th className="py-3.5 px-4">Party GST</th>
                      <th className="py-3.5 px-4 text-right">Total After Tax</th>
                      <th className="py-3.5 px-4 text-right">Actions (Read-Only)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2E9D8]">
                    {invoices.map((inv) => {
                      const tplMeta = getTemplateMeta(inv.templateId);
                      return (
                      <tr
                        key={inv._id}
                        onClick={() => navigate(`/history/${inv._id}`)}
                        className="cursor-pointer transition hover:bg-[#FAF6EE]/85"
                      >
                        <td className="py-4 px-4 font-extrabold text-maroon-800">
                          {inv.invoiceNo}
                        </td>
                        <td className="py-4 px-4 text-[#4A3B32]">{inv.invoiceDate}</td>
                        <td className="py-4 px-4 font-semibold text-[#221A15]">
                          {inv.partyName}
                        </td>
                        <td className="py-4 px-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D8C0] bg-[#FAF6EE] px-2.5 py-1 text-[11px] font-semibold text-[#4A3B32]">
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/20"
                              style={{ backgroundColor: inv.backgroundColor || tplMeta.defaultBg }}
                            />
                            {tplMeta.name}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-mono text-xs text-[#6E5D4F]">
                          {inv.partyGst || '—'}
                        </td>
                        <td className="py-4 px-4 text-right font-extrabold text-[#221A15]">
                          ₹{formatINR(inv.totalAfterTax)}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/history/${inv._id}`);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#DDD0B8] bg-white px-3 py-1.5 text-xs font-bold text-[#3D2E25] transition hover:border-maroon-700/40 hover:text-maroon-800"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View Bill
                            </button>

                            <button
                              type="button"
                              disabled={downloadingId === inv._id}
                              onClick={(e) => handleQuickDownload(e, inv)}
                              className="inline-flex items-center gap-1 rounded-lg bg-maroon-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-maroon-800 disabled:opacity-60"
                            >
                              <Download className="h-3.5 w-3.5" />
                              {downloadingId === inv._id ? 'Exporting...' : 'PDF'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
