import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CopyPlus,
  Download,
  Lock,
  MessageCircle,
  Printer,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import InvoiceTemplate from '../components/InvoiceTemplate';
import ResponsiveInvoiceStage from '../components/ResponsiveInvoiceStage';
import { invoiceApi } from '../utils/api';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { shareInvoiceOnWhatsApp } from '../utils/whatsappShare';

export default function HistoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadInvoice() {
      setLoading(true);
      setError('');
      try {
        const res = await invoiceApi.getById(id);
        if (active) setInvoice(res.invoice);
      } catch (err) {
        if (active) setError(err.message || 'Could not load invoice record.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInvoice();
    return () => {
      active = false;
    };
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    setDownloading(true);
    try {
      await downloadInvoicePdf(invoice, invoice.invoiceNo);
    } catch (err) {
      setError(err.message || 'Failed to generate PDF.');
    } finally {
      setDownloading(false);
    }
  };

  const handleDuplicate = () => {
    if (!invoice) return;
    navigate('/create', { state: { duplicateFrom: invoice } });
  };

  const handleWhatsAppShare = async () => {
    if (!invoice) return;
    await shareInvoiceOnWhatsApp(invoice, invoice.partyPhone);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-14">
      <Navbar />

      {/* Top Action Bar */}
      <div className="no-print border-b border-[#E5D8C0] bg-[#FFFDF8]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs font-bold text-[#4A3B32] hover:bg-[#FAF6EE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to History
            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-lg sm:text-xl font-bold text-maroon-800">
                  {invoice ? `Invoice ${invoice.invoiceNo}` : 'Saved Tax Invoice'}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  <Lock className="h-3 w-3" /> Read-Only (Not Editable)
                </span>
              </div>
              {invoice && (
                <p className="text-[11px] text-[#7C6755]">
                  M/s. {invoice.partyName} • Saved on{' '}
                  {new Date(invoice.createdAt).toLocaleString('en-IN')}
                </p>
              )}
            </div>
          </div>

          {invoice && (
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2">
              <button
                type="button"
                onClick={handleDuplicate}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-[#FAF6EE] px-3.5 py-2.5 text-xs font-bold text-[#4A3B32] hover:bg-[#F2E9D8]"
              >
                <CopyPlus className="h-4 w-4" />
                Duplicate as New
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3.5 py-2.5 text-xs font-bold text-[#3D2E25] hover:bg-[#FAF6EE]"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-maroon-700 to-maroon-800 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-maroon-900/20 hover:from-maroon-800 hover:to-maroon-900 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {downloading ? 'Generating PDF...' : 'Download PDF'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-5xl px-3 sm:px-6 mt-6">
        {loading ? (
          <div className="rounded-2xl border border-[#E6DAC2] bg-[#FFFDF8] py-16 text-center text-sm font-medium text-[#7C6755]">
            Loading saved invoice from MongoDB...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-semibold text-red-700">
            {error}
          </div>
        ) : invoice ? (
          <ResponsiveInvoiceStage defaultFit={true}>
            <InvoiceTemplate data={invoice} readOnly={true} autoCalc={false} />
          </ResponsiveInvoiceStage>
        ) : null}
      </div>
    </div>
  );
}
