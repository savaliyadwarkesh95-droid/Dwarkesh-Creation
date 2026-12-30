import { formatINR } from './numberToWords';
import { downloadInvoicePdf } from './pdfGenerator';

function normalizeWhatsAppPhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppInvoiceMessage(invoiceData) {
  const company = invoiceData.companyName || 'Dwarkesh Creation';
  const invoiceNo = invoiceData.invoiceNo || '-';
  const date = invoiceData.invoiceDate || '-';
  const party = invoiceData.partyName || '-';
  const beforeTax = formatINR(Number(invoiceData.totalBeforeTax) || 0);
  const tax = formatINR(Number(invoiceData.totalTaxAmount) || 0);
  const total = formatINR(Number(invoiceData.totalAfterTax) || 0);

  return [
    `*TAX INVOICE — ${company}*`,
    `Invoice No.: *${invoiceNo}*`,
    `Date: ${date}`,
    `Party (M/s.): ${party}`,
    `Taxable Amount: Rs. ${beforeTax}`,
    `Total GST: Rs. ${tax}`,
    `*Grand Total: Rs. ${total}*`,
    '',
    'Thank you for your business!',
  ].join('\n');
}

/**
 * Shares an invoice summary (and PDF file via native Share Sheet on supported mobile devices)
 * or opens WhatsApp directly with pre-filled invoice summary.
 */
export async function shareInvoiceOnWhatsApp(invoiceData, phoneOverride = '') {
  if (!invoiceData) return { mode: 'none' };

  const text = buildWhatsAppInvoiceMessage(invoiceData);
  const phone = normalizeWhatsAppPhone(phoneOverride || invoiceData.partyPhone);

  // On supported mobile browsers (Android/iOS), try sharing the actual PDF file directly
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    typeof File !== 'undefined'
  ) {
    try {
      const pdf = await downloadInvoicePdf(invoiceData, invoiceData.invoiceNo, {
        download: false,
      });
      const pdfBlob = pdf.output('blob');
      const safeNo = String(invoiceData.invoiceNo || 'Invoice')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_');
      const pdfFile = new File([pdfBlob], `Dwarkesh_Tax_Invoice_${safeNo}.pdf`, {
        type: 'application/pdf',
      });

      if (navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Tax Invoice ${invoiceData.invoiceNo}`,
          text,
          files: [pdfFile],
        });
        return { mode: 'native-file' };
      }
    } catch (err) {
      if (err?.name === 'AbortError') return { mode: 'cancelled' };
      // Fall back to wa.me URL below
    }
  }

  const encoded = encodeURIComponent(text);
  const waUrl = phone
    ? `https://wa.me/${phone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;

  window.open(waUrl, '_blank', 'noopener,noreferrer');
  return { mode: 'wa-link' };
}

