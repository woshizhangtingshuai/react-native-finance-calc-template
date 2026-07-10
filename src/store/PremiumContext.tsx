import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkPremiumStatus } from '../utils/revenueCat';

const PREMIUM_KEY = '@premium_unlocked';

type PremiumContextType = {
  isPremium: boolean;
  loading: boolean;
  unlock: () => Promise<void>;
  showPaywall: boolean;
  openPaywall: () => void;
  closePaywall: () => void;
};

const PremiumContext = createContext<PremiumContextType>({
  isPremium: false, loading: true,
  unlock: async () => {},
  showPaywall: false, openPaywall: () => {}, closePaywall: () => {},
});

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    // Web = dev preview only
    if (typeof window !== 'undefined') {
      const isPremiumFromURL = window.location.search.includes('premium=1');
      setIsPremium(isPremiumFromURL);
      if (isPremiumFromURL) (window as any).__PREMIUM_BYPASS__ = true;
      setLoading(false);
      return;
    }
    // Native: check cache first, verify with RevenueCat
    AsyncStorage.getItem(PREMIUM_KEY).then(async (cached) => {
      if (cached === 'true') setIsPremium(true);
      if (!__DEV__) {
        try {
          const active = await checkPremiumStatus();
          if (active && cached !== 'true') await AsyncStorage.setItem(PREMIUM_KEY, 'true');
          setIsPremium(active);
        } catch { /* network error → trust cache */ }
      }
      setLoading(false);
    });
  }, []);

  const unlock = useCallback(async () => {
    if (typeof window === 'undefined') await AsyncStorage.setItem(PREMIUM_KEY, 'true');
    setIsPremium(true);
    setShowPaywall(false);
  }, []);

  return (
    <PremiumContext.Provider value={{
      isPremium, loading, unlock, showPaywall,
      openPaywall: () => setShowPaywall(true),
      closePaywall: () => setShowPaywall(false),
    }}>
      {children}
    </PremiumContext.Provider>
  );
}

export const usePremium = () => useContext(PremiumContext);
