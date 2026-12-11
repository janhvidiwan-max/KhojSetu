import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type LowDataPreference = 'auto' | 'on' | 'off';

interface UIContextType {
  isSidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  isLowDataConnection: boolean;
  lowDataPreference: LowDataPreference;
  toggleLowDataMode: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);
const LOW_DATA_STORAGE_KEY = 'returnhome_low_data';

function detectSlowOrSaveData(): boolean {
  try {
    if (typeof navigator === 'undefined') return false;
    const conn = (navigator as any).connection;
    if (!conn) return false;
    return Boolean(
      conn.saveData ||
        conn.effectiveType === 'slow-2g' ||
        conn.effectiveType === '2g' ||
        conn.effectiveType === '3g'
    );
  } catch {
    return false;
  }
}

function readStoredPreference(): LowDataPreference {
  try {
    if (typeof window === 'undefined') return 'auto';
    const raw = localStorage.getItem(LOW_DATA_STORAGE_KEY);
    if (raw === 'on' || raw === 'off' || raw === 'auto') {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'auto';
}

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [networkIsSlow, setNetworkIsSlow] = useState<boolean>(false);
  const [lowDataPreference, setLowDataPreference] = useState<LowDataPreference>('auto');

  useEffect(() => {
    setNetworkIsSlow(detectSlowOrSaveData());
    setLowDataPreference(readStoredPreference());
  }, []);

  const isLowDataConnection =
    lowDataPreference === 'on' ? true : lowDataPreference === 'off' ? false : networkIsSlow;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.lowData = isLowDataConnection ? 'true' : 'false';
    }
  }, [isLowDataConnection]);

  const toggleLowDataMode = useCallback(() => {
    setLowDataPreference((prev) => {
      const currentlyActive = prev === 'on' ? true : prev === 'off' ? false : networkIsSlow;
      const next: LowDataPreference = currentlyActive ? 'off' : 'on';
      try {
        localStorage.setItem(LOW_DATA_STORAGE_KEY, next);
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, [networkIsSlow]);

  return (
    <UIContext.Provider
      value={{
        isSidebarOpen,
        openSidebar: () => setIsSidebarOpen(true),
        closeSidebar: () => setIsSidebarOpen(false),
        toggleSidebar: () => setIsSidebarOpen((prev) => !prev),
        isLowDataConnection,
        lowDataPreference,
        toggleLowDataMode
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = (): UIContextType => {
  const ctx = useContext(UIContext);
  if (!ctx) {
    return {
      isSidebarOpen: false,
      openSidebar: () => {},
      closeSidebar: () => {},
      toggleSidebar: () => {},
      isLowDataConnection: false,
      lowDataPreference: 'auto',
      toggleLowDataMode: () => {}
    };
  }
  return ctx;
};
