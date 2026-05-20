import { useState, useEffect } from 'react';
import ServiceRow from '../components/ServiceRow';
import Modal from '../components/Modal';
import { todayISO, monthKey, pad } from '../utils/helpers';
import { renderDailyBillHTML, printHTML } from '../utils/billRenderer';
import { addBill } from '../utils/storage';

function makeBlankService(settings) {
  return {
    desc: settings.service,
    subdesc: settings.subdesc,
    therapist: settings.doctor,
    duration: settings.duration,
    amount: settings.rate,
  };
}

export default function EntryView({ settings, patients, bills, onBillSaved, showToast, onNavigate }) {
  const [date, setDate]           = useState(todayISO());
  const [mode, setMode]           = useState('Home Visit');
  const [billno, setBillno]       = useState('');
  const [patient, setPatient]     = useState('');
  const [age, setAge]             = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [policy, setPolicy]       = useState('');
  const [insurer, setInsurer]     = useState('');
  const [footer, setFooter]       = useState(settings.footer);
  const [services, setServices]   = useState([makeBlankService(settings)]);
  const [activeChip, setActiveChip] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingBill, setPendingBill] = useState(null);
  const [cssText, setCssText]     = useState('');

  // Grab global CSS for print
  useEffect(() => {
    const styles = Array.from(document.querySelectorAll('style')).map(s => s.textContent).join('\n');
    const links  = Array.from(document.querySelectorAll('link[rel=stylesheet]')).map(l => `@import url('${l.href}');`).join('\n');
    setCssText(links + '\n' + styles);
  }, []);

  const fillPatient = (p) => {
    setPatient(p.name);
    setAge(p.age || '');
    setDiagnosis(p.diagnosis || '');
    setPolicy(p.policy || '');
    setInsurer(p.insurer || '');
    setActiveChip(p.name);
  };

  const handleServiceChange = (idx, updated) => {
    setServices(prev => prev.map((s, i) => i === idx ? updated : s));
  };

  const addServiceRow = () => setServices(prev => [...prev, makeBlankService(settings)]);

  const removeServiceRow = (idx) => {
    if (services.length === 1) return;
    setServices(prev => prev.filter((_, i) => i !== idx));
  };

  const collectBill = () => {
    if (!date || !patient.trim()) { showToast('⚠ Please fill Date and Patient Name'); return null; }
    if (!services.length) { showToast('⚠ Add at least one service'); return null; }
    const total = services.reduce((s, x) => s + x.amount, 0);
    const mk = monthKey(date);
    const existing = bills.filter(b => b.patient === patient && monthKey(b.date) === mk);
    const sessNo = existing.length + 1;
    const d = new Date(date + 'T00:00:00');
    const autoBno = billno || `JM/${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(sessNo)}`;
    return {
      id: Date.now() + '',
      date, patient: patient.trim(), age, diagnosis, policy, insurer,
      mode, billno: autoBno, services, total, footer, sessNo,
    };
  };

  const handlePreview = () => {
    const bill = collectBill();
    if (!bill) return;
    setPendingBill(bill);
    setPreviewOpen(true);
  };

  const handleSave = () => {
    const bill = collectBill();
    if (!bill) return;
    addBill(bill);
    onBillSaved();
    showToast('✅ Bill saved!');
    clearForm();
  };

  const handleSaveFromPreview = () => {
    if (!pendingBill) return;
    addBill(pendingBill);
    onBillSaved();
    setPreviewOpen(false);
    showToast('✅ Bill saved!');
    clearForm();
    setPendingBill(null);
  };

  const handlePrintPreview = () => {
    if (!pendingBill) return;
    const html = renderDailyBillHTML(pendingBill, settings, bills);
    printHTML(html, cssText);
  };

  const clearForm = () => {
    setDate(todayISO()); setMode('Home Visit'); setBillno('');
    setPatient(''); setAge(''); setDiagnosis(''); setPolicy(''); setInsurer('');
    setFooter(settings.footer); setActiveChip('');
    setServices([makeBlankService(settings)]);
  };

  return (
    <div className="view">
      <div className="section-head">
        <div><h2>New Daily Bill Entry</h2><p>Fill in session details to generate a daily receipt</p></div>
      </div>

      {/* Clinic Banner */}
      <div style={{ background: 'var(--teal-light)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 18px', marginBottom: 20, display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.6px', fontWeight: 700 }}>Billing As:</div>
        <div><strong>{settings.clinic}</strong> &nbsp;|&nbsp; <span>{settings.doctor}</span> &nbsp;|&nbsp; <span>{settings.quals}</span></div>
        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('settings')}>Edit Clinic Info</button>
      </div>

      <div className="form-card">
        <div className="form-card-header">
          <div className="icon">📅</div>
          <div><h3>Session &amp; Patient Details</h3><p>Enter date, patient info and session details</p></div>
        </div>
        <div className="form-body">

          {/* Patient Chips */}
          <div style={{ marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 8 }}><label>Quick Select Patient (from saved)</label></div>
            <div className="patient-chips">
              {patients.length === 0
                ? <div style={{ fontSize: 12, color: 'var(--muted)' }}>No saved patients yet. Add patients in Settings.</div>
                : patients.map(p => (
                  <div
                    key={p.name}
                    className={`patient-chip${activeChip === p.name ? ' active' : ''}`}
                    onClick={() => fillPatient(p)}
                  >{p.name}</div>
                ))
              }
            </div>
          </div>
          <div className="form-divider" />

          {/* Date / Mode / Bill No */}
          <div className="form-grid" style={{ marginBottom: 16 }}>
            <div className="form-group">
              <label>Session Date *</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)}>
                <option>Home Visit</option>
                <option>Clinic Visit</option>
                <option>Hospital Visit</option>
              </select>
            </div>
            <div className="form-group">
              <label>Receipt / Bill No.</label>
              <input type="text" value={billno} onChange={e => setBillno(e.target.value)} placeholder="Auto-generated" />
            </div>
          </div>

          <div className="form-divider" />
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', color: 'var(--muted)', marginBottom: 12 }}>Patient Information</div>

          <div className="form-grid" style={{ marginBottom: 16 }}>
            <div className="form-group">
              <label>Patient Name *</label>
              <input type="text" value={patient} onChange={e => setPatient(e.target.value)} placeholder="e.g. MANIKANDAN S" />
            </div>
            <div className="form-group">
              <label>Age / Gender</label>
              <input type="text" value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 50 Yrs / Male" />
            </div>
            <div className="form-group full">
              <label>Diagnosis</label>
              <input type="text" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="e.g. Post CVA Rehabilitation" />
            </div>
            <div className="form-group">
              <label>Policy / Insurance No.</label>
              <input type="text" value={policy} onChange={e => setPolicy(e.target.value)} placeholder="Optional" />
            </div>
            <div className="form-group">
              <label>Insurer</label>
              <input type="text" value={insurer} onChange={e => setInsurer(e.target.value)} placeholder="Optional" />
            </div>
          </div>

          <div className="form-divider" />

          {/* Services Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', color: 'var(--muted)' }}>Services / Line Items</div>
            <button className="add-service-btn" style={{ width: 'auto', padding: '6px 16px' }} onClick={addServiceRow}>+ Add Service</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 100px 110px 36px', gap: 10, marginBottom: 6, padding: '0 12px' }}>
            {['Description','Therapist','Duration','Amount (₹)',''].map((h, i) => (
              <div key={i} style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.6px', color: 'var(--muted)', fontWeight: 700 }}>{h}</div>
            ))}
          </div>

          {services.map((sv, i) => (
            <ServiceRow
              key={i}
              service={sv}
              index={i}
              onChange={handleServiceChange}
              onRemove={removeServiceRow}
            />
          ))}
          <button className="add-service-btn" onClick={addServiceRow}>+ Add Another Service</button>

          <div className="form-divider" />
          <div className="form-group" style={{ maxWidth: 320, marginLeft: 'auto' }}>
            <label>Footer Note (optional)</label>
            <textarea value={footer} onChange={e => setFooter(e.target.value)} placeholder="e.g. This receipt is issued for post-hospitalization physiotherapy services…" />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={clearForm}>🗑 Clear Form</button>
            <button className="btn btn-accent" onClick={handlePreview}>👁 Preview Bill</button>
            <button className="btn btn-primary" onClick={handleSave}>💾 Save Bill</button>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <Modal open={previewOpen} title="Bill Preview" onClose={() => setPreviewOpen(false)}>
        <div className="action-toolbar" style={{ marginBottom: 16 }}>
          <span className="toolbar-label">Actions</span>
          <button className="btn btn-sm btn-pdf" onClick={handlePrintPreview}>🖨 Print / PDF</button>
          <button className="btn btn-sm btn-primary" onClick={handleSaveFromPreview}>💾 Save Bill</button>
        </div>
        {pendingBill && (
          <div dangerouslySetInnerHTML={{ __html: renderDailyBillHTML(pendingBill, settings, bills) }} />
        )}
      </Modal>
    </div>
  );
}
