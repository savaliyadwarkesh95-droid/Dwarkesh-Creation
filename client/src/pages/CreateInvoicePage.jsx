import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkCheck,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  CopyCheck,
  Download,
  FilePlus2,
  History,
  LayoutTemplate,
  MessageCircle,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import InvoiceTemplate from '../components/InvoiceTemplate';
import ResponsiveInvoiceStage from '../components/ResponsiveInvoiceStage';
import { invoiceApi, partyApi, templateApi } from '../utils/api';
import {
  formatDateDDMMYYYY,
  numberToIndianRupeesWords,
} from '../utils/numberToWords';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { shareInvoiceOnWhatsApp } from '../utils/whatsappShare';
import {
  ACCENT_SWATCHES,
  BACKGROUND_SWATCHES,
  INVOICE_TEMPLATES,
} from '../utils/invoiceThemes';

const createEmptyRow = (sr = '') => ({
  srNo: sr,
  particulars: '',
  hsnSac: '',
  qty: '',
  rate: '',
  amount: '',
});

const buildInitialInvoice = (nextInvoiceNo = 'DC-001', savedTemplate = null) => {
  const base = {
    templateId: 'classic',
    backgroundColor: '#f6e9a6',
    accentColor: '#8f0b0b',

    headerGreeting: 'Shree Ganeshaya Namah',
    invoiceTitle: 'TAX INVOICE',
    headerPhone: 'Mo. 76987 88783',
    companyName: 'Dwarkesh Creation',
    companyTagline: 'All Types Exclusive Fancy Embroidery Work',
    companyAddress: '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
    companyGst: '24GBHPS1073M1Z8',

    partyName: '',
    partyAddressLine1: '',
    partyAddressLine2: '',
    partyGst: '',
    partyPhone: '',

    invoiceNo: nextInvoiceNo,
    invoiceDate: formatDateDDMMYYYY(new Date()),
    chNo: '',
    chDate: '',

    items: [
      createEmptyRow('1'),
      createEmptyRow(''),
      createEmptyRow(''),
      createEmptyRow(''),
      createEmptyRow(''),
      createEmptyRow(''),
    ],

    subtotal: 0,
    discountPercent: '10',
    discountAmount: 0,
    totalBeforeTax: 0,
    sgstPercent: '2.5',
    sgstAmount: 0,
    cgstPercent: '2.5',
    cgstAmount: 0,
    igstPercent: '',
    igstAmount: 0,
    totalTaxAmount: 0,
    totalAfterTax: 0,
    amountInWords: '',

    terms: [
      'Interest at 2% per month will charged amount remaining unpaid from.',
      'Complaints of any regarding this invoice must be settled within 24 hour.',
      'Subject to surat Jurisdiction.',
    ],
    forCompany: 'For, Dwarkesh Creation',
    signatoryTitle: 'Proprietor',
  };

  if (!savedTemplate) return base;

  return {
    ...base,
    templateId: savedTemplate.templateId || base.templateId,
    backgroundColor: savedTemplate.backgroundColor || base.backgroundColor,
    accentColor: savedTemplate.accentColor || base.accentColor,
    headerGreeting: savedTemplate.headerGreeting ?? base.headerGreeting,
    invoiceTitle: savedTemplate.invoiceTitle || base.invoiceTitle,
    headerPhone: savedTemplate.headerPhone ?? base.headerPhone,
    companyName: savedTemplate.companyName || base.companyName,
    companyTagline: savedTemplate.companyTagline ?? base.companyTagline,
    companyAddress: savedTemplate.companyAddress ?? base.companyAddress,
    companyGst: savedTemplate.companyGst ?? base.companyGst,
    discountPercent: savedTemplate.discountPercent ?? base.discountPercent,
    sgstPercent: savedTemplate.sgstPercent ?? base.sgstPercent,
    cgstPercent: savedTemplate.cgstPercent ?? base.cgstPercent,
    igstPercent: savedTemplate.igstPercent ?? base.igstPercent,
    terms:
      Array.isArray(savedTemplate.terms) && savedTemplate.terms.length > 0
        ? savedTemplate.terms
        : base.terms,
    forCompany: savedTemplate.forCompany || base.forCompany,
    signatoryTitle: savedTemplate.signatoryTitle || base.signatoryTitle,
  };
};

function parseNum(val) {
  if (val === '' || val === null || val === undefined) return 0;
  const cleaned = String(val).replace(/,/g, '').trim();
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function recalculateTotals(invoiceData, customWordsEdited = false) {
  const subtotal = (invoiceData.items || []).reduce(
    (sum, item) => sum + parseNum(item.amount),
    0
  );

  const discPct = parseNum(invoiceData.discountPercent);
  const discountAmount = Math.round(subtotal * (discPct / 100) * 100) / 100;
  const totalBeforeTax = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

  const sgstPct = parseNum(invoiceData.sgstPercent);
  const cgstPct = parseNum(invoiceData.cgstPercent);
  const igstPct = parseNum(invoiceData.igstPercent);

  const sgstAmount = Math.round(totalBeforeTax * (sgstPct / 100) * 100) / 100;
  const cgstAmount = Math.round(totalBeforeTax * (cgstPct / 100) * 100) / 100;
  const igstAmount = Math.round(totalBeforeTax * (igstPct / 100) * 100) / 100;

  const totalTaxAmount = Math.round((sgstAmount + cgstAmount + igstAmount) * 100) / 100;
  const totalAfterTax = Math.round((totalBeforeTax + totalTaxAmount) * 100) / 100;

  return {
    ...invoiceData,
    subtotal,
    discountAmount,
    totalBeforeTax,
    sgstAmount,
    cgstAmount,
    igstAmount,
    totalTaxAmount,
    totalAfterTax,
    amountInWords: customWordsEdited
      ? invoiceData.amountInWords
      : numberToIndianRupeesWords(totalAfterTax),
  };
}

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [invoice, setInvoice] = useState(() => buildInitialInvoice('DC-001'));
  const [savedUserTemplate, setSavedUserTemplate] = useState(null);
  const [savedParties, setSavedParties] = useState([]);
  const [showPartyManager, setShowPartyManager] = useState(false);
  const [partyForm, setPartyForm] = useState({
    partyName: '',
    partyAddressLine1: '',
    partyAddressLine2: '',
    partyGst: '',
    phone: '',
  });
  const [savingParty, setSavingParty] = useState(false);
  const [duplicateNotice, setDuplicateNotice] = useState('');
  const [autoCalc, setAutoCalc] = useState(true);
  const [wordsManuallyEdited, setWordsManuallyEdited] = useState(false);
  const [customColorsTouched, setCustomColorsTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [templateNotice, setTemplateNotice] = useState('');
  const [error, setError] = useState('');
  const [savedRecord, setSavedRecord] = useState(null);

  const handleSelectTemplate = (tpl) => {
    setInvoice((prev) => ({
      ...prev,
      templateId: tpl.id,
      ...(customColorsTouched
        ? {}
        : { backgroundColor: tpl.defaultBg, accentColor: tpl.defaultAccent }),
    }));
  };

  const handleBackgroundChange = (hex) => {
    setCustomColorsTouched(true);
    setInvoice((prev) => ({ ...prev, backgroundColor: hex }));
  };

  const handleAccentChange = (hex) => {
    setCustomColorsTouched(true);
    setInvoice((prev) => ({ ...prev, accentColor: hex }));
  };

  const applyPartyToInvoice = (party) => {
    if (!party) return;
    setInvoice((prev) => ({
      ...prev,
      partyName: party.partyName || '',
      partyAddressLine1: party.partyAddressLine1 || '',
      partyAddressLine2: party.partyAddressLine2 || '',
      partyGst: party.partyGst || '',
      partyPhone: party.phone || '',
    }));
  };

  // O(1) lookup maps + memoized autocomplete suggestions
  const { partyByIdMap, partyIdByLowerName } = useMemo(() => {
    const byId = new Map();
    const byLower = new Map();
    for (const p of savedParties) {
      byId.set(p._id, p);
      byLower.set(p.partyName.trim().toLowerCase(), p._id);
    }
    return { partyByIdMap: byId, partyIdByLowerName: byLower };
  }, [savedParties]);

  const selectedPartyId = useMemo(() => {
    const needle = invoice.partyName.trim().toLowerCase();
    return needle ? partyIdByLowerName.get(needle) || '' : '';
  }, [partyIdByLowerName, invoice.partyName]);

  const partySuggestions = useMemo(() => {
    const needle = invoice.partyName.trim().toLowerCase();
    if (needle.length < 2) return [];
    const matches = [];
    for (const p of savedParties) {
      const lower = p.partyName.toLowerCase();
      if (lower !== needle && lower.includes(needle)) {
        matches.push(p);
        if (matches.length >= 4) break;
      }
    }
    return matches;
  }, [savedParties, invoice.partyName]);

  useEffect(() => {
    let active = true;
    const duplicateSource = location.state?.duplicateFrom || null;

    async function loadInitialWorkspace() {
      try {
        const [numRes, tplRes, partyRes] = await Promise.all([
          invoiceApi.getNextNumber().catch(() => null),
          templateApi.get().catch(() => null),
          partyApi.list().catch(() => null),
        ]);
        if (!active) return;

        const nextNo = numRes?.nextInvoiceNo || 'DC-001';
        const userTpl = tplRes?.template || null;
        if (userTpl) {
          setSavedUserTemplate(userTpl);
          setCustomColorsTouched(true);
        }
        if (partyRes?.parties) {
          setSavedParties(partyRes.parties);
        }

        if (duplicateSource) {
          const clonedItems =
            Array.isArray(duplicateSource.items) && duplicateSource.items.length > 0
              ? duplicateSource.items.map((it) => ({
                  srNo: it.srNo || '',
                  particulars: it.particulars || '',
                  hsnSac: it.hsnSac || '',
                  qty: it.qty || '',
                  rate: it.rate || '',
                  amount: it.amount || '',
                }))
              : [createEmptyRow('1')];

          const draft = recalculateTotals(
            {
              ...buildInitialInvoice(nextNo, userTpl),
              templateId: duplicateSource.templateId || userTpl?.templateId || 'classic',
              backgroundColor:
                duplicateSource.backgroundColor || userTpl?.backgroundColor || '#f6e9a6',
              accentColor: duplicateSource.accentColor || userTpl?.accentColor || '#8f0b0b',
              headerGreeting: duplicateSource.headerGreeting ?? 'Shree Ganeshaya Namah',
              invoiceTitle: duplicateSource.invoiceTitle || 'TAX INVOICE',
              headerPhone: duplicateSource.headerPhone ?? 'Mo. 76987 88783',
              companyName: duplicateSource.companyName || 'Dwarkesh Creation',
              companyTagline:
                duplicateSource.companyTagline ?? 'All Types Exclusive Fancy Embroidery Work',
              companyAddress:
                duplicateSource.companyAddress ??
                '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
              companyGst: duplicateSource.companyGst ?? '24GBHPS1073M1Z8',
              partyName: duplicateSource.partyName || '',
              partyAddressLine1: duplicateSource.partyAddressLine1 || '',
              partyAddressLine2: duplicateSource.partyAddressLine2 || '',
              partyGst: duplicateSource.partyGst || '',
              partyPhone: duplicateSource.partyPhone || '',
              invoiceNo: nextNo,
              invoiceDate: formatDateDDMMYYYY(new Date()),
              chNo: '',
              chDate: '',
              items: clonedItems,
              discountPercent: duplicateSource.discountPercent ?? '10',
              sgstPercent: duplicateSource.sgstPercent ?? '2.5',
              cgstPercent: duplicateSource.cgstPercent ?? '2.5',
              igstPercent: duplicateSource.igstPercent ?? '',
              terms:
                Array.isArray(duplicateSource.terms) && duplicateSource.terms.length > 0
                  ? [...duplicateSource.terms]
                  : buildInitialInvoice(nextNo, userTpl).terms,
              forCompany: duplicateSource.forCompany || 'For, Dwarkesh Creation',
              signatoryTitle: duplicateSource.signatoryTitle || 'Proprietor',
            },
            false
          );
          setCustomColorsTouched(true);
          setInvoice(draft);
          setDuplicateNotice(
            `Duplicated from Invoice ${duplicateSource.invoiceNo} with new Invoice No. ${nextNo}.`
          );
          if (typeof window !== 'undefined' && window.history?.replaceState) {
            window.history.replaceState({}, document.title);
          }
        } else {
          setInvoice(buildInitialInvoice(nextNo, userTpl));
        }
      } catch (err) {
        console.error('Could not initialize invoice template:', err);
      }
    }
    loadInitialWorkspace();
    return () => {
      active = false;
    };
  }, [location.state]);

  const handleFieldChange = (field, value) => {
    if (field === 'amountInWords') {
      setWordsManuallyEdited(true);
    }

    setInvoice((prev) => {
      const updated = { ...prev, [field]: value };
      if (
        autoCalc &&
        ['discountPercent', 'sgstPercent', 'cgstPercent', 'igstPercent'].includes(field)
      ) {
        return recalculateTotals(updated, wordsManuallyEdited);
      }
      return updated;
    });
  };

  const handleItemChange = (index, field, value) => {
    setInvoice((prev) => {
      const nextItems = prev.items.map((item, idx) => {
        if (idx !== index) return item;
        const nextRow = { ...item, [field]: value };

        if (field === 'qty' || field === 'rate') {
          const q = parseNum(field === 'qty' ? value : item.qty);
          const r = parseNum(field === 'rate' ? value : item.rate);
          const hasQty = String(field === 'qty' ? value : item.qty).trim() !== '';
          const hasRate = String(field === 'rate' ? value : item.rate).trim() !== '';
          if (hasQty && hasRate) {
            nextRow.amount = (q * r).toFixed(2);
          } else if (!hasQty && !hasRate && !item.particulars) {
            nextRow.amount = '';
          }
        }

        if (field === 'particulars' && value.trim() && !nextRow.srNo) {
          nextRow.srNo = String(index + 1);
        }

        return nextRow;
      });

      const updated = { ...prev, items: nextItems };
      return autoCalc ? recalculateTotals(updated, wordsManuallyEdited) : updated;
    });
  };

  const handleAddRow = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyRow('')],
    }));
  };

  const handleRemoveRow = (index) => {
    setInvoice((prev) => {
      if (prev.items.length <= 1) return prev;
      const nextItems = prev.items.filter((_, idx) => idx !== index);
      const updated = { ...prev, items: nextItems };
      return autoCalc ? recalculateTotals(updated, wordsManuallyEdited) : updated;
    });
  };

  const handleTermChange = (index, value) => {
    setInvoice((prev) => ({
      ...prev,
      terms: prev.terms.map((t, i) => (i === index ? value : t)),
    }));
  };

  const handleSummaryAmountOverride = (field, value) => {
    setAutoCalc(false);
    setInvoice((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRecalculateNow = () => {
    setAutoCalc(true);
    setWordsManuallyEdited(false);
    setInvoice((prev) => recalculateTotals(prev, false));
  };

  const handleResetTemplate = async () => {
    setError('');
    setSavedRecord(null);
    setTemplateNotice('');
    setAutoCalc(true);
    setWordsManuallyEdited(false);
    setCustomColorsTouched(Boolean(savedUserTemplate));
    let nextNo = 'DC-001';
    try {
      const res = await invoiceApi.getNextNumber();
      if (res?.nextInvoiceNo) nextNo = res.nextInvoiceNo;
    } catch {
      // ignore fallback
    }
    setInvoice(buildInitialInvoice(nextNo, savedUserTemplate));
  };

  const handleSaveUserTemplate = async () => {
    setError('');
    setTemplateNotice('');
    setSavingTemplate(true);
    try {
      const res = await templateApi.save({
        templateId: invoice.templateId,
        backgroundColor: invoice.backgroundColor,
        accentColor: invoice.accentColor,
        headerGreeting: invoice.headerGreeting,
        invoiceTitle: invoice.invoiceTitle,
        headerPhone: invoice.headerPhone,
        companyName: invoice.companyName,
        companyTagline: invoice.companyTagline,
        companyAddress: invoice.companyAddress,
        companyGst: invoice.companyGst,
        discountPercent: invoice.discountPercent,
        sgstPercent: invoice.sgstPercent,
        cgstPercent: invoice.cgstPercent,
        igstPercent: invoice.igstPercent,
        terms: invoice.terms,
        forCompany: invoice.forCompany,
        signatoryTitle: invoice.signatoryTitle,
      });
      setSavedUserTemplate(res.template);
      setTemplateNotice(
        'Default template saved! Every new invoice you create will open with this header, style & color.'
      );
    } catch (err) {
      setError(err.message || 'Could not save default template.');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleRestoreFactoryTemplate = async () => {
    setError('');
    setTemplateNotice('');
    try {
      await templateApi.reset();
      setSavedUserTemplate(null);
      setCustomColorsTouched(false);
      let nextNo = invoice.invoiceNo || 'DC-001';
      setInvoice(buildInitialInvoice(nextNo, null));
      setTemplateNotice('Restored original Dwarkesh Creation default template.');
    } catch (err) {
      setError(err.message || 'Could not reset saved template.');
    }
  };

  const handleSaveCurrentParty = async () => {
    setError('');
    if (!invoice.partyName.trim()) {
      setError('Enter Party Name (M/s.) on the invoice first to save to directory.');
      return;
    }
    try {
      const res = await partyApi.save({
        partyName: invoice.partyName,
        partyAddressLine1: invoice.partyAddressLine1,
        partyAddressLine2: invoice.partyAddressLine2,
        partyGst: invoice.partyGst,
        phone: invoice.partyPhone,
      });
      setSavedParties((prev) => {
        const filtered = prev.filter((p) => p._id !== res.party._id);
        return [res.party, ...filtered];
      });
      setTemplateNotice(`Saved party "${res.party.partyName}" to your quick-fill directory.`);
    } catch (err) {
      setError(err.message || 'Could not save party.');
    }
  };

  const handlePartyFormSubmit = async (e) => {
    e.preventDefault();
    if (!partyForm.partyName.trim()) return;
    setSavingParty(true);
    try {
      const res = await partyApi.save(partyForm);
      setSavedParties((prev) => {
        const filtered = prev.filter((p) => p._id !== res.party._id);
        return [res.party, ...filtered];
      });
      setPartyForm({
        partyName: '',
        partyAddressLine1: '',
        partyAddressLine2: '',
        partyGst: '',
        phone: '',
      });
    } catch (err) {
      setError(err.message || 'Failed to save party.');
    } finally {
      setSavingParty(false);
    }
  };

  const handleDeleteParty = async (partyId) => {
    try {
      await partyApi.remove(partyId);
      setSavedParties((prev) => prev.filter((p) => p._id !== partyId));
    } catch (err) {
      setError(err.message || 'Could not remove party.');
    }
  };

  const handleSaveAndDownload = async () => {
    setError('');
    setDuplicateNotice('');

    if (!invoice.partyName.trim()) {
      setError('Please enter Party Name (M/s.) before saving.');
      return;
    }
    if (!invoice.invoiceNo.trim()) {
      setError('Please enter Invoice No. before saving.');
      return;
    }
    if (!invoice.invoiceDate.trim()) {
      setError('Please enter Invoice Date before saving.');
      return;
    }

    const nonEmptyItems = invoice.items.filter(
      (it) =>
        it.particulars.trim() ||
        it.hsnSac.trim() ||
        it.qty.trim() ||
        it.rate.trim() ||
        it.amount.trim()
    );

    if (nonEmptyItems.length === 0) {
      setError('Please fill in at least one item row in Particulars.');
      return;
    }

    const payload = {
      ...invoice,
      subtotal: parseNum(invoice.subtotal),
      discountAmount: parseNum(invoice.discountAmount),
      totalBeforeTax: parseNum(invoice.totalBeforeTax),
      sgstAmount: parseNum(invoice.sgstAmount),
      cgstAmount: parseNum(invoice.cgstAmount),
      igstAmount: parseNum(invoice.igstAmount),
      totalTaxAmount: parseNum(invoice.totalTaxAmount),
      totalAfterTax: parseNum(invoice.totalAfterTax),
    };

    setSaving(true);
    try {
      const res = await invoiceApi.create(payload);
      setSavedRecord(res.invoice);
      // Refresh saved parties list (invoice save auto-saves party)
      partyApi
        .list()
        .then((pRes) => pRes?.parties && setSavedParties(pRes.parties))
        .catch(() => {});
      // Generate & download crisp vector A4 PDF right after saving to MongoDB
      await downloadInvoicePdf(res.invoice, res.invoice.invoiceNo);
    } catch (err) {
      setError(err.message || 'Failed to save invoice.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadAgain = async () => {
    await downloadInvoicePdf(
      savedRecord || invoice,
      savedRecord?.invoiceNo || invoice.invoiceNo
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] pb-14">
      <Navbar />

      {/* Top Sticky Action Bar */}
      <div className="no-print border-b border-[#E5D8C0] bg-[#FFFDF8]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs font-bold text-[#4A3B32] transition hover:bg-[#FAF6EE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </button>
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-bold text-maroon-800">
                Create Tax Invoice
              </h1>
              <p className="text-[11px] text-[#7C6755]">
                Click any field on the bill to edit • Save stores in MongoDB &amp; generates A4 PDF
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleAddRow}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs font-bold text-[#3D2E25] transition hover:border-maroon-700/40 hover:bg-[#FAF6EE]"
            >
              <Plus className="h-3.5 w-3.5 text-maroon-700" />
              Add Row
            </button>

            <button
              type="button"
              onClick={handleRecalculateNow}
              title="Auto-calculate totals from items & tax percentages"
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                autoCalc
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              {autoCalc ? 'Auto-Calc ON' : 'Recalculate'}
            </button>

            <button
              type="button"
              onClick={handleResetTemplate}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs font-bold text-[#5C493E] transition hover:bg-[#FAF6EE]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleSaveUserTemplate}
              disabled={savingTemplate}
              title="Save current header details, template style, and background color as your default for future invoices"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950 shadow-sm transition hover:bg-amber-100 disabled:opacity-60"
            >
              <BookmarkCheck className="h-3.5 w-3.5 text-amber-700" />
              {savingTemplate ? 'Saving...' : 'Save Template'}
            </button>

            <button
              type="button"
              onClick={handleSaveAndDownload}
              disabled={saving}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-maroon-700 to-maroon-800 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-maroon-900/20 transition hover:from-maroon-800 hover:to-maroon-900 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving & Generating PDF...' : 'Save & Download PDF'}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-3 sm:px-6 mt-6">
        {/* Error Banner */}
        {error && (
          <div className="no-print mb-5 rounded-2xl border border-red-300 bg-red-50 px-5 py-3.5 text-sm font-semibold text-red-800 shadow-sm">
            {error}
          </div>
        )}

        {/* Template Saved Banner */}
        {templateNotice && (
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm font-semibold text-amber-950 shadow-sm">
            <div className="flex items-center gap-2.5">
              <BookmarkCheck className="h-5 w-5 shrink-0 text-amber-700" />
              <span>{templateNotice}</span>
            </div>
            {savedUserTemplate && (
              <button
                type="button"
                onClick={handleRestoreFactoryTemplate}
                className="rounded-lg border border-amber-400/70 bg-white px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
              >
                Restore Original Default
              </button>
            )}
          </div>
        )}

        {/* Duplicate Notice Banner */}
        {duplicateNotice && (
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-300 bg-sky-50 px-5 py-3 text-xs sm:text-sm font-semibold text-sky-950 shadow-sm">
            <div className="flex items-center gap-2">
              <CopyCheck className="h-4 w-4 shrink-0 text-sky-700" />
              <span>{duplicateNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setDuplicateNotice('')}
              className="rounded-lg p-1 text-sky-700 hover:bg-sky-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Saved Confirmation Banner */}
        {savedRecord && (
          <div className="no-print mb-6 flex flex-col gap-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Invoice {savedRecord.invoiceNo} Saved &amp; PDF Downloaded!
                </h3>
                <p className="mt-0.5 text-xs text-emerald-800">
                  Stored permanently in MongoDB History under M/s. {savedRecord.partyName}.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadAgain}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF Again
              </button>
              <button
                type="button"
                onClick={() =>
                  shareInvoiceOnWhatsApp(
                    savedRecord,
                    savedRecord.partyPhone || invoice.partyPhone
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#15803D]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Share on WhatsApp
              </button>
              <button
                type="button"
                onClick={() => navigate(`/history/${savedRecord._id}`)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700/30 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                <History className="h-3.5 w-3.5" />
                Open in History
              </button>
              <button
                type="button"
                onClick={handleResetTemplate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3.5 py-2 text-xs font-bold text-[#3D2E25] hover:bg-[#FAF6EE]"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                Create Next Bill
              </button>
            </div>
          </div>
        )}

        {/* Saved Party Auto-Fill Bar */}
        <section className="no-print mb-5 rounded-2xl border border-[#E5D8C0] bg-[#FFFDF8] p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C493E] shrink-0">
                <Users className="h-4 w-4 text-maroon-700" />
                Party Auto-Fill
              </span>
              <select
                value={selectedPartyId}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    setInvoice((prev) => ({
                      ...prev,
                      partyName: '',
                      partyAddressLine1: '',
                      partyAddressLine2: '',
                      partyGst: '',
                      partyPhone: '',
                    }));
                    return;
                  }
                  const chosen = partyByIdMap.get(val);
                  if (chosen) applyPartyToInvoice(chosen);
                }}
                className="w-full sm:max-w-sm rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#221A15] outline-none focus:border-maroon-700"
              >
                <option value="">
                  {savedParties.length > 0
                    ? `Select saved party (${savedParties.length} saved)...`
                    : 'No saved parties yet — saved automatically when you bill'}
                </option>
                {savedParties.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.partyName}
                    {p.partyGst ? ` (${p.partyGst})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveCurrentParty}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs font-bold text-[#3D2E25] hover:border-maroon-700/40 hover:bg-[#FAF6EE]"
              >
                <UserPlus className="h-3.5 w-3.5 text-maroon-700" />
                Save Current Party
              </button>
              <button
                type="button"
                onClick={() => setShowPartyManager((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD0B8] bg-[#FAF6EE] px-3 py-2 text-xs font-bold text-maroon-800 hover:bg-[#F2E9D8]"
              >
                <Building2 className="h-3.5 w-3.5" />
                {showPartyManager ? 'Hide Directory' : `Manage (${savedParties.length})`}
              </button>
            </div>
          </div>

          {/* Live autocomplete suggestion chips when typing M/s. */}
          {partySuggestions.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EFE5D2] pt-2.5">
              <span className="text-[11px] font-bold text-[#7C6755]">Suggestions:</span>
              {partySuggestions.map((p) => (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => applyPartyToInvoice(p)}
                  className="inline-flex items-center gap-1 rounded-full border border-maroon-700/25 bg-maroon-50 px-3 py-1 text-xs font-bold text-maroon-800 hover:bg-maroon-100"
                >
                  {p.partyName}
                  {p.partyGst ? ` • ${p.partyGst}` : ''}
                </button>
              ))}
            </div>
          )}

          {/* Collapsible Party Directory Manager */}
          {showPartyManager && (
            <div className="mt-4 border-t border-[#EFE5D2] pt-4 space-y-4">
              <form
                onSubmit={handlePartyFormSubmit}
                className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6"
              >
                <input
                  type="text"
                  value={partyForm.partyName}
                  onChange={(e) =>
                    setPartyForm((prev) => ({ ...prev, partyName: e.target.value }))
                  }
                  placeholder="Party Name (M/s.) *"
                  required
                  className="rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs outline-none focus:border-maroon-700 lg:col-span-2"
                />
                <input
                  type="text"
                  value={partyForm.partyGst}
                  onChange={(e) =>
                    setPartyForm((prev) => ({ ...prev, partyGst: e.target.value.toUpperCase() }))
                  }
                  placeholder="Party GSTIN"
                  className="rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs uppercase outline-none focus:border-maroon-700"
                />
                <input
                  type="tel"
                  value={partyForm.phone}
                  onChange={(e) =>
                    setPartyForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="WhatsApp / Mobile"
                  className="rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs outline-none focus:border-maroon-700"
                />
                <input
                  type="text"
                  value={partyForm.partyAddressLine1}
                  onChange={(e) =>
                    setPartyForm((prev) => ({ ...prev, partyAddressLine1: e.target.value }))
                  }
                  placeholder="Address Line 1"
                  className="rounded-xl border border-[#DDD0B8] bg-white px-3 py-2 text-xs outline-none focus:border-maroon-700"
                />
                <button
                  type="submit"
                  disabled={savingParty}
                  className="rounded-xl bg-maroon-700 px-3 py-2 text-xs font-bold text-white hover:bg-maroon-800 disabled:opacity-60"
                >
                  {savingParty ? 'Saving...' : '+ Add Party'}
                </button>
              </form>

              {savedParties.length > 0 && (
                <div className="max-h-52 overflow-y-auto divide-y divide-[#EFE5D2] rounded-xl border border-[#EFE5D2] bg-white">
                  {savedParties.map((p) => (
                    <div
                      key={p._id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#221A15]">{p.partyName}</p>
                        <p className="text-[11px] text-[#7C6755]">
                          {[p.partyAddressLine1, p.partyAddressLine2, p.partyGst && `GST: ${p.partyGst}`]
                            .filter(Boolean)
                            .join(' • ') || 'No extra details'}
                          {p.phone && (
                            <span className="ml-2 inline-flex items-center gap-0.5 font-semibold text-emerald-700">
                              <Phone className="h-3 w-3" /> {p.phone}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => applyPartyToInvoice(p)}
                          className="rounded-lg bg-maroon-50 px-2.5 py-1 text-[11px] font-bold text-maroon-800 hover:bg-maroon-100"
                        >
                          Fill Bill
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteParty(p._id)}
                          title="Delete saved party"
                          className="rounded-lg p-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Design Studio: Template & Background Color Controls */}
        <section className="no-print mb-6 rounded-2xl border border-[#E5D8C0] bg-[#FFFDF8] p-4 sm:p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Template Switcher (3 templates) */}
            <div className="lg:col-span-7">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5C493E]">
                <LayoutTemplate className="h-4 w-4 text-maroon-700" />
                Invoice Template Style
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {INVOICE_TEMPLATES.map((tpl) => {
                  const active = (invoice.templateId || 'classic') === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl)}
                      className={`relative rounded-xl border-2 p-3 text-left transition-all ${
                        active
                          ? 'border-maroon-700 bg-maroon-50/70 shadow-sm'
                          : 'border-[#E6DAC2] bg-white hover:border-maroon-700/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-extrabold text-[#221A15]">
                          {tpl.name}
                        </span>
                        {tpl.id !== 'classic' && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                            Modern
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#6E5D4F]">
                        {tpl.description}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: tpl.defaultBg }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: tpl.defaultAccent }}
                        />
                        {active && (
                          <span className="ml-auto inline-flex items-center gap-0.5 text-[10px] font-bold text-maroon-700">
                            <Check className="h-3 w-3" /> Selected
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Background Color & Accent Color Picker */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3 border-t border-[#EFE5D2] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C493E]">
                    <Palette className="h-4 w-4 text-maroon-700" />
                    Paper Background Color
                  </span>
                  <span className="font-mono text-[11px] font-semibold uppercase text-[#7C6755]">
                    {invoice.backgroundColor}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {BACKGROUND_SWATCHES.map((sw) => {
                    const selected =
                      (invoice.backgroundColor || '').toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() => handleBackgroundChange(sw.hex)}
                        className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                          selected
                            ? 'border-maroon-700 ring-2 ring-maroon-700/35 ring-offset-1'
                            : 'border-[#C9BA9F]'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      >
                        {selected && <Check className="h-3.5 w-3.5 text-maroon-800" />}
                      </button>
                    );
                  })}

                  <label
                    title="Pick any custom background color"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DDD0B8] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4A3B32] hover:border-maroon-700/50"
                  >
                    <input
                      type="color"
                      value={invoice.backgroundColor || '#f6e9a6'}
                      onChange={(e) => handleBackgroundChange(e.target.value)}
                      className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                    />
                    Custom
                  </label>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E5D4F]">
                    Accent / Theme Ink
                  </span>
                  <span className="font-mono text-[11px] font-semibold uppercase text-[#7C6755]">
                    {invoice.accentColor}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_SWATCHES.map((sw) => {
                    const selected =
                      (invoice.accentColor || '').toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() => handleAccentChange(sw.hex)}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                          selected
                            ? 'border-[#1F1A17] ring-2 ring-black/20 ring-offset-1'
                            : 'border-black/15'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      >
                        {selected && <Check className="h-3 w-3 text-white" />}
                      </button>
                    );
                  })}

                  <label
                    title="Pick any custom theme ink color"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DDD0B8] bg-white px-2 py-0.5 text-[11px] font-bold text-[#4A3B32] hover:border-maroon-700/50"
                  >
                    <input
                      type="color"
                      value={invoice.accentColor || '#8f0b0b'}
                      onChange={(e) => handleAccentChange(e.target.value)}
                      className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                    />
                    Ink
                  </label>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Editable Invoice Template Canvas */}
        <ResponsiveInvoiceStage defaultFit={true}>
          <InvoiceTemplate
            data={invoice}
            readOnly={false}
            autoCalc={autoCalc}
            onFieldChange={handleFieldChange}
            onItemChange={handleItemChange}
            onRemoveItem={handleRemoveRow}
            onTermChange={handleTermChange}
            onSummaryAmountOverride={handleSummaryAmountOverride}
          />
        </ResponsiveInvoiceStage>
      </div>
    </div>
  );
}
