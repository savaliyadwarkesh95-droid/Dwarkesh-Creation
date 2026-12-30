/**
 * Extracts a YYYY-MM month key from an invoice's invoiceDate (DD/MM/YYYY or YYYY-MM-DD)
 * falling back to createdAt timestamp.
 */
export function getInvoiceMonthKey(invoice) {
  const rawDate = String(invoice?.invoiceDate || '').trim();

  // DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = rawDate.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
  if (dmyMatch) {
    const month = dmyMatch[2].padStart(2, '0');
    const year = dmyMatch[3];
    if (Number(month) >= 1 && Number(month) <= 12) {
      return `${year}-${month}`;
    }
  }

  // YYYY-MM-DD
  const ymdMatch = rawDate.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);
  if (ymdMatch) {
    const year = ymdMatch[1];
    const month = ymdMatch[2].padStart(2, '0');
    return `${year}-${month}`;
  }

  if (invoice?.createdAt) {
    const d = new Date(invoice.createdAt);
    if (!Number.isNaN(d.getTime())) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }
  }
  return '';
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return 'All Months';
  const [y, m] = monthKey.split('-');
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

function escapeCsvCell(val) {
  let str = String(val ?? '');
  // Neutralize formula injection in Excel/Sheets
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates and downloads an Excel-compatible UTF-8 BOM CSV GST report.
 */
export function exportGstReportCsv(invoices, monthKey = '') {
  const headers = [
    'Invoice No.',
    'Invoice Date',
    'Challan No.',
    'Challan Date',
    'Party Name (M/s.)',
    'Party GSTIN',
    'HSN/SAC Summary',
    'Subtotal',
    'Discount (%)',
    'Discount Amount',
    'Taxable Value (Before Tax)',
    'SGST (%)',
    'SGST Amount',
    'CGST (%)',
    'CGST Amount',
    'IGST (%)',
    'IGST Amount',
    'Total Tax Amount',
    'Grand Total (After Tax)',
  ];

  let sumSubtotal = 0;
  let sumDiscount = 0;
  let sumTaxable = 0;
  let sumSgst = 0;
  let sumCgst = 0;
  let sumIgst = 0;
  let sumTotalTax = 0;
  let sumGrand = 0;

  const rows = (invoices || []).map((inv) => {
    const subtotal = Number(inv.subtotal) || 0;
    const discountAmt = Number(inv.discountAmount) || 0;
    const taxable = Number(inv.totalBeforeTax) || 0;
    const sgstAmt = Number(inv.sgstAmount) || 0;
    const cgstAmt = Number(inv.cgstAmount) || 0;
    const igstAmt = Number(inv.igstAmount) || 0;
    const totalTax = Number(inv.totalTaxAmount) || 0;
    const grandTotal = Number(inv.totalAfterTax) || 0;

    sumSubtotal += subtotal;
    sumDiscount += discountAmt;
    sumTaxable += taxable;
    sumSgst += sgstAmt;
    sumCgst += cgstAmt;
    sumIgst += igstAmt;
    sumTotalTax += totalTax;
    sumGrand += grandTotal;

    const hsnCodes = Array.from(
      new Set(
        (inv.items || [])
          .map((it) => String(it.hsnSac || '').trim())
          .filter(Boolean)
      )
    ).join('; ');

    return [
      inv.invoiceNo || '',
      inv.invoiceDate || '',
      inv.chNo || '',
      inv.chDate || '',
      inv.partyName || '',
      inv.partyGst || '',
      hsnCodes,
      subtotal.toFixed(2),
      inv.discountPercent || '0',
      discountAmt.toFixed(2),
      taxable.toFixed(2),
      inv.sgstPercent || '0',
      sgstAmt.toFixed(2),
      inv.cgstPercent || '0',
      cgstAmt.toFixed(2),
      inv.igstPercent || '0',
      igstAmt.toFixed(2),
      totalTax.toFixed(2),
      grandTotal.toFixed(2),
    ];
  });

  const totalsRow = [
    'TOTAL',
    `${invoices.length} Invoice(s)`,
    '',
    '',
    monthKey ? formatMonthLabel(monthKey) : 'All Months',
    '',
    '',
    sumSubtotal.toFixed(2),
    '',
    sumDiscount.toFixed(2),
    sumTaxable.toFixed(2),
    '',
    sumSgst.toFixed(2),
    '',
    sumCgst.toFixed(2),
    '',
    sumIgst.toFixed(2),
    sumTotalTax.toFixed(2),
    sumGrand.toFixed(2),
  ];

  const csvLines = [headers, ...rows, totalsRow]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([`\uFEFF${csvLines}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const suffix = monthKey ? monthKey : 'All_Months';
  link.href = url;
  link.setAttribute('download', `Dwarkesh_GST_Report_${suffix}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

