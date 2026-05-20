import { useState, useEffect, useMemo } from 'react';
import Modal from '../components/Modal';
import { monthKey, pad, MONTHS, dayName } from '../utils/helpers';
import { renderDailyBillHTML, printHTML } from '../utils/billRenderer';
import { deleteBillById } from '../utils/storage';

export default function DailyView({ bills, settings, onBillDeleted, showToast, onNavigate }) {
  const [filterPatient, setFilterPatient] = useState('');
  const [filterMonth, setFilterMonth]     = useState('');
  const [viewBill, setViewBill]           = useState(null);
  const [cssText, setCssText]             = useState('');

  useEffect(() => {
    const styles = Array.from(document.querySelectorAll('style')).map(s => s.textContent).join('\n');
    const links  = Array.from(document.querySelectorAll('link[rel=stylesheet]')).map(l => `@import url('${l.href}');`).join('\n');
    setCssText(links + '\n' + styles);
  }, []);

  const patients = useMemo(() => [...new Set(bills.map(b => b.patient))].sort(), [bills]);
  const months   = useMemo(() => [...new Set(bills.map(b => monthKey(b.date)))].sort((a, b) => new Date('01 ' + a) - new Date('01 ' + b)), [bills]);

  const filtered = useMemo(() => {
    return bills
      .filter(b => (!filterPatient || b.patient === filterPatient) && (!filterMonth || monthKey(b.date) === filterMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [bills, filterPatient, filterMonth]);

  const handleDelete = (id) => {
    if (!window.confirm('Delete this bill?')) return;
    deleteBillById(id);
    onBillDeleted();
    showToast('🗑 Bill deleted');
  };

  const handlePrint = () => {
    if (!viewBill) return;
    const html = renderDailyBillHTML(viewBill, settings, bills);
    printHTML(html, cssText);
  };

  return (
    <div className="view">
      <div className="section-head">
        <div><h2>Daily Bills</h2><p>All saved daily receipts</p></div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select
            className="form-group"
            style={{ padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: '12.5px' }}
            value={filterPatient}
            onChange={e => setFilterPatient(e.target.value)}
          >
            <option value="">All Patients</option>
            {patients.map(p => <option key={p}>{p}</option>)}
          </select>
          <select
            className="form-group"
            style={{ padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: '12.5px' }}
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
          >
            <option value="">All Months</option>
            {months.map(m => <option key={m}>{m}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => onNavigate('entry')}>➕ New Entry</button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📄</div>
          <h3>No bills found</h3>
          <p>Start by adding a new bill entry</p>
        </div>
      ) : (
        <div className="bills-grid">
          {filtered.map(b => {
            const d = new Date(b.date + 'T00:00:00');
            return (
              <div className="bill-row" key={b.id}>
                <div className="bill-row-date">
                  <div className="day-num">{pad(d.getDate())}</div>
                  <div className="month">{MONTHS[d.getMonth()].slice(0, 3)} {d.getFullYear()}</div>
                </div>
                <div className="bill-row-info">
                  <div className="patient">{b.patient}</div>
                  <div className="meta">
                    {dayName(b.date)} &nbsp;·&nbsp; {b.mode} &nbsp;·&nbsp; {b.diagnosis || '—'} &nbsp;·&nbsp; Receipt: {b.billno}
                  </div>
                </div>
                <div className="bill-row-amount">₹{b.total.toLocaleString('en-IN')}</div>
                <div className="bill-row-actions">
                  <button className="btn btn-sm btn-outline" onClick={() => setViewBill(b)}>👁 View</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.id)}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!viewBill} title="Bill Preview" onClose={() => setViewBill(null)}>
        <div className="action-toolbar" style={{ marginBottom: 16 }}>
          <span className="toolbar-label">Actions</span>
          <button className="btn btn-sm btn-pdf" onClick={handlePrint}>🖨 Print / PDF</button>
        </div>
        {viewBill && (
          <div dangerouslySetInnerHTML={{ __html: renderDailyBillHTML(viewBill, settings, bills) }} />
        )}
      </Modal>
    </div>
  );
}
