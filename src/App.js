import { useState, useCallback } from 'react';
import './index.css';

import { isLoggedIn, logout } from './utils/auth';
import { getBills, getPatients, getSettings } from './utils/storage';
import { useToast } from './hooks/useToast';
import { usePWAInstall } from './hooks/usePWAInstall';

import Toast from './components/Toast';
import InstallBanner from './components/InstallBanner';
import LoginView from './views/LoginView';
import EntryView from './views/EntryView';
import DailyView from './views/DailyView';
import MonthlyView from './views/MonthlyView';
import SettingsView from './views/SettingsView';

const TABS = [
  { key: 'entry',    label: '➕ New Bill Entry' },
  { key: 'daily',    label: '📋 Daily Bills' },
  { key: 'monthly',  label: '📊 Monthly Invoice' },
  { key: 'settings', label: '⚙️ Settings' },
];

export default function App() {
  const [authed, setAuthed]       = useState(isLoggedIn());
  const [activeTab, setActiveTab] = useState('entry');

  // Central state - refreshed from localStorage on mutations
  const [bills, setBills]         = useState(getBills);
  const [patients, setPatients]   = useState(getPatients);
  const [settings, setSettings]   = useState(getSettings);

  const { toast, showToast }      = useToast();
  const { showBanner, install, dismiss } = usePWAInstall();

  const refreshBills    = useCallback(() => setBills(getBills()), []);
  const refreshPatients = useCallback(() => setPatients(getPatients()), []);

  const handleLogin  = () => setAuthed(true);
  const handleLogout = () => { logout(); setAuthed(false); };

  if (!authed) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <>
      {/* NAV */}
      <nav className="app-nav">
        <div className="brand">JM Physiotherapy <span>Billing Management App</span></div>
        <div className="nav-tabs">
          {TABS.map(t => (
            <button
              key={t.key}
              className={activeTab === t.key ? 'active' : ''}
              onClick={() => setActiveTab(t.key)}
            >{t.label}</button>
          ))}
        </div>
        <button className="nav-logout" onClick={handleLogout} title="Sign out">⏻ Logout</button>
      </nav>

      {/* VIEWS */}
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

      {/* TOAST */}
      <Toast msg={toast.msg} visible={toast.visible} />

      {/* PWA INSTALL BANNER */}
      {showBanner && <InstallBanner onInstall={install} onDismiss={dismiss} />}
    </>
  );
}
