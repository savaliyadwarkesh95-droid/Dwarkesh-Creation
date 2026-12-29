import React from 'react';
import { Trash2 } from 'lucide-react';
import { formatINR } from '../utils/numberToWords';
import { isDarkHex, rgbaFromHex } from '../utils/invoiceThemes';

/**
 * Multi-template Dwarkesh Creation Tax Invoice renderer.
 * Supports `classic`, `modern-atelier`, and `royal-minimal` with custom `backgroundColor` & `accentColor`.
 * All fields remain editable when `readOnly={false}` and locked when `readOnly={true}`.
 */
export default function InvoiceTemplate({
  data,
  readOnly = false,
  onFieldChange,
  onItemChange,
  onRemoveItem,
  onTermChange,
  onSummaryAmountOverride,
  autoCalc = true,
}) {
  const templateId = data.templateId || 'classic';
  const bg = data.backgroundColor || '#f6e9a6';
  const accent = data.accentColor || '#8f0b0b';
  const darkPaper = isDarkHex(bg);
  const ink = darkPaper ? '#f8f5ef' : '#2b0404';
  const primaryLabel = darkPaper ? '#fde68a' : accent;
  const mutedLine = darkPaper ? 'rgba(255,255,255,0.28)' : rgbaFromHex(accent, 0.25);
  const tintBg = darkPaper ? 'rgba(255,255,255,0.08)' : rgbaFromHex(accent, 0.06);
  const strongTintBg = darkPaper ? 'rgba(255,255,255,0.12)' : rgbaFromHex(accent, 0.1);

  const handleField = (field) => (e) => {
    if (readOnly || !onFieldChange) return;
    onFieldChange(field, e.target.value);
  };

  const handleItem = (idx, field) => (e) => {
    if (readOnly || !onItemChange) return;
    onItemChange(idx, field, e.target.value);
  };

  const handleTerm = (idx) => (e) => {
    if (readOnly || !onTermChange) return;
    onTermChange(idx, e.target.value);
  };

  const handleAmountOverride = (field) => (e) => {
    if (readOnly || !onSummaryAmountOverride) return;
    onSummaryAmountOverride(field, e.target.value);
  };

  const formatAmountDisplay = (val) => {
    if (val === '' || val === null || val === undefined) return '';
    const num = Number(val);
    if (!Number.isFinite(num)) return String(val);
    if (num === 0) return '';
    return formatINR(num);
  };

  const formatEditableSummary = (val, allowZero = false) => {
    if (val === '' || val === null || val === undefined) return '';
    const num = Number(val);
    if (!Number.isFinite(num)) return String(val);
    if (!allowZero && num === 0) return '';
    return num.toFixed(2);
  };

  const formatRequiredAmountDisplay = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return '0.00';
    return formatINR(num);
  };

  const items = Array.isArray(data.items) ? data.items : [];
  const terms = Array.isArray(data.terms) ? data.terms : [];

  const renderField = (
    value,
    onChange,
    {
      placeholder = '',
      className = '',
      style = {},
      align = 'left',
      readOnlyFormat,
    } = {}
  ) => {
    const displayVal = readOnly && readOnlyFormat ? readOnlyFormat(value) : value;
    if (readOnly) {
      return (
        <div
          className={className}
          style={{
            color: style.color || ink,
            textAlign: align,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            minHeight: '18px',
            lineHeight: '1.25',
            ...style,
          }}
        >
          {displayVal || '\u00A0'}
        </div>
      );
    }

    return (
      <input
        type="text"
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className={`invoice-editable-input ${className}`}
        style={{
          color: style.color || ink,
          textAlign: align,
          lineHeight: '1.25',
          ...style,
        }}
      />
    );
  };

  const renderPercentInput = (field, defaultDisplay = '', width = '30px') => {
    if (readOnly) {
      return (
        <span style={{ color: ink, minWidth: '20px', textAlign: 'right' }}>
          {data[field] || defaultDisplay}
        </span>
      );
    }
    return (
      <input
        type="text"
        value={data[field] ?? ''}
        onChange={handleField(field)}
        placeholder={defaultDisplay || '0'}
        className="invoice-editable-input"
        style={{
          width,
          textAlign: 'right',
          fontWeight: 700,
          fontSize: '13px',
          color: ink,
        }}
      />
    );
  };

  const summaryRowsConfig = [
    {
      key: 'discountAmount',
      label: 'Discount',
      dots: '.....',
      pctField: 'discountPercent',
      pctDefault: '0',
      allowZero: false,
      small: false,
      isTotal: false,
    },
    {
      key: 'totalBeforeTax',
      label: 'Total Amount Before Tax',
      dots: '',
      pctField: null,
      allowZero: true,
      small: true,
      isTotal: false,
    },
    {
      key: 'sgstAmount',
      label: 'SGST',
      dots: '.....',
      pctField: 'sgstPercent',
      pctDefault: '',
      allowZero: false,
      small: false,
      isTotal: false,
    },
    {
      key: 'cgstAmount',
      label: 'CGST',
      dots: '.....',
      pctField: 'cgstPercent',
      pctDefault: '',
      allowZero: false,
      small: false,
      isTotal: false,
    },
    {
      key: 'igstAmount',
      label: 'IGST',
      dots: '.............',
      pctField: 'igstPercent',
      pctDefault: '',
      allowZero: false,
      small: false,
      isTotal: false,
    },
    {
      key: 'totalTaxAmount',
      label: 'Total Tax Amount',
      dots: '',
      pctField: null,
      allowZero: true,
      small: false,
      isTotal: false,
    },
    {
      key: 'totalAfterTax',
      label: 'Total Amount After Tax',
      dots: '',
      pctField: null,
      allowZero: true,
      small: true,
      isTotal: true,
    },
  ];

  const renderSummaryAmountCell = (row, fontSize = '13px') =>
    renderField(
      autoCalc
        ? formatEditableSummary(data[row.key], row.allowZero)
        : data[row.key],
      handleAmountOverride(row.key),
      {
        align: 'right',
        style: {
          fontSize: row.isTotal ? '15px' : fontSize,
          fontWeight: row.isTotal ? 800 : 700,
          color: row.isTotal ? primaryLabel : ink,
        },
        readOnlyFormat: row.allowZero ? formatRequiredAmountDisplay : formatAmountDisplay,
      }
    );

  // =========================================================================
  // TEMPLATE 1: CLASSIC HERITAGE (Original Dwarkesh Bill Book)
  // =========================================================================
  if (templateId === 'classic') {
    return (
      <div
        data-invoice-pdf-root="true"
        className="invoice-paper select-none shadow-2xl"
        style={{
          backgroundColor: bg,
          color: primaryLabel,
          userSelect: readOnly ? 'text' : 'auto',
        }}
      >
        <div className="invoice-outer-frame" style={{ borderColor: primaryLabel }}>
          {/* TOP HEADER ROW */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              padding: '0 14px',
              position: 'relative',
            }}
          >
            <div style={{ width: '32%', paddingTop: '6px' }}>
              {renderField(data.headerGreeting, handleField('headerGreeting'), {
                placeholder: 'Shree Ganeshaya Namah',
                style: { color: primaryLabel, fontSize: '13.5px', fontWeight: 700 },
              })}
            </div>

            <div
              style={{
                backgroundColor: accent,
                color: '#ffffff',
                padding: '3px 18px 5px 18px',
                borderRadius: '0 0 8px 8px',
                textAlign: 'center',
                minWidth: '175px',
              }}
            >
              {renderField(data.invoiceTitle || 'TAX INVOICE', handleField('invoiceTitle'), {
                align: 'center',
                style: {
                  color: '#ffffff',
                  fontSize: '19px',
                  fontWeight: 800,
                  letterSpacing: '0.8px',
                },
              })}
            </div>

            <div style={{ width: '32%', paddingTop: '6px', textAlign: 'right' }}>
              {renderField(data.headerPhone, handleField('headerPhone'), {
                placeholder: 'Mo. 76987 88783',
                align: 'right',
                style: { color: primaryLabel, fontSize: '14.5px', fontWeight: 700 },
              })}
            </div>
          </div>

          {/* BRAND TITLE & TAGLINE */}
          <div style={{ textAlign: 'center', padding: '2px 18px 5px 18px' }}>
            {renderField(data.companyName, handleField('companyName'), {
              placeholder: 'Dwarkesh Creation',
              align: 'center',
              className: 'invoice-serif-title',
              style: {
                color: primaryLabel,
                fontSize: '43px',
                fontWeight: 800,
                lineHeight: '1.12',
                letterSpacing: '0.3px',
              },
            })}

            <div style={{ marginTop: '2px' }}>
              {renderField(data.companyTagline, handleField('companyTagline'), {
                placeholder: 'All Types Exclusive Fancy Embroidery Work',
                align: 'center',
                style: { color: primaryLabel, fontSize: '16.5px', fontWeight: 700 },
              })}
            </div>
          </div>

          {/* ADDRESS BAND */}
          <div
            style={{
              borderTop: `1.8px solid ${primaryLabel}`,
              borderBottom: `1.8px solid ${primaryLabel}`,
              padding: '4px 16px',
              textAlign: 'center',
            }}
          >
            {renderField(data.companyAddress, handleField('companyAddress'), {
              placeholder: '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
              align: 'center',
              style: { color: primaryLabel, fontSize: '14.5px', fontWeight: 700 },
            })}
          </div>

          {/* HANGING GST NO. BOX */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                borderLeft: `1.8px solid ${primaryLabel}`,
                borderRight: `1.8px solid ${primaryLabel}`,
                borderBottom: `1.8px solid ${primaryLabel}`,
                borderRadius: '0 0 10px 10px',
                padding: '2px 16px 3px 16px',
              }}
            >
              <span style={{ color: primaryLabel, fontSize: '15.5px', fontWeight: 800 }}>
                GST No. :
              </span>
              <div style={{ width: '175px' }}>
                {renderField(data.companyGst, handleField('companyGst'), {
                  placeholder: '24GBHPS1073M1Z8',
                  style: {
                    color: primaryLabel,
                    fontSize: '15.5px',
                    fontWeight: 800,
                    letterSpacing: '0.4px',
                  },
                })}
              </div>
            </div>
          </div>

          {/* PARTY & INVOICE METADATA TWO-BOX ROW */}
          <div style={{ display: 'flex', gap: '8px', padding: '0 8px 6px 8px' }}>
            <div
              style={{
                flex: '1 1 61%',
                border: `1.8px solid ${primaryLabel}`,
                borderRadius: '8px',
                padding: '7px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                <span style={{ color: primaryLabel, fontSize: '14px', fontWeight: 700, width: '56px' }}>
                  M/s. &nbsp;:
                </span>
                <div style={{ flex: 1, borderBottom: `1.4px solid ${primaryLabel}`, paddingBottom: '1px' }}>
                  {renderField(data.partyName, handleField('partyName'), {
                    placeholder: 'Enter Party / Company Name',
                    style: { fontSize: '13.5px', fontWeight: 700 },
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                <span style={{ color: primaryLabel, fontSize: '14px', fontWeight: 700, width: '56px' }}>
                  Add. &nbsp;:
                </span>
                <div style={{ flex: 1, borderBottom: `1.4px solid ${primaryLabel}`, paddingBottom: '1px' }}>
                  {renderField(data.partyAddressLine1, handleField('partyAddressLine1'), {
                    placeholder: 'Address Line 1',
                    style: { fontSize: '13px', fontWeight: 600 },
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                <span style={{ width: '56px' }} />
                <div style={{ flex: 1, borderBottom: `1.4px solid ${primaryLabel}`, paddingBottom: '1px' }}>
                  {renderField(data.partyAddressLine2, handleField('partyAddressLine2'), {
                    placeholder: 'Address Line 2 (City / State)',
                    style: { fontSize: '13px', fontWeight: 600 },
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                <span style={{ color: primaryLabel, fontSize: '13.5px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  Party GST :
                </span>
                <div style={{ flex: 1, borderBottom: `1.4px solid ${primaryLabel}`, paddingBottom: '1px' }}>
                  {renderField(data.partyGst, handleField('partyGst'), {
                    placeholder: '24XXXXXXXXXXXXX',
                    style: { fontSize: '13px', fontWeight: 700, textTransform: 'uppercase' },
                  })}
                </div>
              </div>
            </div>

            <div
              style={{
                flex: '0 0 37%',
                border: `1.8px solid ${primaryLabel}`,
                borderRadius: '8px',
                padding: '7px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
              }}
            >
              {[
                { label: 'Invoice No. :', field: 'invoiceNo', ph: 'DC-001', bold: true },
                { label: 'Invoice Date :', field: 'invoiceDate', ph: 'DD/MM/YYYY' },
                { label: 'Ch. No. :', field: 'chNo', ph: 'Challan No.' },
                { label: 'Ch. Date :', field: 'chDate', ph: 'DD/MM/YYYY' },
              ].map((m) => (
                <div key={m.field} style={{ display: 'flex', alignItems: 'flex-end', gap: '6px' }}>
                  <span style={{ color: primaryLabel, fontSize: '13px', fontWeight: 700, width: '88px', flexShrink: 0 }}>
                    {m.label}
                  </span>
                  <div style={{ flex: 1, borderBottom: `1.4px solid ${primaryLabel}`, paddingBottom: '1px' }}>
                    {renderField(data[m.field], handleField(m.field), {
                      placeholder: m.ph,
                      style: { fontSize: m.bold ? '13.5px' : '13px', fontWeight: m.bold ? 700 : 600 },
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* MAIN ITEMS TABLE & INTEGRATED TAX SUMMARY */}
          <div
            style={{
              margin: '0 8px',
              border: `1.8px solid ${primaryLabel}`,
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: '535px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                borderBottom: `1.8px solid ${primaryLabel}`,
                fontWeight: 700,
                fontSize: '15px',
                color: primaryLabel,
                textAlign: 'center',
                backgroundColor: tintBg,
              }}
            >
              <div style={{ width: '48px', padding: '5px 4px', borderRight: `1.6px solid ${primaryLabel}` }}>No.</div>
              <div style={{ flex: 1, padding: '5px 8px', borderRight: `1.6px solid ${primaryLabel}` }}>Particulars</div>
              <div style={{ width: '92px', padding: '5px 4px', borderRight: `1.6px solid ${primaryLabel}` }}>HSN/SAC</div>
              <div style={{ width: '70px', padding: '5px 4px', borderRight: `1.6px solid ${primaryLabel}` }}>Qty.</div>
              <div style={{ width: '80px', padding: '5px 4px', borderRight: `1.6px solid ${primaryLabel}` }}>Rate</div>
              <div style={{ width: '134px', padding: '5px 6px' }}>Amount</div>
            </div>

            <div>
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="group"
                  style={{
                    display: 'flex',
                    borderBottom: `1px dashed ${mutedLine}`,
                    minHeight: '28px',
                    alignItems: 'stretch',
                  }}
                >
                  <div style={{ width: '48px', padding: '3px 4px', borderRight: `1.6px solid ${primaryLabel}`, display: 'flex', alignItems: 'center' }}>
                    {renderField(item.srNo, handleItem(idx, 'srNo'), { placeholder: String(idx + 1), align: 'center', style: { fontSize: '13px', fontWeight: 600 } })}
                  </div>
                  <div style={{ flex: 1, padding: '3px 8px', borderRight: `1.6px solid ${primaryLabel}`, display: 'flex', alignItems: 'center' }}>
                    {renderField(item.particulars, handleItem(idx, 'particulars'), {
                      placeholder: idx === 0 ? 'Fancy Embroidery Saree / Work...' : '',
                      style: { fontSize: '13px', fontWeight: 600 },
                    })}
                    {!readOnly && items.length > 1 && (
                      <button type="button" onClick={() => onRemoveItem && onRemoveItem(idx)} title="Remove Row" className="no-print opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity ml-1 p-1 rounded hover:bg-red-100 text-red-700">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div style={{ width: '92px', padding: '3px 5px', borderRight: `1.6px solid ${primaryLabel}`, display: 'flex', alignItems: 'center' }}>
                    {renderField(item.hsnSac, handleItem(idx, 'hsnSac'), { placeholder: '5810', align: 'center', style: { fontSize: '13px', fontWeight: 600 } })}
                  </div>
                  <div style={{ width: '70px', padding: '3px 5px', borderRight: `1.6px solid ${primaryLabel}`, display: 'flex', alignItems: 'center' }}>
                    {renderField(item.qty, handleItem(idx, 'qty'), { placeholder: '0', align: 'right', style: { fontSize: '13px', fontWeight: 600 } })}
                  </div>
                  <div style={{ width: '80px', padding: '3px 5px', borderRight: `1.6px solid ${primaryLabel}`, display: 'flex', alignItems: 'center' }}>
                    {renderField(item.rate, handleItem(idx, 'rate'), { placeholder: '0.00', align: 'right', style: { fontSize: '13px', fontWeight: 600 } })}
                  </div>
                  <div style={{ width: '134px', padding: '3px 8px', display: 'flex', alignItems: 'center' }}>
                    {renderField(item.amount, handleItem(idx, 'amount'), {
                      placeholder: '0.00',
                      align: 'right',
                      style: { fontSize: '13px', fontWeight: 700 },
                      readOnlyFormat: (v) => {
                        if (!v) return '';
                        const n = Number(v);
                        return Number.isFinite(n) ? formatINR(n) : v;
                      },
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flex: 1, alignItems: 'stretch' }}>
              <div style={{ width: '48px', borderRight: `1.6px solid ${primaryLabel}` }} />
              <div style={{ flex: 1, borderRight: `1.6px solid ${primaryLabel}` }} />
              <div style={{ width: '92px', borderRight: `1.6px solid ${primaryLabel}` }} />

              <div style={{ width: '284px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', flex: 1, minHeight: '28px' }}>
                  <div style={{ width: '70px', borderRight: `1.6px solid ${primaryLabel}` }} />
                  <div style={{ width: '80px', borderRight: `1.6px solid ${primaryLabel}` }} />
                  <div style={{ width: '134px' }} />
                </div>

                <div style={{ borderTop: `1.8px solid ${primaryLabel}` }}>
                  {summaryRowsConfig.map((row, rIdx) => (
                    <div
                      key={row.key}
                      style={{
                        display: 'flex',
                        borderBottom:
                          rIdx === summaryRowsConfig.length - 1
                            ? 'none'
                            : rIdx === summaryRowsConfig.length - 2
                            ? `1.8px solid ${primaryLabel}`
                            : `1.4px solid ${primaryLabel}`,
                        minHeight: row.isTotal ? '36px' : '26px',
                        backgroundColor: row.isTotal ? strongTintBg : 'transparent',
                      }}
                    >
                      <div
                        style={{
                          width: '150px',
                          borderRight: `1.6px solid ${primaryLabel}`,
                          padding: row.isTotal ? '4px 6px' : '2px 6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: row.small ? '11.5px' : '13px',
                          fontWeight: row.isTotal ? 800 : 700,
                          color: primaryLabel,
                          letterSpacing: row.small ? '-0.2px' : '0',
                        }}
                      >
                        <span>
                          {row.label}
                          {row.dots}
                        </span>
                        {row.pctField && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                            {renderPercentInput(row.pctField, row.pctDefault, '28px')}
                            <span>%</span>
                          </span>
                        )}
                      </div>
                      <div style={{ width: '134px', padding: row.isTotal ? '4px 8px' : '2px 8px', display: 'flex', alignItems: 'center' }}>
                        {renderSummaryAmountCell(row)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RS. AMOUNT IN WORDS */}
          <div style={{ margin: '7px 10px 6px 10px', display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
            <span style={{ color: primaryLabel, fontSize: '16px', fontWeight: 800 }}>Rs.</span>
            <div style={{ flex: 1, borderBottom: `1.5px solid ${primaryLabel}`, paddingBottom: '2px' }}>
              {renderField(data.amountInWords, handleField('amountInWords'), {
                placeholder: 'Amount in words (auto-generated from Total After Tax)',
                style: { fontSize: '13px', fontWeight: 700 },
              })}
            </div>
          </div>

          {/* FOOTER */}
          <div style={{ margin: '2px 8px 8px 8px', display: 'flex', gap: '8px', minHeight: '104px' }}>
            <div style={{ flex: '1 1 65%', border: `1.8px solid ${primaryLabel}`, borderRadius: '8px', padding: '6px 10px' }}>
              <div
                style={{
                  display: 'inline-block',
                  backgroundColor: accent,
                  color: '#ffffff',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  padding: '2px 10px',
                  borderRadius: '4px',
                  marginBottom: '5px',
                }}
              >
                Terms &amp; Conditions :
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {terms.map((term, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '11.5px', color: primaryLabel, fontWeight: 600 }}>
                    <span>{idx + 1}.</span>
                    <div style={{ flex: 1 }}>
                      {renderField(term, handleTerm(idx), { style: { fontSize: '11.5px', fontWeight: 600, color: ink } })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                flex: '0 0 33%',
                border: `1.8px solid ${primaryLabel}`,
                borderRadius: '8px',
                padding: '8px 10px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ width: '100%' }}>
                {renderField(data.forCompany, handleField('forCompany'), {
                  placeholder: 'For, Dwarkesh Creation',
                  align: 'center',
                  style: { color: primaryLabel, fontSize: '14px', fontWeight: 800 },
                })}
              </div>
              <div style={{ height: '38px' }} />
              <div style={{ width: '100%' }}>
                {renderField(data.signatoryTitle, handleField('signatoryTitle'), {
                  placeholder: 'Proprietor',
                  align: 'center',
                  style: { color: primaryLabel, fontSize: '17px', fontWeight: 800 },
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TEMPLATE 2: MODERN ATELIER (Sleek Editorial Banner + Split Cards)
  // =========================================================================
  if (templateId === 'modern-atelier') {
    const borderSoft = darkPaper ? 'rgba(255,255,255,0.22)' : rgbaFromHex(accent, 0.25);

    return (
      <div
        data-invoice-pdf-root="true"
        className="invoice-paper select-none shadow-2xl"
        style={{
          backgroundColor: bg,
          color: ink,
          padding: '22px 24px',
          userSelect: readOnly ? 'text' : 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* TOP MODERN BANNER */}
        <div
          style={{
            backgroundColor: accent,
            color: '#ffffff',
            borderRadius: '14px',
            padding: '18px 22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '16px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: '4px' }}>
              {renderField(data.headerGreeting, handleField('headerGreeting'), {
                placeholder: 'Shree Ganeshaya Namah',
                style: { color: '#FDE68A', fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase' },
              })}
            </div>
            {renderField(data.companyName, handleField('companyName'), {
              placeholder: 'Dwarkesh Creation',
              className: 'invoice-serif-title',
              style: { color: '#ffffff', fontSize: '34px', fontWeight: 800, lineHeight: '1.1' },
            })}
            <div style={{ marginTop: '4px' }}>
              {renderField(data.companyTagline, handleField('companyTagline'), {
                placeholder: 'All Types Exclusive Fancy Embroidery Work',
                style: { color: 'rgba(255,255,255,0.88)', fontSize: '13px', fontWeight: 600 },
              })}
            </div>
            <div style={{ marginTop: '6px' }}>
              {renderField(data.companyAddress, handleField('companyAddress'), {
                placeholder: '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
                style: { color: 'rgba(255,255,255,0.78)', fontSize: '11.5px', fontWeight: 500 },
              })}
            </div>
          </div>

          <div style={{ width: '220px', textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.16)',
                border: '1px solid rgba(255,255,255,0.35)',
                borderRadius: '8px',
                padding: '5px 14px',
              }}
            >
              {renderField(data.invoiceTitle || 'TAX INVOICE', handleField('invoiceTitle'), {
                align: 'center',
                style: { color: '#ffffff', fontSize: '16px', fontWeight: 800, letterSpacing: '1.2px', width: '150px' },
              })}
            </div>
            <div style={{ width: '100%', marginTop: '4px' }}>
              {renderField(data.headerPhone, handleField('headerPhone'), {
                placeholder: 'Mo. 76987 88783',
                align: 'right',
                style: { color: '#FDE68A', fontSize: '12.5px', fontWeight: 700 },
              })}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', width: '100%' }}>
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px', fontWeight: 700 }}>GSTIN:</span>
              <div style={{ width: '145px' }}>
                {renderField(data.companyGst, handleField('companyGst'), {
                  placeholder: '24GBHPS1073M1Z8',
                  align: 'right',
                  style: { color: '#ffffff', fontSize: '12px', fontWeight: 700, letterSpacing: '0.4px' },
                })}
              </div>
            </div>
          </div>
        </div>

        {/* BILL TO & METADATA CARDS */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '14px' }}>
          <div
            style={{
              flex: '1 1 58%',
              border: `1.5px solid ${borderSoft}`,
              backgroundColor: tintBg,
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '5px',
            }}
          >
            <div style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: primaryLabel, marginBottom: '2px' }}>
              Billed To (M/s.)
            </div>
            {renderField(data.partyName, handleField('partyName'), {
              placeholder: 'Enter Party / Company Name',
              style: { fontSize: '15px', fontWeight: 800, color: ink },
            })}
            {renderField(data.partyAddressLine1, handleField('partyAddressLine1'), {
              placeholder: 'Address Line 1',
              style: { fontSize: '12.5px', fontWeight: 500, color: ink },
            })}
            {renderField(data.partyAddressLine2, handleField('partyAddressLine2'), {
              placeholder: 'Address Line 2 (City / State)',
              style: { fontSize: '12.5px', fontWeight: 500, color: ink },
            })}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px', paddingTop: '4px', borderTop: `1px dashed ${borderSoft}` }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: primaryLabel, whiteSpace: 'nowrap' }}>
                Party GST :
              </span>
              {renderField(data.partyGst, handleField('partyGst'), {
                placeholder: '24XXXXXXXXXXXXX',
                style: { fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' },
              })}
            </div>
          </div>

          <div
            style={{
              flex: '0 0 40%',
              border: `1.5px solid ${borderSoft}`,
              backgroundColor: tintBg,
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '6px',
            }}
          >
            <div style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: primaryLabel }}>
              Invoice Details
            </div>
            {[
              { label: 'Invoice No.', field: 'invoiceNo', ph: 'DC-001', bold: true },
              { label: 'Invoice Date', field: 'invoiceDate', ph: 'DD/MM/YYYY' },
              { label: 'Ch. No.', field: 'chNo', ph: 'Challan No.' },
              { label: 'Ch. Date', field: 'chDate', ph: 'DD/MM/YYYY' },
            ].map((m) => (
              <div key={m.field} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderBottom: `1px solid ${borderSoft}`, paddingBottom: '2px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: primaryLabel, whiteSpace: 'nowrap' }}>
                  {m.label}
                </span>
                <div style={{ width: '145px' }}>
                  {renderField(data[m.field], handleField(m.field), {
                    placeholder: m.ph,
                    align: 'right',
                    style: { fontSize: m.bold ? '13.5px' : '12.5px', fontWeight: m.bold ? 800 : 600 },
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ITEMS TABLE */}
        <div
          style={{
            marginTop: '14px',
            border: `1.5px solid ${borderSoft}`,
            borderRadius: '12px',
            overflow: 'hidden',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '420px',
          }}
        >
          <div
            style={{
              display: 'flex',
              backgroundColor: accent,
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 700,
              letterSpacing: '0.4px',
              textTransform: 'uppercase',
            }}
          >
            <div style={{ width: '46px', padding: '8px 4px', textAlign: 'center' }}>No.</div>
            <div style={{ flex: 1, padding: '8px 10px' }}>Particulars</div>
            <div style={{ width: '92px', padding: '8px 4px', textAlign: 'center' }}>HSN/SAC</div>
            <div style={{ width: '68px', padding: '8px 6px', textAlign: 'right' }}>Qty.</div>
            <div style={{ width: '82px', padding: '8px 6px', textAlign: 'right' }}>Rate</div>
            <div style={{ width: '124px', padding: '8px 10px', textAlign: 'right' }}>Amount</div>
          </div>

          <div style={{ flex: 1 }}>
            {items.map((item, idx) => (
              <div
                key={idx}
                className="group"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: '34px',
                  borderBottom: `1px solid ${borderSoft}`,
                  backgroundColor: idx % 2 === 1 ? tintBg : 'transparent',
                }}
              >
                <div style={{ width: '46px', padding: '4px' }}>
                  {renderField(item.srNo, handleItem(idx, 'srNo'), { placeholder: String(idx + 1), align: 'center', style: { fontSize: '12.5px', fontWeight: 700 } })}
                </div>
                <div style={{ flex: 1, padding: '4px 10px', display: 'flex', alignItems: 'center' }}>
                  {renderField(item.particulars, handleItem(idx, 'particulars'), {
                    placeholder: idx === 0 ? 'Fancy Embroidery Saree / Work...' : '',
                    style: { fontSize: '13px', fontWeight: 600 },
                  })}
                  {!readOnly && items.length > 1 && (
                    <button type="button" onClick={() => onRemoveItem && onRemoveItem(idx)} title="Remove Row" className="no-print opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity ml-1 p-1 rounded hover:bg-red-100 text-red-700">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div style={{ width: '92px', padding: '4px' }}>
                  {renderField(item.hsnSac, handleItem(idx, 'hsnSac'), { placeholder: '5810', align: 'center', style: { fontSize: '12.5px', fontWeight: 600 } })}
                </div>
                <div style={{ width: '68px', padding: '4px 6px' }}>
                  {renderField(item.qty, handleItem(idx, 'qty'), { placeholder: '0', align: 'right', style: { fontSize: '12.5px', fontWeight: 600 } })}
                </div>
                <div style={{ width: '82px', padding: '4px 6px' }}>
                  {renderField(item.rate, handleItem(idx, 'rate'), { placeholder: '0.00', align: 'right', style: { fontSize: '12.5px', fontWeight: 600 } })}
                </div>
                <div style={{ width: '124px', padding: '4px 10px' }}>
                  {renderField(item.amount, handleItem(idx, 'amount'), {
                    placeholder: '0.00',
                    align: 'right',
                    style: { fontSize: '13px', fontWeight: 700 },
                    readOnlyFormat: (v) => {
                      if (!v) return '';
                      const n = Number(v);
                      return Number.isFinite(n) ? formatINR(n) : v;
                    },
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM SPLIT SUMMARY + TERMS + SIGNATURE */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '14px', alignItems: 'stretch' }}>
          {/* Left: Amount in words + Terms */}
          <div style={{ flex: '1 1 54%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ border: `1.5px solid ${borderSoft}`, backgroundColor: tintBg, borderRadius: '10px', padding: '9px 12px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.7px', color: primaryLabel, marginBottom: '3px' }}>
                Amount in Words (Rs.)
              </div>
              {renderField(data.amountInWords, handleField('amountInWords'), {
                placeholder: 'Amount in words (auto-generated)',
                style: { fontSize: '12.5px', fontWeight: 700 },
              })}
            </div>

            <div style={{ flex: 1, border: `1.5px solid ${borderSoft}`, borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.7px', color: primaryLabel, marginBottom: '5px' }}>
                Terms &amp; Conditions
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {terms.map((term, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '6px', fontSize: '11px', color: ink, fontWeight: 500 }}>
                    <span style={{ color: primaryLabel, fontWeight: 700 }}>{idx + 1}.</span>
                    <div style={{ flex: 1 }}>
                      {renderField(term, handleTerm(idx), { style: { fontSize: '11px', fontWeight: 500 } })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Tax Summary + Signature */}
          <div style={{ flex: '0 0 44%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ border: `1.5px solid ${borderSoft}`, borderRadius: '10px', overflow: 'hidden' }}>
              {summaryRowsConfig.map((row) => (
                <div
                  key={row.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: row.isTotal ? '8px 12px' : '5px 12px',
                    borderBottom: row.isTotal ? 'none' : `1px solid ${borderSoft}`,
                    backgroundColor: row.isTotal ? accent : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: row.isTotal ? '13px' : '12px', fontWeight: row.isTotal ? 800 : 700, color: row.isTotal ? '#ffffff' : primaryLabel }}>
                    <span>{row.label}</span>
                    {row.pctField && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px', backgroundColor: tintBg, padding: '1px 5px', borderRadius: '4px', fontSize: '11.5px' }}>
                        {renderPercentInput(row.pctField, row.pctDefault, '24px')}
                        <span>%</span>
                      </span>
                    )}
                  </div>
                  <div style={{ width: '115px' }}>
                    {row.isTotal
                      ? renderField(
                          autoCalc ? formatEditableSummary(data[row.key], true) : data[row.key],
                          handleAmountOverride(row.key),
                          {
                            align: 'right',
                            style: { fontSize: '15px', fontWeight: 800, color: '#ffffff' },
                            readOnlyFormat: formatRequiredAmountDisplay,
                          }
                        )
                      : renderSummaryAmountCell(row, '12.5px')}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                border: `1.5px solid ${borderSoft}`,
                borderRadius: '10px',
                padding: '10px 14px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: '78px',
              }}
            >
              {renderField(data.forCompany, handleField('forCompany'), {
                placeholder: 'For, Dwarkesh Creation',
                align: 'center',
                style: { color: primaryLabel, fontSize: '12.5px', fontWeight: 800 },
              })}
              <div style={{ height: '24px' }} />
              {renderField(data.signatoryTitle, handleField('signatoryTitle'), {
                placeholder: 'Proprietor',
                align: 'center',
                style: { color: primaryLabel, fontSize: '15px', fontWeight: 800 },
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TEMPLATE 3: ROYAL MINIMAL (Framed Luxury Architectural Grid)
  // =========================================================================
  const lineColor = darkPaper ? 'rgba(255,255,255,0.28)' : rgbaFromHex(accent, 0.35);

  return (
    <div
      data-invoice-pdf-root="true"
      className="invoice-paper select-none shadow-2xl"
      style={{
        backgroundColor: bg,
        color: ink,
        padding: '22px',
        userSelect: readOnly ? 'text' : 'auto',
      }}
    >
      <div
        style={{
          border: `1.5px solid ${accent}`,
          outline: `4px solid ${rgbaFromHex(accent, 0.14)}`,
          borderRadius: '6px',
          minHeight: '1079px',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 20px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Accent Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '10px', borderBottom: `2px solid ${accent}` }}>
          <div style={{ width: '33%' }}>
            {renderField(data.headerGreeting, handleField('headerGreeting'), {
              placeholder: 'Shree Ganeshaya Namah',
              style: { color: primaryLabel, fontSize: '12px', fontWeight: 700 },
            })}
          </div>
          <div style={{ width: '34%', textAlign: 'center' }}>
            <span
              style={{
                display: 'inline-block',
                border: `1.5px solid ${accent}`,
                padding: '3px 16px',
                borderRadius: '999px',
                backgroundColor: tintBg,
              }}
            >
              {renderField(data.invoiceTitle || 'TAX INVOICE', handleField('invoiceTitle'), {
                align: 'center',
                style: { color: primaryLabel, fontSize: '13px', fontWeight: 800, letterSpacing: '1.5px', width: '135px' },
              })}
            </span>
          </div>
          <div style={{ width: '33%' }}>
            {renderField(data.headerPhone, handleField('headerPhone'), {
              placeholder: 'Mo. 76987 88783',
              align: 'right',
              style: { color: primaryLabel, fontSize: '12.5px', fontWeight: 700 },
            })}
          </div>
        </div>

        {/* Centered Luxury Brand Block */}
        <div style={{ textAlign: 'center', padding: '12px 10px', borderBottom: `1px solid ${lineColor}` }}>
          {renderField(data.companyName, handleField('companyName'), {
            placeholder: 'Dwarkesh Creation',
            align: 'center',
            className: 'invoice-serif-title',
            style: { color: primaryLabel, fontSize: '38px', fontWeight: 800, lineHeight: '1.1' },
          })}
          <div style={{ marginTop: '4px' }}>
            {renderField(data.companyTagline, handleField('companyTagline'), {
              placeholder: 'All Types Exclusive Fancy Embroidery Work',
              align: 'center',
              style: { color: ink, fontSize: '13.5px', fontWeight: 700, letterSpacing: '0.5px' },
            })}
          </div>
          <div style={{ marginTop: '5px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ minWidth: '370px' }}>
              {renderField(data.companyAddress, handleField('companyAddress'), {
                placeholder: '31, 2nd Floor, R.K. Ind., Kapodara, Varachha Road, Surat.',
                align: 'center',
                style: { fontSize: '12px', fontWeight: 500, color: ink },
              })}
            </div>
            <span style={{ color: primaryLabel, fontWeight: 800 }}>•</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: primaryLabel }}>GSTIN:</span>
              <div style={{ width: '140px' }}>
                {renderField(data.companyGst, handleField('companyGst'), {
                  placeholder: '24GBHPS1073M1Z8',
                  style: { fontSize: '12px', fontWeight: 800, color: primaryLabel },
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Metadata Strip */}
        <div style={{ display: 'flex', gap: '14px', marginTop: '12px' }}>
          <div style={{ flex: '1 1 58%', borderLeft: `4px solid ${accent}`, paddingLeft: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: primaryLabel }}>
              Party Details (M/s.)
            </div>
            {renderField(data.partyName, handleField('partyName'), {
              placeholder: 'Enter Party / Company Name',
              style: { fontSize: '14.5px', fontWeight: 800 },
            })}
            {renderField(data.partyAddressLine1, handleField('partyAddressLine1'), {
              placeholder: 'Address Line 1',
              style: { fontSize: '12px', fontWeight: 500 },
            })}
            {renderField(data.partyAddressLine2, handleField('partyAddressLine2'), {
              placeholder: 'Address Line 2 (City / State)',
              style: { fontSize: '12px', fontWeight: 500 },
            })}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: primaryLabel, whiteSpace: 'nowrap' }}>Party GST :</span>
              {renderField(data.partyGst, handleField('partyGst'), {
                placeholder: '24XXXXXXXXXXXXX',
                style: { fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' },
              })}
            </div>
          </div>

          <div style={{ flex: '0 0 40%', backgroundColor: tintBg, border: `1px solid ${lineColor}`, borderRadius: '6px', padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '5px' }}>
            {[
              { label: 'Invoice No.', field: 'invoiceNo', ph: 'DC-001', bold: true },
              { label: 'Invoice Date', field: 'invoiceDate', ph: 'DD/MM/YYYY' },
              { label: 'Challan No.', field: 'chNo', ph: 'Challan No.' },
              { label: 'Challan Date', field: 'chDate', ph: 'DD/MM/YYYY' },
            ].map((m) => (
              <div key={m.field} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: primaryLabel, whiteSpace: 'nowrap' }}>{m.label}</span>
                <div style={{ width: '135px', borderBottom: `1px solid ${lineColor}` }}>
                  {renderField(data[m.field], handleField(m.field), {
                    placeholder: m.ph,
                    align: 'right',
                    style: { fontSize: m.bold ? '13px' : '12px', fontWeight: m.bold ? 800 : 600 },
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Structured Bordered Table */}
        <div style={{ marginTop: '14px', border: `1.5px solid ${accent}`, borderRadius: '6px', overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '420px' }}>
          <div style={{ display: 'flex', backgroundColor: strongTintBg, borderBottom: `1.5px solid ${accent}`, color: primaryLabel, fontSize: '12.5px', fontWeight: 800, textTransform: 'uppercase' }}>
            <div style={{ width: '46px', padding: '7px 4px', textAlign: 'center', borderRight: `1px solid ${lineColor}` }}>No.</div>
            <div style={{ flex: 1, padding: '7px 10px', borderRight: `1px solid ${lineColor}` }}>Particulars</div>
            <div style={{ width: '90px', padding: '7px 4px', textAlign: 'center', borderRight: `1px solid ${lineColor}` }}>HSN/SAC</div>
            <div style={{ width: '68px', padding: '7px 6px', textAlign: 'right', borderRight: `1px solid ${lineColor}` }}>Qty.</div>
            <div style={{ width: '80px', padding: '7px 6px', textAlign: 'right', borderRight: `1px solid ${lineColor}` }}>Rate</div>
            <div style={{ width: '122px', padding: '7px 8px', textAlign: 'right' }}>Amount</div>
          </div>

          <div style={{ flex: 1 }}>
            {items.map((item, idx) => (
              <div key={idx} className="group" style={{ display: 'flex', minHeight: '32px', borderBottom: `1px dashed ${lineColor}`, alignItems: 'stretch' }}>
                <div style={{ width: '46px', padding: '4px', borderRight: `1px solid ${lineColor}`, display: 'flex', alignItems: 'center' }}>
                  {renderField(item.srNo, handleItem(idx, 'srNo'), { placeholder: String(idx + 1), align: 'center', style: { fontSize: '12.5px', fontWeight: 700 } })}
                </div>
                <div style={{ flex: 1, padding: '4px 10px', borderRight: `1px solid ${lineColor}`, display: 'flex', alignItems: 'center' }}>
                  {renderField(item.particulars, handleItem(idx, 'particulars'), {
                    placeholder: idx === 0 ? 'Fancy Embroidery Saree / Work...' : '',
                    style: { fontSize: '13px', fontWeight: 600 },
                  })}
                  {!readOnly && items.length > 1 && (
                    <button type="button" onClick={() => onRemoveItem && onRemoveItem(idx)} title="Remove Row" className="no-print opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity ml-1 p-1 rounded hover:bg-red-100 text-red-700">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div style={{ width: '90px', padding: '4px', borderRight: `1px solid ${lineColor}`, display: 'flex', alignItems: 'center' }}>
                  {renderField(item.hsnSac, handleItem(idx, 'hsnSac'), { placeholder: '5810', align: 'center', style: { fontSize: '12.5px', fontWeight: 600 } })}
                </div>
                <div style={{ width: '68px', padding: '4px 6px', borderRight: `1px solid ${lineColor}`, display: 'flex', alignItems: 'center' }}>
                  {renderField(item.qty, handleItem(idx, 'qty'), { placeholder: '0', align: 'right', style: { fontSize: '12.5px', fontWeight: 600 } })}
                </div>
                <div style={{ width: '80px', padding: '4px 6px', borderRight: `1px solid ${lineColor}`, display: 'flex', alignItems: 'center' }}>
                  {renderField(item.rate, handleItem(idx, 'rate'), { placeholder: '0.00', align: 'right', style: { fontSize: '12.5px', fontWeight: 600 } })}
                </div>
                <div style={{ width: '122px', padding: '4px 8px', display: 'flex', alignItems: 'center' }}>
                  {renderField(item.amount, handleItem(idx, 'amount'), {
                    placeholder: '0.00',
                    align: 'right',
                    style: { fontSize: '13px', fontWeight: 700 },
                    readOnlyFormat: (v) => {
                      if (!v) return '';
                      const n = Number(v);
                      return Number.isFinite(n) ? formatINR(n) : v;
                    },
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Summary & Signatory */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
          <div style={{ flex: '1 1 54%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ borderBottom: `1.5px solid ${accent}`, paddingBottom: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: primaryLabel, textTransform: 'uppercase' }}>
                Rs. (In Words) :
              </span>
              <div style={{ marginTop: '2px' }}>
                {renderField(data.amountInWords, handleField('amountInWords'), {
                  placeholder: 'Amount in words (auto-generated)',
                  style: { fontSize: '12.5px', fontWeight: 700 },
                })}
              </div>
            </div>

            <div style={{ flex: 1, backgroundColor: tintBg, border: `1px solid ${lineColor}`, borderRadius: '6px', padding: '8px 10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: primaryLabel, textTransform: 'uppercase', marginBottom: '4px' }}>
                Terms &amp; Conditions
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {terms.map((term, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '6px', fontSize: '11px', color: ink }}>
                    <span style={{ color: primaryLabel, fontWeight: 700 }}>{idx + 1}.</span>
                    <div style={{ flex: 1 }}>
                      {renderField(term, handleTerm(idx), { style: { fontSize: '11px', fontWeight: 500 } })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ flex: '0 0 44%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ border: `1.5px solid ${accent}`, borderRadius: '6px', overflow: 'hidden' }}>
              {summaryRowsConfig.map((row) => (
                <div
                  key={row.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: row.isTotal ? '7px 10px' : '4px 10px',
                    borderBottom: row.isTotal ? 'none' : `1px solid ${lineColor}`,
                    backgroundColor: row.isTotal ? strongTintBg : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: row.isTotal ? '13px' : '12px', fontWeight: row.isTotal ? 800 : 700, color: primaryLabel }}>
                    <span>{row.label}</span>
                    {row.pctField && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px', fontSize: '11.5px' }}>
                        ({renderPercentInput(row.pctField, row.pctDefault, '24px')}%)
                      </span>
                    )}
                  </div>
                  <div style={{ width: '115px' }}>{renderSummaryAmountCell(row, '12.5px')}</div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: `1.5px solid ${accent}`, paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', minHeight: '62px' }}>
              <div style={{ width: '60%' }}>
                {renderField(data.forCompany, handleField('forCompany'), {
                  placeholder: 'For, Dwarkesh Creation',
                  style: { color: primaryLabel, fontSize: '12px', fontWeight: 800 },
                })}
              </div>
              <div style={{ width: '38%' }}>
                {renderField(data.signatoryTitle, handleField('signatoryTitle'), {
                  placeholder: 'Proprietor',
                  align: 'right',
                  style: { color: primaryLabel, fontSize: '14.5px', fontWeight: 800 },
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
