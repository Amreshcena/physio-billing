import { useState, useCallback } from 'react';

export function useToast() {
  const [toast, setToast] = useState({ msg: '', visible: false, timer: null });

  const showToast = useCallback((msg) => {
    setToast(prev => {
      if (prev.timer) clearTimeout(prev.timer);
      const timer = setTimeout(() => setToast(t => ({ ...t, visible: false })), 2800);
      return { msg, visible: true, timer };
    });
  }, []);

  return { toast, showToast };
}
