'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

interface SettingsContextType {
  isPrivacyMode: boolean;
  togglePrivacyMode: () => void;
  usdRate: number;
  setUsdRate: (rate: number) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  // Privacy mode defaults to false, loads from localStorage
  const [isPrivacyMode, setIsPrivacyMode] = useState<boolean>(false);
  
  // USD Rate comes from user.usd_rate (fetched in AuthContext from /auth/profile)
  const [usdRate, setUsdRate] = useState<number>(0);

  useEffect(() => {
    // Load privacy mode from local storage
    const saved = localStorage.getItem('nexus_privacy_mode');
    if (saved) {
      setIsPrivacyMode(saved === 'true');
    }
  }, []);

  useEffect(() => {
    // Sync USD rate when user profile loads/changes
    const usdRateValue = (user as { usd_rate?: string | number })?.usd_rate;
    if (user && usdRateValue !== undefined) {
      setUsdRate(Number(usdRateValue));
    }
  }, [user]);

  const togglePrivacyMode = () => {
    const newValue = !isPrivacyMode;
    setIsPrivacyMode(newValue);
    localStorage.setItem('nexus_privacy_mode', String(newValue));
  };

  return (
    <SettingsContext.Provider value={{ isPrivacyMode, togglePrivacyMode, usdRate, setUsdRate }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
};
