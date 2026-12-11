import React, { createContext, useContext, useState, useEffect } from 'react';

interface UIContextType {
  isSidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  isLowDataConnection: boolean;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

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

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLowDataConnection, setIsLowDataConnection] = useState<boolean>(false);

  useEffect(() => {
    setIsLowDataConnection(detectSlowOrSaveData());
  }, []);

  return (
    <UIContext.Provider
      value={{
        isSidebarOpen,
        openSidebar: () => setIsSidebarOpen(true),
        closeSidebar: () => setIsSidebarOpen(false),
        toggleSidebar: () => setIsSidebarOpen((prev) => !prev),
        isLowDataConnection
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
      isLowDataConnection: false
    };
  }
  return ctx;
};
