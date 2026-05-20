import { useState, useMemo, useEffect } from 'react';
import { monthKey, pad } from '../utils/helpers';
import { renderMonthlyBillHTML, printHTML } from '../utils/billRenderer';

export default function MonthlyView({ bills, settings }) {
  const [selPatient, setSelPatient] = useState('');
  const [selMonth, setSelMonth]     = useState('');
  const [cssText, setCssText]       = useState('');

  useEffect(() => {
    const styles = Array.from(document.querySelectorAll('style')).map(s => s.textContent).join('\n');
    const links  = Array.from(document.querySelectorAll('link[rel=stylesheet]')).map(l => `@import url('${l.href}');`).join('\n');
    setCssText(links + '\n' + styles);
  }, []);

  const patients = useMemo(() => [...new Set(bills.map(b => b.patient))].sort(), [bills]);
  const months   = useMemo(() => [...new Set(bills.map(b => monthKey(b.date)))].sort((a, b) => new Date('01 ' + a) - new Date('01 ' + b)), [bills]);

  const filtered = useMemo(() => {
    if (!selPatient || !selMonth) return [];
    return bills
      .filter(b => b.patient === selPatient && monthKey(b.date) === selMonth)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [bills, selPatient, selMonth]);

  const invoiceHTML = useMemo(() => {
    if (!filtered.length) return '';
    return renderMonthlyBillHTML(filtered, settings);
  }, [filtered, settings]);

  const handlePrint = () => {
    if (!invoiceHTML) return;
    printHTML(invoiceHTML, cssText);
  };

  return (
    <div className="view">
      <div className="section-head">
        <div><h2>Monthly Invoice Generator</h2><p>Auto-generated from daily bills</p></div>
      </div>

      <div className="form-card">
        <div className="form-body" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group">
            <label>Select Patient</label>
            <select style={{ minWidth: 200 }} value={selPatient} onChange={e => setSelPatient(e.target.value)}>
              <option value="">-- Select Patient --</option>
              {patients.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Select Month</label>
            <select style={{ minWidth: 180 }} value={selMonth} onChange={e => setSelMonth(e.target.value)}>
              <option value="">-- Select Month --</option>
              {months.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
      </div>

      {selPatient && selMonth && filtered.length === 0 && (
        <div className="empty-state">
          <div className="icon">📊</div>
          <h3>No bills found for {selPatient} in {selMonth}</h3>
        </div>
      )}

      {invoiceHTML && (
        <div>
          <div className="action-toolbar">
            <span className="toolbar-label">📊 Monthly Invoice – {selPatient} – {selMonth}</span>
            <button className="btn btn-sm btn-pdf" onClick={handlePrint}>🖨 Print / PDF</button>
          </div>
          <div dangerouslySetInnerHTML={{ __html: invoiceHTML }} />
        </div>
      )}
    </div>
  );
}
