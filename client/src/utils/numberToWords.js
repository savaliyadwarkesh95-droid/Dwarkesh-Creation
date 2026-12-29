const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function twoDigitsToWords(n) {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return `${TENS[ten]}${one ? ` ${ONES[one]}` : ''}`.trim();
}

function threeDigitsToWords(n) {
  if (n === 0) return '';
  const hundred = Math.floor(n / 100);
  const rem = n % 100;
  const parts = [];
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rem > 0) parts.push(twoDigitsToWords(rem));
  return parts.join(' ');
}

/**
 * Converts a positive number into Indian English Rupees words.
 * E.g. 125430.50 -> "Rupees One Lakh Twenty Five Thousand Four Hundred Thirty and Fifty Paise Only"
 */
export function numberToIndianRupeesWords(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) return '';

  const rounded = Math.round(numeric * 100) / 100;
  let integerPart = Math.floor(rounded);
  const paisePart = Math.round((rounded - integerPart) * 100);

  if (integerPart === 0 && paisePart === 0) return '';

  const segments = [];
  const crores = Math.floor(integerPart / 10000000);
  integerPart %= 10000000;

  const lakhs = Math.floor(integerPart / 100000);
  integerPart %= 100000;

  const thousands = Math.floor(integerPart / 1000);
  integerPart %= 1000;

  const hundredsAndBelow = integerPart;

  if (crores > 0) segments.push(`${threeDigitsToWords(crores)} Crore`);
  if (lakhs > 0) segments.push(`${twoDigitsToWords(lakhs)} Lakh`);
  if (thousands > 0) segments.push(`${twoDigitsToWords(thousands)} Thousand`);
  if (hundredsAndBelow > 0) segments.push(threeDigitsToWords(hundredsAndBelow));

  let result = '';
  if (segments.length > 0) {
    result = `Rupees ${segments.join(' ')}`;
  }

  if (paisePart > 0) {
    const paiseWords = twoDigitsToWords(paisePart);
    result = result ? `${result} and ${paiseWords} Paise` : `${paiseWords} Paise`;
  }

  return `${result} Only`.replace(/\s+/g, ' ').trim();
}

export function formatINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0.00';
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDateDDMMYYYY(date = new Date()) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}
