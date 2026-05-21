import { useState, useEffect } from 'react';

// Catch the event as early as possible — store on window
// so it's available even if it fired before React mounted
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__pwaPrompt = e;
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(
    () => window.__pwaPrompt || null
  );
  const [showBanner, setShowBanner] = useState(false);
  const [installed, setInstalled]   = useState(false);

  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // If already captured before mount, show banner
    if (window.__pwaPrompt && !sessionStorage.getItem('pwa_banner_dismissed')) {
      setShowBanner(true);
    }

    // Also listen for future fires (e.g. page revisit)
    const handler = (e) => {
      e.preventDefault();
      window.__pwaPrompt = e;
      setDeferredPrompt(e);
      if (!sessionStorage.getItem('pwa_banner_dismissed')) {
        setShowBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Detect if already installed
    window.addEventListener('appinstalled', () => {
      setInstalled(true);
      setShowBanner(false);
      window.__pwaPrompt = null;
    });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const install = async () => {
    const prompt = deferredPrompt || window.__pwaPrompt;
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') {
      setShowBanner(false);
      setDeferredPrompt(null);
      window.__pwaPrompt = null;
    }
  };

  const dismiss = () => {
    setShowBanner(false);
    sessionStorage.setItem('pwa_banner_dismissed', '1');
  };

  // canInstall: prompt is available and not yet installed
  const canInstall = !!(deferredPrompt || window.__pwaPrompt) && !installed;

  return { showBanner, install, dismiss, canInstall };
}
