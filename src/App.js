import { useState, useCallback } from 'react';
import './index.css';

import { isLoggedIn, logout } from './utils/auth';
import { getBills, getPatients, getSettings } from './utils/storage';
import { useToast } from './hooks/useToast';
import { usePWAInstall } from './hooks/usePWAInstall';

import Toast from './components/Toast';
import LoginView from './views/LoginView';
import EntryView from './views/EntryView';
import DailyView from './views/DailyView';
import MonthlyView from './views/MonthlyView';
import SettingsView from './views/SettingsView';

const TABS = [
  { key: 'entry',    label: '➕ New Bill',     icon: '➕' },
  { key: 'daily',    label: '📋 Daily Bills',  icon: '📋' },
  { key: 'monthly',  label: '📊 Monthly',      icon: '📊' },
  { key: 'settings', label: '⚙️ Settings',     icon: '⚙️' },
];

export default function App() {
  const [authed, setAuthed]       = useState(isLoggedIn());
  const [activeTab, setActiveTab] = useState('entry');

  const [bills, setBills]       = useState(getBills);
  const [patients, setPatients] = useState(getPatients);
  const [settings, setSettings] = useState(getSettings);

  const { toast, showToast }              = useToast();
  const { showBanner, install, dismiss, canInstall } = usePWAInstall();

  const refreshBills    = useCallback(() => setBills(getBills()), []);
  const refreshPatients = useCallback(() => setPatients(getPatients()), []);

  const handleLogin  = () => setAuthed(true);
  const handleLogout = () => { logout(); setAuthed(false); };

  if (!authed) return <LoginView onLogin={handleLogin} />;

  return (
    <>
      {/* ── TOP NAV (desktop) ── */}
      <nav className="app-nav">
        <div className="brand">
          JM Physiotherapy
          <span>Billing Management App</span>
        </div>

        {/* Desktop tab links */}
        <div className="nav-tabs">
          {TABS.map(t => (
            <button
              key={t.key}
              className={activeTab === t.key ? 'active' : ''}
              onClick={() => setActiveTab(t.key)}
            >{t.label}</button>
          ))}
        </div>

        {/* Install button in nav for desktop */}
        {canInstall && (
          <button className="nav-install-btn" onClick={install} title="Install app">
            📲 Install App
          </button>
        )}

        <button className="nav-logout" onClick={handleLogout} title="Sign out">
          ⏻ Logout
        </button>
      </nav>

      {/* ── MAIN CONTENT ── */}
      <main className="app-main">
        {activeTab === 'entry' && (
          <EntryView
            settings={settings}
            patients={patients}
            bills={bills}
            onBillSaved={refreshBills}
            showToast={showToast}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'daily' && (
          <DailyView
            bills={bills}
            settings={settings}
            onBillDeleted={refreshBills}
            showToast={showToast}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'monthly' && (
          <MonthlyView bills={bills} settings={settings} />
        )}
        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            patients={patients}
            onSettingsSaved={setSettings}
            onPatientsChanged={refreshPatients}
            onBillsCleared={refreshBills}
            showToast={showToast}
          />
        )}
      </main>

      {/* ── BOTTOM NAV (mobile only) ── */}
      <nav className="bottom-nav">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`bottom-nav-item${activeTab === t.key ? ' active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            <span className="bottom-nav-icon">{t.icon}</span>
            <span className="bottom-nav-label">
              {t.key === 'entry' ? 'New Bill' :
               t.key === 'daily' ? 'Daily' :
               t.key === 'monthly' ? 'Monthly' : 'Settings'}
            </span>
          </button>
        ))}
        {canInstall && (
          <button className="bottom-nav-item bottom-nav-install" onClick={install}>
            <span className="bottom-nav-icon">📲</span>
            <span className="bottom-nav-label">Install</span>
          </button>
        )}
      </nav>

      {/* ── TOAST ── */}
      <Toast msg={toast.msg} visible={toast.visible} />

      {/* ── PWA INSTALL BANNER (shows once on first visit) ── */}
      {showBanner && (
        <div className="install-banner">
          <span className="install-banner-icon">📲</span>
          <p>Install JM Physio Billing as an app for quick offline access</p>
          <button className="btn btn-accent btn-sm" onClick={install}>Install</button>
          <button className="install-dismiss" onClick={dismiss}>✕</button>
        </div>
      )}
    </>
  );
}
