import { formatINR } from './numberToWords';
import { hexToRgb, isDarkHex, mixRgb } from './invoiceThemes';

function sanitizePdfText(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/₹/g, 'Rs. ')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .trim();
}

function formatAmount(val, showZero = false) {
  if (val === '' || val === null || val === undefined) return showZero ? '0.00' : '';
  const num = Number(String(val).replace(/,/g, '').trim());
  if (!Number.isFinite(num)) return sanitizePdfText(val);
  if (!showZero && num === 0) return '';
  return formatINR(num);
}

function getThemeColors(data) {
  const bgHex = data.backgroundColor || '#f6e9a6';
  const accentHex = data.accentColor || '#8f0b0b';
  const darkPaper = isDarkHex(bgHex);

  const paperRgb = hexToRgb(bgHex, [246, 233, 166]);
  const accentRgb = hexToRgb(accentHex, [143, 11, 11]);
  const primaryRgb = darkPaper ? [253, 230, 138] : accentRgb;
  const inkRgb = darkPaper ? [248, 245, 239] : [43, 4, 4];
  const tintRgb = darkPaper
    ? mixRgb(paperRgb, [255, 255, 255], 0.08)
    : mixRgb(paperRgb, accentRgb, 0.06);
  const strongTintRgb = darkPaper
    ? mixRgb(paperRgb, [255, 255, 255], 0.14)
    : mixRgb(paperRgb, accentRgb, 0.12);
  const borderSoftRgb = darkPaper
    ? mixRgb(paperRgb, [255, 255, 255], 0.25)
    : mixRgb(paperRgb, accentRgb, 0.28);

  return {
    paperRgb,
    accentRgb,
    primaryRgb,
    inkRgb,
    tintRgb,
    strongTintRgb,
    borderSoftRgb,
    darkPaper,
  };
}

function filterItems(rawItems) {
  if (!Array.isArray(rawItems)) return [];
  return rawItems.filter(
    (it) =>
      sanitizePdfText(it.particulars) ||
      sanitizePdfText(it.hsnSac) ||
      sanitizePdfText(it.qty) ||
      sanitizePdfText(it.rate) ||
      sanitizePdfText(it.amount)
  );
}

function getSummaryRows(data) {
  const discPct = sanitizePdfText(data.discountPercent || '0');
  const sgstPct = sanitizePdfText(data.sgstPercent || '0');
  const cgstPct = sanitizePdfText(data.cgstPercent || '0');
  const igstPct = sanitizePdfText(data.igstPercent || '');

  return [
    {
      label: 'Discount',
      dots: '.....',
      pctText: `${discPct} %`,
      pctBracket: `(${discPct}%)`,
      value: formatAmount(data.discountAmount, false),
      small: false,
      isTotal: false,
    },
    {
      label: 'Total Amount Before Tax',
      dots: '',
      pctText: '',
      pctBracket: '',
      value: formatAmount(data.totalBeforeTax, true),
      small: true,
      isTotal: false,
    },
    {
      label: 'SGST',
      dots: '.....',
      pctText: `${sgstPct} %`,
      pctBracket: `(${sgstPct}%)`,
      value: formatAmount(data.sgstAmount, false),
      small: false,
      isTotal: false,
    },
    {
      label: 'CGST',
      dots: '.....',
      pctText: `${cgstPct} %`,
      pctBracket: `(${cgstPct}%)`,
      value: formatAmount(data.cgstAmount, false),
      small: false,
      isTotal: false,
    },
    {
      label: 'IGST',
      dots: '.............',
      pctText: igstPct ? `${igstPct} %` : '%',
      pctBracket: igstPct ? `(${igstPct}%)` : '(0%)',
      value: formatAmount(data.igstAmount, false),
      small: false,
      isTotal: false,
    },
    {
      label: 'Total Tax Amount',
      dots: '',
      pctText: '',
      pctBracket: '',
      value: formatAmount(data.totalTaxAmount, true),
      small: false,
      isTotal: false,
    },
    {
      label: 'Total Amount After Tax',
      dots: '',
      pctText: '',
      pctBracket: '',
      value: formatAmount(data.totalAfterTax, true),
      small: true,
      isTotal: true,
    },
  ];
}

function getTermsList(data) {
  return Array.isArray(data.terms) && data.terms.length > 0
    ? data.terms
    : [
        'Interest at 2% per month will charged amount remaining unpaid from.',
        'Complaints of any regarding this invoice must be settled within 24 hour.',
        'Subject to surat Jurisdiction.',
      ];
}

function fitSingleLineText(pdf, text, x, y, maxWidth, startSize = 9.2, minSize = 6.8) {
  if (!text) return;
  let size = startSize;
  pdf.setFontSize(size);
  while (pdf.getTextWidth(text) > maxWidth && size > minSize) {
    size -= 0.4;
    pdf.setFontSize(size);
  }
  pdf.text(text, x, y, { maxWidth });
}

// ============================================================================
// RENDERER 1: CLASSIC HERITAGE
// ============================================================================
function renderClassicPdf(pdf, data, items, theme) {
  const { paperRgb, accentRgb, primaryRgb, inkRgb, strongTintRgb, borderSoftRgb } = theme;

  const drawShell = () => {
    pdf.setFillColor(...paperRgb);
    pdf.rect(0, 0, 210, 297, 'F');

    pdf.setDrawColor(...primaryRgb);
    pdf.setLineWidth(0.75);
    pdf.roundedRect(6, 6, 198, 285, 3.5, 3.5, 'S');

    pdf.setFillColor(...accentRgb);
    pdf.roundedRect(80, 6, 50, 8.5, 2, 2, 'F');
    pdf.rect(80, 6, 50, 3, 'F');

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13.5);
    pdf.text(sanitizePdfText(data.invoiceTitle || 'TAX INVOICE'), 105, 11.9, { align: 'center' });

    pdf.setTextColor(...primaryRgb);
    pdf.setFontSize(9.5);
    pdf.text(sanitizePdfText(data.headerGreeting || 'Shree Ganeshaya Namah'), 10, 11.8);
    pdf.setFontSize(10);
    pdf.text(sanitizePdfText(data.headerPhone || 'Mo. 76987 88783'), 200, 11.8, { align: 'right' });

    pdf.setFont('times', 'bold');
    pdf.setFontSize(31);
    pdf.text(sanitizePdfText(data.companyName || 'Dwarkesh Creation'), 105, 26.8, { align: 'center' });

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(
      sanitizePdfText(data.companyTagline || 'All Types Exclusive Fancy Embroidery Work'),
      105,
      33.6,
      { align: 'center' }
    );

    pdf.setLineWidth(0.55);
    pdf.line(6, 37.5, 204, 37.5);
    pdf.setFontSize(10.5);
    pdf.text(
      sanitizePdfText(data.companyAddress || '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.'),
      105,
      42.8,
      { align: 'center' }
    );

    pdf.setDrawColor(...primaryRgb);
    pdf.roundedRect(59, 46, 92, 7.6, 2.5, 2.5, 'S');
    pdf.setFillColor(...paperRgb);
    pdf.rect(58.5, 45.2, 93, 2.2, 'F');
    pdf.line(6, 46, 204, 46);
    pdf.line(59, 46, 59, 49);
    pdf.line(151, 46, 151, 49);

    pdf.setTextColor(...primaryRgb);
    pdf.setFontSize(11);
    pdf.text(`GST No. : ${sanitizePdfText(data.companyGst || '24GBHPS1073M1Z8')}`, 105, 51.4, {
      align: 'center',
    });

    // Party & Metadata boxes
    pdf.setLineWidth(0.55);
    pdf.roundedRect(9, 56, 117, 29, 2.5, 2.5, 'S');
    pdf.roundedRect(128.5, 56, 72.5, 29, 2.5, 2.5, 'S');

    pdf.setFontSize(9.5);
    pdf.setTextColor(...primaryRgb);
    pdf.text('M/s.', 12, 62.3);
    pdf.text(':', 23.8, 62.3);
    pdf.text('Add.', 12, 68.8);
    pdf.text(':', 23.8, 68.8);
    pdf.text('Party GST :', 12, 81.8);

    pdf.setLineWidth(0.35);
    pdf.line(27, 63.3, 123, 63.3);
    pdf.line(27, 69.8, 123, 69.8);
    pdf.line(27, 76.3, 123, 76.3);
    pdf.line(33.5, 82.8, 123, 82.8);

    pdf.setTextColor(...inkRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.text(sanitizePdfText(data.partyName), 28, 62.2, { maxWidth: 94 });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(sanitizePdfText(data.partyAddressLine1), 28, 68.7, { maxWidth: 94 });
    pdf.text(sanitizePdfText(data.partyAddressLine2), 28, 75.2, { maxWidth: 94 });
    pdf.setFont('helvetica', 'bold');
    pdf.text(sanitizePdfText(data.partyGst).toUpperCase(), 34.5, 81.7, { maxWidth: 87 });

    pdf.setTextColor(...primaryRgb);
    pdf.setFontSize(9);
    pdf.text('Invoice No.', 131, 62.3);
    pdf.text('Invoice Date', 131, 68.8);
    pdf.text('Ch. No.', 131, 75.3);
    pdf.text('Ch. Date', 131, 81.8);
    [62.3, 68.8, 75.3, 81.8].forEach((yy) => pdf.text(':', 152.2, yy));

    [63.3, 69.8, 76.3, 82.8].forEach((yy) => pdf.line(156, yy, 198, yy));

    pdf.setTextColor(...inkRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.text(sanitizePdfText(data.invoiceNo), 157, 62.2, { maxWidth: 41 });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(sanitizePdfText(data.invoiceDate), 157, 68.7, { maxWidth: 41 });
    pdf.text(sanitizePdfText(data.chNo), 157, 75.2, { maxWidth: 41 });
    pdf.text(sanitizePdfText(data.chDate), 157, 81.7, { maxWidth: 41 });
  };

  const drawTable = (includeSummaryGrid) => {
    pdf.setDrawColor(...primaryRgb);
    pdf.setLineWidth(0.55);
    pdf.roundedRect(9, 87.5, 192, 152.5, 2.5, 2.5, 'S');
    pdf.line(9, 95.5, 201, 95.5);

    pdf.line(21, 87.5, 21, 240);
    pdf.line(101, 87.5, 101, 240);
    pdf.line(125, 87.5, 125, 240);
    pdf.line(143, 87.5, 143, includeSummaryGrid ? 186.5 : 240);
    pdf.line(165, 87.5, 165, 240);

    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.text('No.', 15, 92.8, { align: 'center' });
    pdf.text('Particulars', 61, 92.8, { align: 'center' });
    pdf.text('HSN/SAC', 113, 92.8, { align: 'center' });
    pdf.text('Qty.', 134, 92.8, { align: 'center' });
    pdf.text('Rate', 154, 92.8, { align: 'center' });
    pdf.text('Amount', 183, 92.8, { align: 'center' });
  };

  const drawSummaryAndFooter = () => {
    const summaryTopY = 186.5;
    const rowH = 7;

    pdf.setFillColor(...strongTintRgb);
    pdf.rect(125.3, 228.7, 75.4, 11, 'F');

    pdf.setDrawColor(...primaryRgb);
    pdf.setLineWidth(0.55);
    pdf.line(165, summaryTopY, 165, 240);
    pdf.roundedRect(9, 87.5, 192, 152.5, 2.5, 2.5, 'S');

    pdf.setLineWidth(0.45);
    for (let i = 0; i < 6; i += 1) {
      pdf.line(125, summaryTopY + i * rowH, 201, summaryTopY + i * rowH);
    }
    pdf.setLineWidth(0.6);
    pdf.line(125, 228.5, 201, 228.5);

    const summaryRows = getSummaryRows(data);
    summaryRows.forEach((row, idx) => {
      const y = row.isTotal ? 235.8 : summaryTopY + idx * rowH + 4.8;
      pdf.setTextColor(...primaryRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(row.small ? 8.1 : 9);
      pdf.text(`${row.label}${row.dots}`, 126.8, y);

      if (row.pctText) {
        pdf.setTextColor(...inkRgb);
        pdf.setFontSize(9);
        pdf.text(row.pctText, 163.2, y, { align: 'right' });
      }
      if (row.value) {
        pdf.setTextColor(...(row.isTotal ? primaryRgb : inkRgb));
        pdf.setFontSize(row.isTotal ? 10.5 : 9.2);
        pdf.text(row.value, 198.8, y, { align: 'right' });
      }
    });

    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.text('Rs.', 9, 248.2);
    pdf.setDrawColor(...primaryRgb);
    pdf.setLineWidth(0.4);
    pdf.line(18.5, 249.3, 201, 249.3);

    pdf.setTextColor(...inkRgb);
    fitSingleLineText(pdf, sanitizePdfText(data.amountInWords), 20, 248.0, 179);

    pdf.setDrawColor(...primaryRgb);
    pdf.setLineWidth(0.55);
    pdf.roundedRect(9, 253, 123, 34, 2.5, 2.5, 'S');
    pdf.roundedRect(135, 253, 66, 34, 2.5, 2.5, 'S');

    pdf.setFillColor(...accentRgb);
    pdf.roundedRect(11.5, 255.2, 43, 5.8, 1.2, 1.2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(8.5);
    pdf.text('Terms & Conditions :', 13.5, 259.2);

    pdf.setTextColor(...primaryRgb);
    pdf.setFontSize(7.8);
    let termY = 265.2;
    getTermsList(data)
      .slice(0, 4)
      .forEach((term, idx) => {
        const wrapped = pdf.splitTextToSize(`${idx + 1}. ${sanitizePdfText(term)}`, 117);
        pdf.text(wrapped, 11.8, termY);
        termY += wrapped.length * 3.7 + 1.1;
      });

    pdf.setTextColor(...primaryRgb);
    pdf.setFontSize(10);
    pdf.text(sanitizePdfText(data.forCompany || 'For, Dwarkesh Creation'), 168, 259.5, { align: 'center' });
    pdf.setFontSize(12);
    pdf.text(sanitizePdfText(data.signatoryTitle || 'Proprietor'), 168, 283.2, { align: 'center' });
  };

  const renderRows = (startIndex, maxEndY) => {
    let cursorY = 100.5;
    let idx = startIndex;
    while (idx < items.length) {
      const item = items[idx];
      const partText = sanitizePdfText(item.particulars);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.2);
      const wrappedPart = partText ? pdf.splitTextToSize(partText, 75) : [''];
      const rowHeight = Math.max(6.4, wrappedPart.length * 4.2 + 2.2);
      if (cursorY + rowHeight > maxEndY) break;

      pdf.setTextColor(...inkRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.text(sanitizePdfText(item.srNo || String(idx + 1)), 15, cursorY, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.2);
      pdf.text(wrappedPart, 23, cursorY);
      pdf.text(sanitizePdfText(item.hsnSac), 113, cursorY, { align: 'center' });
      pdf.text(sanitizePdfText(item.qty), 141, cursorY, { align: 'right' });
      pdf.text(sanitizePdfText(item.rate), 163, cursorY, { align: 'right' });
      pdf.setFont('helvetica', 'bold');
      pdf.text(formatAmount(item.amount, false) || sanitizePdfText(item.amount), 198.8, cursorY, {
        align: 'right',
      });

      pdf.setDrawColor(...borderSoftRgb);
      pdf.setLineWidth(0.2);
      pdf.line(9.5, cursorY + rowHeight - 4.2, 200.5, cursorY + rowHeight - 4.2);

      cursorY += rowHeight;
      idx += 1;
    }
    return idx;
  };

  let nextIdx = 0;
  let pageCount = 0;
  while (nextIdx < items.length || pageCount === 0) {
    if (pageCount > 0) pdf.addPage();
    pageCount += 1;
    drawShell();
    drawTable(true);
    const renderedUpTo = renderRows(nextIdx, 185.5);
    if (renderedUpTo < items.length) {
      drawShell();
      drawTable(false);
      const afterFull = renderRows(nextIdx, 238);
      nextIdx = afterFull > nextIdx ? afterFull : nextIdx + 1;
      pdf.setTextColor(...primaryRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text('Continued on next page...', 201, 247, { align: 'right' });
    } else {
      drawSummaryAndFooter();
      break;
    }
  }
}

// ============================================================================
// RENDERER 2: MODERN ATELIER
// ============================================================================
function renderModernAtelierPdf(pdf, data, items, theme) {
  const { paperRgb, accentRgb, primaryRgb, inkRgb, tintRgb, borderSoftRgb } = theme;

  const drawHeaderAndMeta = () => {
    pdf.setFillColor(...paperRgb);
    pdf.rect(0, 0, 210, 297, 'F');

    // Top Rounded Accent Banner (x=8..202, y=8..48)
    pdf.setFillColor(...accentRgb);
    pdf.roundedRect(8, 8, 194, 41, 3.5, 3.5, 'F');

    pdf.setTextColor(253, 230, 138);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text(sanitizePdfText(data.headerGreeting || 'Shree Ganeshaya Namah').toUpperCase(), 14, 15.5);

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(26);
    pdf.text(sanitizePdfText(data.companyName || 'Dwarkesh Creation'), 14, 26.5);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text(
      sanitizePdfText(data.companyTagline || 'All Types Exclusive Fancy Embroidery Work'),
      14,
      33.5
    );

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.8);
    pdf.text(
      sanitizePdfText(data.companyAddress || '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.'),
      14,
      41.5,
      { maxWidth: 120 }
    );

    // Right side of banner: TAX INVOICE badge + Phone + GSTIN
    const badgeBg = mixRgb(accentRgb, [255, 255, 255], 0.16);
    pdf.setFillColor(...badgeBg);
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(146, 13, 50, 9.5, 2, 2, 'FD');

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(sanitizePdfText(data.invoiceTitle || 'TAX INVOICE'), 171, 19.3, { align: 'center' });

    pdf.setTextColor(253, 230, 138);
    pdf.setFontSize(9.5);
    pdf.text(sanitizePdfText(data.headerPhone || 'Mo. 76987 88783'), 196, 31, { align: 'right' });

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(9);
    pdf.text(`GSTIN: ${sanitizePdfText(data.companyGst || '24GBHPS1073M1Z8')}`, 196, 39.5, {
      align: 'right',
    });

    // Two metadata cards (y=54..87)
    pdf.setFillColor(...tintRgb);
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(8, 54, 114, 33, 3, 3, 'FD');
    pdf.roundedRect(126, 54, 76, 33, 3, 3, 'FD');

    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('BILLED TO (M/S.)', 13, 60);
    pdf.text('INVOICE DETAILS', 131, 60);

    pdf.setTextColor(...inkRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.text(sanitizePdfText(data.partyName), 13, 66.2, { maxWidth: 104 });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(sanitizePdfText(data.partyAddressLine1), 13, 71.5, { maxWidth: 104 });
    pdf.text(sanitizePdfText(data.partyAddressLine2), 13, 76.5, { maxWidth: 104 });

    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.25);
    pdf.line(13, 79, 117, 79);
    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('Party GST :', 13, 83.8);
    pdf.setTextColor(...inkRgb);
    pdf.text(sanitizePdfText(data.partyGst).toUpperCase(), 32, 83.8, { maxWidth: 85 });

    const metaRows = [
      { label: 'Invoice No.', val: data.invoiceNo, y: 66.2, bold: true },
      { label: 'Invoice Date', val: data.invoiceDate, y: 72.2 },
      { label: 'Ch. No.', val: data.chNo, y: 78.2 },
      { label: 'Ch. Date', val: data.chDate, y: 84.2 },
    ];
    metaRows.forEach((m) => {
      pdf.setTextColor(...primaryRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text(m.label, 131, m.y);
      pdf.setTextColor(...inkRgb);
      pdf.setFont('helvetica', m.bold ? 'bold' : 'normal');
      pdf.setFontSize(m.bold ? 9.8 : 9);
      pdf.text(sanitizePdfText(m.val), 197, m.y, { align: 'right', maxWidth: 42 });
      pdf.setDrawColor(...borderSoftRgb);
      pdf.line(131, m.y + 1.5, 197, m.y + 1.5);
    });
  };

  const drawTableFrame = (bottomY) => {
    const topY = 92;
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(8, topY, 194, bottomY - topY, 3, 3, 'S');

    // Accent Table Header
    pdf.setFillColor(...accentRgb);
    pdf.roundedRect(8, topY, 194, 8.5, 3, 3, 'F');
    pdf.rect(8, topY + 4, 194, 4.5, 'F');

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text('NO.', 14, topY + 5.7, { align: 'center' });
    pdf.text('PARTICULARS', 23, topY + 5.7);
    pdf.text('HSN/SAC', 114, topY + 5.7, { align: 'center' });
    pdf.text('QTY.', 143, topY + 5.7, { align: 'right' });
    pdf.text('RATE', 166, topY + 5.7, { align: 'right' });
    pdf.text('AMOUNT', 198, topY + 5.7, { align: 'right' });
  };

  const renderRows = (startIndex, maxEndY) => {
    let cursorY = 106;
    let idx = startIndex;
    while (idx < items.length) {
      const item = items[idx];
      const partText = sanitizePdfText(item.particulars);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.2);
      const wrappedPart = partText ? pdf.splitTextToSize(partText, 77) : [''];
      const rowHeight = Math.max(7.2, wrappedPart.length * 4.3 + 2.8);
      if (cursorY + rowHeight > maxEndY) break;

      if (idx % 2 === 1) {
        pdf.setFillColor(...tintRgb);
        pdf.rect(8.4, cursorY - 4.5, 193.2, rowHeight, 'F');
      }

      pdf.setTextColor(...inkRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.text(sanitizePdfText(item.srNo || String(idx + 1)), 14, cursorY, { align: 'center' });

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.2);
      pdf.text(wrappedPart, 23, cursorY);
      pdf.text(sanitizePdfText(item.hsnSac), 114, cursorY, { align: 'center' });
      pdf.text(sanitizePdfText(item.qty), 143, cursorY, { align: 'right' });
      pdf.text(sanitizePdfText(item.rate), 166, cursorY, { align: 'right' });

      pdf.setFont('helvetica', 'bold');
      pdf.text(formatAmount(item.amount, false) || sanitizePdfText(item.amount), 198, cursorY, {
        align: 'right',
      });

      pdf.setDrawColor(...borderSoftRgb);
      pdf.setLineWidth(0.25);
      pdf.line(8.5, cursorY + rowHeight - 4.5, 201.5, cursorY + rowHeight - 4.5);

      cursorY += rowHeight;
      idx += 1;
    }
    return idx;
  };

  const drawBottomCards = () => {
    const topY = 205;

    // Left Column: Amount in Words + Terms (x=8..112)
    pdf.setFillColor(...tintRgb);
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(8, topY, 104, 21, 2.5, 2.5, 'FD');
    pdf.roundedRect(8, topY + 24, 104, 59, 2.5, 2.5, 'S');

    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('AMOUNT IN WORDS (RS.)', 12, topY + 6);

    pdf.setTextColor(...inkRgb);
    pdf.setFontSize(9);
    const wordsLines = pdf.splitTextToSize(sanitizePdfText(data.amountInWords), 96);
    pdf.text(wordsLines.slice(0, 2), 12, topY + 12);

    pdf.setTextColor(...primaryRgb);
    pdf.setFontSize(8.5);
    pdf.text('TERMS & CONDITIONS', 12, topY + 30.5);

    pdf.setTextColor(...inkRgb);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    let termY = topY + 36.5;
    getTermsList(data)
      .slice(0, 4)
      .forEach((term, idx) => {
        const wrapped = pdf.splitTextToSize(`${idx + 1}. ${sanitizePdfText(term)}`, 96);
        pdf.text(wrapped, 12, termY);
        termY += wrapped.length * 3.8 + 1.5;
      });

    // Right Column: Summary Table (x=116..202, y=205..256) + Signature Box (y=259..288)
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(116, topY, 86, 51, 2.5, 2.5, 'S');

    const rows = getSummaryRows(data);
    const rH = 6.8;
    rows.forEach((row, idx) => {
      const boxY = topY + idx * rH;
      const textY = boxY + 4.8;
      if (row.isTotal) {
        pdf.setFillColor(...accentRgb);
        pdf.roundedRect(116, boxY, 86, 10.2, 2.5, 2.5, 'F');
        pdf.rect(116, boxY, 86, 3, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9.5);
        pdf.text(row.label, 120, boxY + 6.7);
        pdf.setFontSize(11);
        pdf.text(row.value || '0.00', 198, boxY + 6.9, { align: 'right' });
      } else {
        if (idx > 0) {
          pdf.setDrawColor(...borderSoftRgb);
          pdf.setLineWidth(0.25);
          pdf.line(116, boxY, 202, boxY);
        }
        pdf.setTextColor(...primaryRgb);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.5);
        const label = row.pctText ? `${row.label} (${row.pctText})` : row.label;
        pdf.text(label, 120, textY);

        pdf.setTextColor(...inkRgb);
        pdf.setFontSize(8.8);
        pdf.text(row.value || (row.small ? '0.00' : ''), 198, textY, { align: 'right' });
      }
    });

    // Signature Box
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(116, 259, 86, 29, 2.5, 2.5, 'S');
    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.text(sanitizePdfText(data.forCompany || 'For, Dwarkesh Creation'), 159, 265.5, {
      align: 'center',
    });
    pdf.setFontSize(11.5);
    pdf.text(sanitizePdfText(data.signatoryTitle || 'Proprietor'), 159, 283.5, {
      align: 'center',
    });
  };

  let nextIdx = 0;
  let pageCount = 0;
  while (nextIdx < items.length || pageCount === 0) {
    if (pageCount > 0) pdf.addPage();
    pageCount += 1;
    drawHeaderAndMeta();
    drawTableFrame(200);
    const renderedUpTo = renderRows(nextIdx, 198);
    if (renderedUpTo < items.length) {
      drawHeaderAndMeta();
      drawTableFrame(276);
      const afterFull = renderRows(nextIdx, 274);
      nextIdx = afterFull > nextIdx ? afterFull : nextIdx + 1;
      pdf.setTextColor(...primaryRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text('Continued on next page...', 202, 284, { align: 'right' });
    } else {
      drawBottomCards();
      break;
    }
  }
}

// ============================================================================
// RENDERER 3: ROYAL MINIMAL
// ============================================================================
function renderRoyalMinimalPdf(pdf, data, items, theme) {
  const { paperRgb, accentRgb, primaryRgb, inkRgb, tintRgb, strongTintRgb, borderSoftRgb } = theme;

  const drawFrameAndHeader = () => {
    pdf.setFillColor(...paperRgb);
    pdf.rect(0, 0, 210, 297, 'F');

    // Outer double architectural frame
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(1.2);
    pdf.roundedRect(6.5, 6.5, 197, 284, 2, 2, 'S');
    pdf.setDrawColor(...accentRgb);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(8, 8, 194, 281, 1.5, 1.5, 'S');

    // Top bar
    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.8);
    pdf.text(sanitizePdfText(data.headerGreeting || 'Shree Ganeshaya Namah'), 13, 15.5);

    pdf.setFillColor(...tintRgb);
    pdf.setDrawColor(...accentRgb);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(84, 10.5, 42, 6.8, 3, 3, 'FD');
    pdf.setFontSize(9.5);
    pdf.text(sanitizePdfText(data.invoiceTitle || 'TAX INVOICE'), 105, 15.1, { align: 'center' });

    pdf.setFontSize(9.2);
    pdf.text(sanitizePdfText(data.headerPhone || 'Mo. 76987 88783'), 197, 15.5, { align: 'right' });

    pdf.setLineWidth(0.65);
    pdf.line(12, 19.5, 198, 19.5);

    // Centered Brand Header
    pdf.setFont('times', 'bold');
    pdf.setFontSize(28);
    pdf.setTextColor(...primaryRgb);
    pdf.text(sanitizePdfText(data.companyName || 'Dwarkesh Creation'), 105, 29.5, { align: 'center' });

    pdf.setTextColor(...inkRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.2);
    pdf.text(
      sanitizePdfText(data.companyTagline || 'All Types Exclusive Fancy Embroidery Work'),
      105,
      35.5,
      { align: 'center' }
    );

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    const addrGst = `${sanitizePdfText(
      data.companyAddress || '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.'
    )}  •  GSTIN: ${sanitizePdfText(data.companyGst || '24GBHPS1073M1Z8')}`;
    pdf.text(addrGst, 105, 41.2, { align: 'center', maxWidth: 184 });

    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.35);
    pdf.line(12, 44.5, 198, 44.5);

    // Metadata strip (y=48..79)
    // Left: Accent vertical bar + Party info
    pdf.setFillColor(...accentRgb);
    pdf.rect(12, 49, 1.3, 29, 'F');

    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('PARTY DETAILS (M/S.)', 16, 53);

    pdf.setTextColor(...inkRgb);
    pdf.setFontSize(10.8);
    pdf.text(sanitizePdfText(data.partyName), 16, 59, { maxWidth: 102 });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.8);
    pdf.text(sanitizePdfText(data.partyAddressLine1), 16, 64.2, { maxWidth: 102 });
    pdf.text(sanitizePdfText(data.partyAddressLine2), 16, 69, { maxWidth: 102 });
    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('Party GST :', 16, 75.5);
    pdf.setTextColor(...inkRgb);
    pdf.text(sanitizePdfText(data.partyGst).toUpperCase(), 35, 75.5, { maxWidth: 82 });

    // Right: Tinted invoice metadata card
    pdf.setFillColor(...tintRgb);
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(124, 48.5, 74, 30, 2, 2, 'FD');

    const meta = [
      { label: 'Invoice No.', val: data.invoiceNo, y: 54.5, bold: true },
      { label: 'Invoice Date', val: data.invoiceDate, y: 61 },
      { label: 'Challan No.', val: data.chNo, y: 67.5 },
      { label: 'Challan Date', val: data.chDate, y: 74 },
    ];
    meta.forEach((m) => {
      pdf.setTextColor(...primaryRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.3);
      pdf.text(m.label, 128, m.y);
      pdf.setTextColor(...inkRgb);
      pdf.setFont('helvetica', m.bold ? 'bold' : 'normal');
      pdf.setFontSize(m.bold ? 9.5 : 8.8);
      pdf.text(sanitizePdfText(m.val), 194, m.y, { align: 'right', maxWidth: 40 });
      pdf.setDrawColor(...borderSoftRgb);
      pdf.line(128, m.y + 1.5, 194, m.y + 1.5);
    });
  };

  const drawTableOutline = (bottomY) => {
    const topY = 83;
    pdf.setDrawColor(...accentRgb);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(12, topY, 186, bottomY - topY, 2, 2, 'S');

    pdf.setFillColor(...strongTintRgb);
    pdf.rect(12.2, topY + 0.2, 185.6, 8, 'F');
    pdf.line(12, topY + 8.2, 198, topY + 8.2);

    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.3);
    [24, 102, 124, 142, 164].forEach((xx) => pdf.line(xx, topY, xx, bottomY));

    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.8);
    pdf.text('NO.', 18, topY + 5.5, { align: 'center' });
    pdf.text('PARTICULARS', 26, topY + 5.5);
    pdf.text('HSN/SAC', 113, topY + 5.5, { align: 'center' });
    pdf.text('QTY.', 140, topY + 5.5, { align: 'right' });
    pdf.text('RATE', 162, topY + 5.5, { align: 'right' });
    pdf.text('AMOUNT', 196, topY + 5.5, { align: 'right' });
  };

  const renderRows = (startIndex, maxEndY) => {
    let cursorY = 96.5;
    let idx = startIndex;
    while (idx < items.length) {
      const item = items[idx];
      const partText = sanitizePdfText(item.particulars);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      const wrappedPart = partText ? pdf.splitTextToSize(partText, 73) : [''];
      const rowHeight = Math.max(6.8, wrappedPart.length * 4.2 + 2.5);
      if (cursorY + rowHeight > maxEndY) break;

      pdf.setTextColor(...inkRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.8);
      pdf.text(sanitizePdfText(item.srNo || String(idx + 1)), 18, cursorY, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text(wrappedPart, 26, cursorY);
      pdf.text(sanitizePdfText(item.hsnSac), 113, cursorY, { align: 'center' });
      pdf.text(sanitizePdfText(item.qty), 140, cursorY, { align: 'right' });
      pdf.text(sanitizePdfText(item.rate), 162, cursorY, { align: 'right' });
      pdf.setFont('helvetica', 'bold');
      pdf.text(formatAmount(item.amount, false) || sanitizePdfText(item.amount), 196, cursorY, {
        align: 'right',
      });

      pdf.setDrawColor(...borderSoftRgb);
      pdf.setLineWidth(0.2);
      pdf.line(12.4, cursorY + rowHeight - 4.2, 197.6, cursorY + rowHeight - 4.2);

      cursorY += rowHeight;
      idx += 1;
    }
    return idx;
  };

  const drawBottomSection = () => {
    const topY = 204;

    // Left: Rs. words + Terms
    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.2);
    pdf.text('RS. (IN WORDS) :', 12, topY + 4);
    pdf.setTextColor(...inkRgb);
    pdf.setFontSize(9);
    const wordsLines = pdf.splitTextToSize(sanitizePdfText(data.amountInWords), 96);
    pdf.text(wordsLines.slice(0, 2), 12, topY + 10);
    pdf.setDrawColor(...accentRgb);
    pdf.setLineWidth(0.45);
    pdf.line(12, topY + 17, 110, topY + 17);

    pdf.setFillColor(...tintRgb);
    pdf.setDrawColor(...borderSoftRgb);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(12, topY + 21, 98, 59, 2, 2, 'FD');
    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('TERMS & CONDITIONS', 16, topY + 27.5);

    pdf.setTextColor(...inkRgb);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    let termY = topY + 33.5;
    getTermsList(data)
      .slice(0, 4)
      .forEach((term, idx) => {
        const wrapped = pdf.splitTextToSize(`${idx + 1}. ${sanitizePdfText(term)}`, 90);
        pdf.text(wrapped, 16, termY);
        termY += wrapped.length * 3.7 + 1.4;
      });

    // Right: Summary + Signature
    pdf.setDrawColor(...accentRgb);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(114, topY, 84, 50, 2, 2, 'S');

    const rows = getSummaryRows(data);
    const rH = 6.6;
    rows.forEach((row, idx) => {
      const boxY = topY + idx * rH;
      const textY = boxY + 4.7;
      if (row.isTotal) {
        pdf.setFillColor(...strongTintRgb);
        pdf.rect(114.2, boxY, 83.6, 10.2, 'F');
        pdf.setDrawColor(...accentRgb);
        pdf.line(114, boxY, 198, boxY);
        pdf.setTextColor(...primaryRgb);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9.5);
        pdf.text(row.label, 118, boxY + 6.7);
        pdf.setFontSize(10.8);
        pdf.text(row.value || '0.00', 194, boxY + 6.9, { align: 'right' });
      } else {
        if (idx > 0) {
          pdf.setDrawColor(...borderSoftRgb);
          pdf.setLineWidth(0.25);
          pdf.line(114, boxY, 198, boxY);
        }
        pdf.setTextColor(...primaryRgb);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.3);
        const label = row.pctBracket ? `${row.label} ${row.pctBracket}` : row.label;
        pdf.text(label, 118, textY);

        pdf.setTextColor(...inkRgb);
        pdf.setFontSize(8.8);
        pdf.text(row.value || (row.small ? '0.00' : ''), 194, textY, { align: 'right' });
      }
    });

    // Signatory Bar
    pdf.setDrawColor(...accentRgb);
    pdf.setLineWidth(0.45);
    pdf.line(114, 260, 198, 260);
    pdf.setTextColor(...primaryRgb);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.8);
    pdf.text(sanitizePdfText(data.forCompany || 'For, Dwarkesh Creation'), 114, 281);
    pdf.setFontSize(11);
    pdf.text(sanitizePdfText(data.signatoryTitle || 'Proprietor'), 198, 281, { align: 'right' });
  };

  let nextIdx = 0;
  let pageCount = 0;
  while (nextIdx < items.length || pageCount === 0) {
    if (pageCount > 0) pdf.addPage();
    pageCount += 1;
    drawFrameAndHeader();
    drawTableOutline(199);
    const renderedUpTo = renderRows(nextIdx, 197);
    if (renderedUpTo < items.length) {
      drawFrameAndHeader();
      drawTableOutline(274);
      const afterFull = renderRows(nextIdx, 272);
      nextIdx = afterFull > nextIdx ? afterFull : nextIdx + 1;
      pdf.setTextColor(...primaryRgb);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text('Continued on next page...', 198, 282, { align: 'right' });
    } else {
      drawBottomSection();
      break;
    }
  }
}

/**
 * Generates and downloads a crisp vector A4 PDF matching the selected template & background color.
 */
export async function downloadInvoicePdf(
  invoiceData,
  invoiceNoOverride,
  options = { download: true }
) {
  if (!invoiceData) {
    throw new Error('Invoice data is missing for PDF generation.');
  }

  // Lazy-load jsPDF only when exporting or sharing a PDF
  const { jsPDF } = await import('jspdf');

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const items = filterItems(invoiceData.items);
  const theme = getThemeColors(invoiceData);
  const templateId = invoiceData.templateId || 'classic';

  if (templateId === 'modern-atelier') {
    renderModernAtelierPdf(pdf, invoiceData, items, theme);
  } else if (templateId === 'royal-minimal') {
    renderRoyalMinimalPdf(pdf, invoiceData, items, theme);
  } else {
    renderClassicPdf(pdf, invoiceData, items, theme);
  }

  const safeInvoiceNo = String(invoiceNoOverride || invoiceData.invoiceNo || 'Invoice')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');

  if (options.download !== false) {
    pdf.save(`Dwarkesh_Tax_Invoice_${safeInvoiceNo}.pdf`);
  }
  return pdf;
}
