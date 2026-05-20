import { useState, useRef } from 'react';
import { saveSettings as persistSettings, addPatient, deletePatientByName, clearAllBills, exportBackup, importBackup } from '../utils/storage';
import { changePassword } from '../utils/auth';

export default function SettingsView({ settings, patients, onSettingsSaved, onPatientsChanged, onBillsCleared, showToast }) {
  // Clinic fields
  const [clinic, setClinic]   = useState(settings.clinic);
  const [doctor, setDoctor]   = useState(settings.doctor);
  const [quals, setQuals]     = useState(settings.quals);
  const [city, setCity]       = useState(settings.city);
  const [phone, setPhone]     = useState(settings.phone);
  const [sig, setSig]         = useState(settings.sig || '');

  // Defaults
  const [service, setService]   = useState(settings.service);
  const [subdesc, setSubdesc]   = useState(settings.subdesc);
  const [duration, setDuration] = useState(settings.duration);
  const [rate, setRate]         = useState(settings.rate);
  const [footer, setFooter]     = useState(settings.footer);

  // New patient form
  const [npName, setNpName]       = useState('');
  const [npAge, setNpAge]         = useState('');
  const [npDiag, setNpDiag]       = useState('');
  const [npPolicy, setNpPolicy]   = useState('');
  const [npInsurer, setNpInsurer] = useState('');

  // Password change
  const [curPwd, setCurPwd]   = useState('');
  const [newPwd, setNewPwd]   = useState('');
  const [confPwd, setConfPwd] = useState('');
  const [pwdMsg, setPwdMsg]   = useState('');

  // Import state
  const [importing, setImporting] = useState(false);
  const importRef = useRef(null);
  const sigRef    = useRef(null);

  const handleSaveSettings = () => {
    const updated = { clinic, doctor, quals, city, phone, sig, service, subdesc, duration, rate: parseFloat(rate) || 500, footer };
    persistSettings(updated);
    onSettingsSaved(updated);
    showToast('✅ Settings saved!');
  };

  // ── Signature image upload → base64 ──
  const handleSigUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('⚠ Please select an image file'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSig(ev.target.result);
      showToast('✅ Signature loaded — click Save Settings to apply');
    };
    reader.readAsDataURL(file);
  };

  const handleAddPatient = () => {
    if (!npName.trim()) { showToast('⚠ Enter patient name'); return; }
    if (patients.find(p => p.name === npName.trim())) { showToast('Patient already exists'); return; }
    addPatient({ name: npName.trim(), age: npAge, diagnosis: npDiag, policy: npPolicy, insurer: npInsurer });
    onPatientsChanged();
    setNpName(''); setNpAge(''); setNpDiag(''); setNpPolicy(''); setNpInsurer('');
    showToast('✅ Patient saved');
  };

  const handleDeletePatient = (name) => {
    if (!window.confirm(`Remove patient "${name}"?`)) return;
    deletePatientByName(name);
    onPatientsChanged();
  };

  const handleClearBills = () => {
    if (!window.confirm('Delete ALL bills? This cannot be undone.')) return;
    clearAllBills();
    onBillsCleared();
    showToast('🗑 All bills cleared');
  };

  const handleChangePassword = async () => {
    setPwdMsg('');
    if (!curPwd || !newPwd || !confPwd) { setPwdMsg('⚠ All fields are required.'); return; }
    if (newPwd !== confPwd) { setPwdMsg('⚠ New passwords do not match.'); return; }
    if (newPwd.length < 6) { setPwdMsg('⚠ Password must be at least 6 characters.'); return; }
    const result = await changePassword(curPwd, newPwd);
    if (result.ok) {
      showToast('✅ Password changed!');
      setCurPwd(''); setNewPwd(''); setConfPwd('');
    } else {
      setPwdMsg('❌ ' + result.error);
    }
  };

  // ── Export backup ──
  const handleExport = () => {
    exportBackup();
    showToast('✅ Backup downloaded!');
  };

  // ── Import backup ──
  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!window.confirm('This will REPLACE all current data with the backup. Continue?')) {
      e.target.value = '';
      return;
    }
    setImporting(true);
    try {
      const result = await importBackup(file);
      onSettingsSaved(JSON.parse(localStorage.getItem('physio_settings')));
      onPatientsChanged();
      onBillsCleared(); // triggers bill refresh in parent
      showToast(`✅ Restored: ${result.bills} bills, ${result.patients} patients`);
    } catch (err) {
      showToast('❌ ' + err.message);
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="view">
      <div className="section-head">
        <div><h2>Settings</h2><p>Clinic info, saved patients &amp; defaults</p></div>
        <button className="btn btn-primary" onClick={handleSaveSettings}>💾 Save Settings</button>
      </div>

      <div className="settings-grid">
        {/* Clinic Info */}
        <div className="form-card">
          <div className="form-card-header"><div className="icon">🏥</div><div><h3>Clinic Information</h3><p>Appears on all bills</p></div></div>
          <div className="form-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group"><label>Clinic Name</label><input type="text" value={clinic} onChange={e => setClinic(e.target.value)} /></div>
            <div className="form-group"><label>Doctor Name</label><input type="text" value={doctor} onChange={e => setDoctor(e.target.value)} /></div>
            <div className="form-group"><label>Qualifications</label><input type="text" value={quals} onChange={e => setQuals(e.target.value)} /></div>
            <div className="form-group"><label>City</label><input type="text" value={city} onChange={e => setCity(e.target.value)} /></div>
            <div className="form-group"><label>Phone</label><input type="text" value={phone} onChange={e => setPhone(e.target.value)} /></div>

            {/* Signature Upload */}
            <div className="form-group">
              <label>Signature Image</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                {sig && (
                  <div style={{ background: '#f0f0f0', borderRadius: 8, padding: '6px 10px', border: '1.5px solid var(--border)' }}>
                    <img
                      src={sig}
                      alt="Signature preview"
                      style={{ height: 48, display: 'block', maxWidth: 180, objectFit: 'contain' }}
                    />
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => sigRef.current.click()}
                    type="button"
                  >
                    📷 {sig ? 'Change Signature' : 'Upload Signature'}
                  </button>
                  {sig && (
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => setSig('')}
                      type="button"
                    >✕ Remove</button>
                  )}
                </div>
                <input
                  ref={sigRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleSigUpload}
                />
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                PNG/JPG with transparent or white background works best
              </span>
            </div>
          </div>
        </div>

        {/* Default Service */}
        <div className="form-card">
          <div className="form-card-header"><div className="icon">⚙️</div><div><h3>Default Service</h3><p>Pre-filled in new entries</p></div></div>
          <div className="form-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group"><label>Default Service Description</label><input type="text" value={service} onChange={e => setService(e.target.value)} /></div>
            <div className="form-group"><label>Default Sub-description</label><input type="text" value={subdesc} onChange={e => setSubdesc(e.target.value)} /></div>
            <div className="form-group"><label>Default Duration</label><input type="text" value={duration} onChange={e => setDuration(e.target.value)} /></div>
            <div className="form-group"><label>Default Rate (₹)</label><input type="number" value={rate} onChange={e => setRate(e.target.value)} /></div>
            <div className="form-group"><label>Default Footer Note</label><textarea value={footer} onChange={e => setFooter(e.target.value)} /></div>
          </div>
        </div>
      </div>

      {/* Saved Patients */}
      <div className="form-card" style={{ marginTop: 4 }}>
        <div className="form-card-header"><div className="icon">👥</div><div><h3>Saved Patients</h3><p>Quick select in entry form</p></div></div>
        <div className="form-body">
          <div style={{ marginBottom: 16 }}>
            {patients.length === 0
              ? <div style={{ color: 'var(--muted)', fontSize: '12.5px' }}>No patients saved yet.</div>
              : patients.map(p => (
                <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--teal-light)', borderRadius: 8, marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <strong>{p.name}</strong>
                    <span style={{ color: 'var(--muted)', fontSize: '11.5px', marginLeft: 10 }}>{p.age || ''}{p.diagnosis ? ' · ' + p.diagnosis : ''}</span>
                  </div>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDeletePatient(p.name)}>🗑</button>
                </div>
              ))
            }
          </div>
          <div className="form-grid" style={{ marginBottom: 12 }}>
            <div className="form-group"><label>Patient Name</label><input type="text" value={npName} onChange={e => setNpName(e.target.value)} placeholder="MANIKANDAN S" /></div>
            <div className="form-group"><label>Age / Gender</label><input type="text" value={npAge} onChange={e => setNpAge(e.target.value)} placeholder="50 Yrs / Male" /></div>
            <div className="form-group full"><label>Diagnosis</label><input type="text" value={npDiag} onChange={e => setNpDiag(e.target.value)} placeholder="Post CVA Rehabilitation" /></div>
            <div className="form-group"><label>Policy No.</label><input type="text" value={npPolicy} onChange={e => setNpPolicy(e.target.value)} placeholder="Optional" /></div>
            <div className="form-group"><label>Insurer</label><input type="text" value={npInsurer} onChange={e => setNpInsurer(e.target.value)} placeholder="Optional" /></div>
          </div>
          <button className="btn btn-accent" onClick={handleAddPatient}>+ Add Patient</button>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="form-card" style={{ marginTop: 4 }}>
        <div className="form-card-header"><div className="icon">💾</div><div><h3>Backup &amp; Restore</h3><p>Export all data to a file, or restore from a previous backup</p></div></div>
        <div className="form-body">
          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', alignItems: 'flex-start' }}>

            {/* Export */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: 'var(--teal-dark)' }}>📤 Export Backup</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12, lineHeight: 1.6 }}>
                Downloads all your bills, patients, and settings as a <strong>.json</strong> file.
                Save this file somewhere safe (Google Drive, email to yourself, etc).
              </div>
              <button className="btn btn-primary" onClick={handleExport}>⬇ Download Backup</button>
            </div>

            <div style={{ width: 1, background: 'var(--border)', alignSelf: 'stretch' }} />

            {/* Import */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: 'var(--teal-dark)' }}>📥 Restore Backup</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12, lineHeight: 1.6 }}>
                Select a previously exported <strong>.json</strong> backup file.
                <span style={{ color: 'var(--red)', fontWeight: 600 }}> This replaces all current data.</span>
              </div>
              <button
                className="btn btn-outline"
                onClick={() => importRef.current.click()}
                disabled={importing}
              >
                {importing ? '⏳ Restoring…' : '📂 Choose Backup File'}
              </button>
              <input
                ref={importRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleImport}
              />
            </div>
          </div>

          <div style={{ marginTop: 16, padding: '10px 14px', background: 'var(--teal-light)', borderRadius: 8, fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.7 }}>
            💡 <strong>Tip:</strong> Export a backup after every session, or at least once a week.
            Browser data can be wiped when you clear cache — a backup file keeps your records safe forever.
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="form-card" style={{ marginTop: 4 }}>
        <div className="form-card-header"><div className="icon">🔐</div><div><h3>Change Password</h3><p>Update your login password</p></div></div>
        <div className="form-body">
          {pwdMsg && <div style={{ marginBottom: 12, padding: '10px 14px', background: pwdMsg.startsWith('✅') ? 'var(--green-bg)' : '#fff0f0', borderRadius: 8, fontSize: '12.5px', color: pwdMsg.startsWith('✅') ? 'var(--green)' : 'var(--red)' }}>{pwdMsg}</div>}
          <div className="form-grid">
            <div className="form-group"><label>Current Password</label><input type="password" value={curPwd} onChange={e => setCurPwd(e.target.value)} /></div>
            <div className="form-group"><label>New Password</label><input type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} /></div>
            <div className="form-group"><label>Confirm New Password</label><input type="password" value={confPwd} onChange={e => setConfPwd(e.target.value)} /></div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={handleChangePassword}>🔑 Change Password</button>
        </div>
      </div>

      {/* Danger Zone */}
      <div style={{ marginTop: 16, padding: '14px 18px', background: '#fff0f0', borderRadius: 10, border: '1px solid #fcc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><strong style={{ color: 'var(--red)' }}>Danger Zone</strong> <span style={{ color: 'var(--muted)', fontSize: 12 }}>— Clear all saved bills (cannot be undone)</span></div>
        <button className="btn btn-danger" onClick={handleClearBills}>🗑 Clear All Bills</button>
      </div>
    </div>
  );
}
