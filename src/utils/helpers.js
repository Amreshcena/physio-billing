// ── DATE & FORMAT UTILS ──

export const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
export const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export const pad = (n) => String(n).padStart(2, '0');

export const fmtDate = (dt) => {
  const d = new Date(dt + 'T00:00:00');
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const fmtShort = (dt) => {
  const d = new Date(dt + 'T00:00:00');
  return `${pad(d.getDate())}-${MONTHS[d.getMonth()].slice(0, 3)}-${d.getFullYear()}`;
};

export const dayName = (dt) => DAYS[new Date(dt + 'T00:00:00').getDay()];

export const monthKey = (dt) => {
  const d = new Date(dt + 'T00:00:00');
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const toWords = (n) => {
  const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten',
    'Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  if (!n) return 'Zero';
  if (n < 20) return a[n];
  if (n < 100) return b[~~(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
  if (n < 1000) return a[~~(n / 100)] + ' Hundred' + (n % 100 ? ' ' + toWords(n % 100) : '');
  if (n < 100000) return toWords(~~(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + toWords(n % 1000) : '');
  if (n < 10000000) return toWords(~~(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + toWords(n % 100000) : '');
  return n.toString();
};

export const todayISO = () => new Date().toISOString().split('T')[0];
