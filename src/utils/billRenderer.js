// ── BILL HTML RENDERER ──
// Generates print-ready HTML strings for daily receipts and monthly invoices

import { fmtDate, fmtShort, dayName, monthKey, toWords, pad, MONTHS } from './helpers';

export function renderDailyBillHTML(bill, settings, allBills = []) {
  const s = settings;
  const mk = monthKey(bill.date);
  const sessInMonth =
    allBills.filter(b => b.patient === bill.patient && monthKey(b.date) === mk && b.date <= bill.date).length || bill.sessNo || 1;

  const rows = bill.services.map(sv => `
    <tr>
      <td><strong>${sv.desc}</strong>${sv.subdesc ? `<br><span style="font-size:11px;color:#5a7070">${sv.subdesc}</span>` : ''}</td>
      <td>${sv.therapist}</td>
      <td style="text-align:center">${sv.duration}</td>
      <td>₹${sv.amount.toLocaleString('en-IN')}</td>
    </tr>`).join('');

  const subtotal = bill.services.reduce((a, b) => a + b.amount, 0);

  return `
  <div class="bill-card">
    <div class="bill-header">
      <div class="logo-circle">JM</div>
      <div class="header-text">
        <h1>${s.clinic}</h1>
        <div class="sub">${s.doctor}</div>
        <div class="quals">${s.quals} &nbsp;|&nbsp; ${s.city} &nbsp;|&nbsp; ☎ ${s.phone}</div>
      </div>
      <div class="header-right">
        <div class="bill-type">Daily Receipt</div>
        <div class="bill-no">Receipt No: ${bill.billno}</div>
      </div>
    </div>
    <div class="bill-meta">
      <div class="meta-item"><span class="meta-label">Date</span><span class="meta-value">${fmtDate(bill.date)}</span></div>
      <div class="meta-item"><span class="meta-label">Day</span><span class="meta-value">${dayName(bill.date)}</span></div>
      <div class="meta-item"><span class="meta-label">Session No.</span><span class="meta-value">#${pad(sessInMonth)} of ${mk}</span></div>
      <div class="meta-item"><span class="meta-label">Mode</span><span class="meta-value">${bill.mode}</span></div>
    </div>
    <div class="patient-section">
      <div class="pi"><span class="pi-label">Patient Name</span><span class="pi-value">${bill.patient}</span></div>
      <div class="pi"><span class="pi-label">Age / Gender</span><span class="pi-value">${bill.age || '—'}</span></div>
      <div class="pi"><span class="pi-label">Diagnosis</span><span class="pi-value">${bill.diagnosis || '—'}</span></div>
      ${bill.policy ? `<div class="pi"><span class="pi-label">Policy No.</span><span class="pi-value">${bill.policy}</span></div>` : ''}
      ${bill.insurer ? `<div class="pi"><span class="pi-label">Insurer</span><span class="pi-value">${bill.insurer}</span></div>` : ''}
    </div>
    <table class="bill-table">
      <thead><tr>
        <th>Description of Service</th>
        <th>Therapist</th>
        <th style="text-align:center">Duration</th>
        <th>Amount (₹)</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals-section">
      <div class="totals-box">
        <div class="totals-row"><span>Sub Total</span><span>₹${subtotal.toLocaleString('en-IN')}</span></div>
        <div class="totals-row grand"><span>Total Paid</span><span>₹${subtotal.toLocaleString('en-IN')}</span></div>
      </div>
    </div>
    <div class="amount-words">
      Amount in words: <strong>Rupees ${toWords(subtotal)} Only</strong> &nbsp;
      <span class="status-paid">Paid</span>
    </div>
    <div class="bill-footer">
      <div class="footer-note">${bill.footer || ''}</div>
      <div class="sig-block">
        ${s.sig ? `<img src="${s.sig}" class="sig-img" alt="Signature">` : '<div class="sig-line"></div>'}
        <div class="sig-name">${s.doctor}</div>
        <div class="sig-sub">${s.quals}</div>
        <div class="sig-sub">${s.clinic}, ${s.city}</div>
      </div>
    </div>
  </div>`;
}

export function renderMonthlyBillHTML(filtered, settings) {
  const s = settings;
  const pat = filtered[0].patient;
  const pInfo = filtered[0];
  const total = filtered.reduce((sum, b) => sum + b.total, 0);
  const first = filtered[0];
  const last = filtered[filtered.length - 1];
  const mon = monthKey(last.date);
  const lastDate = new Date(last.date + 'T00:00:00');
  const bno = `JM-INV/${lastDate.getFullYear()}/${pad(lastDate.getMonth() + 1)}/MB`;

  const rows = filtered.map((b, i) => `
    <tr>
      <td style="text-align:center">${pad(i + 1)}</td>
      <td><span class="session-date">${fmtDate(b.date)}</span><br><span class="session-day">${dayName(b.date)}</span></td>
      <td>${b.services.map(sv => sv.desc).join(', ')}</td>
      <td style="text-align:center">${b.services.map(sv => sv.duration).join(', ')}</td>
      <td>₹${b.total.toLocaleString('en-IN')}</td>
    </tr>`).join('');

  return `
  <div class="bill-card">
    <div class="bill-header">
      <div class="logo-circle">JM</div>
      <div class="header-text">
        <h1>${s.clinic}</h1>
        <div class="sub">${s.doctor}</div>
        <div class="quals">${s.quals} &nbsp;|&nbsp; ${s.city} &nbsp;|&nbsp; ☎ ${s.phone}</div>
      </div>
      <div class="header-right">
        <div class="bill-type">Monthly Invoice</div>
        <div class="bill-no">Invoice No: ${bno}</div>
      </div>
    </div>
    <div class="bill-meta">
      <div class="meta-item"><span class="meta-label">Invoice Period</span><span class="meta-value">${fmtShort(first.date)} – ${fmtShort(last.date)}</span></div>
      <div class="meta-item"><span class="meta-label">Month</span><span class="meta-value">${mon}</span></div>
      <div class="meta-item"><span class="meta-label">Sessions This Month</span><span class="meta-value">${filtered.length} Sessions</span></div>
    </div>
    <div class="patient-section">
      <div class="pi"><span class="pi-label">Patient Name</span><span class="pi-value">${pat}</span></div>
      <div class="pi"><span class="pi-label">Age / Gender</span><span class="pi-value">${pInfo.age || '—'}</span></div>
      <div class="pi"><span class="pi-label">Diagnosis</span><span class="pi-value">${pInfo.diagnosis || '—'}</span></div>
      ${pInfo.policy ? `<div class="pi"><span class="pi-label">Policy No.</span><span class="pi-value">${pInfo.policy}</span></div>` : ''}
      ${pInfo.insurer ? `<div class="pi"><span class="pi-label">Insurer</span><span class="pi-value">${pInfo.insurer}</span></div>` : ''}
    </div>
    <table class="bill-table">
      <thead><tr>
        <th style="text-align:center;width:42px">#</th>
        <th>Date &amp; Day</th>
        <th>Service Description</th>
        <th style="text-align:center">Duration</th>
        <th>Amount (₹)</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals-section">
      <div class="totals-box">
        <div class="totals-row"><span>Total Sessions</span><span>${filtered.length}</span></div>
        <div class="totals-row"><span>Sub Total</span><span>₹${total.toLocaleString('en-IN')}</span></div>
        <div class="totals-row grand"><span>Total Payable</span><span>₹${total.toLocaleString('en-IN')}</span></div>
      </div>
    </div>
    <div class="amount-words">
      Amount in words: <strong>Rupees ${toWords(total)} Only</strong> &nbsp;
      <span class="status-paid">Paid</span>
    </div>
    <div class="bill-footer">
      <div class="footer-note"></div>
      <div class="sig-block">
        ${s.sig ? `<img src="${s.sig}" class="sig-img" alt="Signature">` : '<div class="sig-line"></div>'}
        <div class="sig-name">${s.doctor}</div>
        <div class="sig-sub">${s.quals}</div>
        <div class="sig-sub">${s.clinic}, ${s.city}</div>
      </div>
    </div>
  </div>`;
}

export function printHTML(innerHtml, cssText) {
  const w = window.open('', '_blank', 'width=960,height=800');
  w.document.write(`<!DOCTYPE html><html><head><title> </title>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Source+Sans+3:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>${cssText}</style>
    <style>.action-toolbar{display:none!important}@page{size:A4;margin:12mm;margin-top:8mm;}
    @media print{html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}</style>
    </head><body>${innerHtml}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 700);
}
