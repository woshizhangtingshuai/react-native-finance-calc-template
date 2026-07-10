import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { usePremium } from '../store/PremiumContext';
import { useNavigation } from '@react-navigation/native';

export default function PremiumLock({ children }: { children: React.ReactNode }) {
  const { isPremium, loading } = usePremium();
  const navigation = useNavigation();
  const didNav = useRef(false);

  useEffect(() => {
    // Wait for PremiumContext to finish loading before deciding
    if (loading) return;
    if (!isPremium && !didNav.current) {
      didNav.current = true;
      setTimeout(() => (navigation as any).navigate('Paywall'), 100);
    }
  }, [isPremium, loading, navigation]);

  // Still loading or not premium → show nothing while deciding
  if (loading) return <View />;
  if (!isPremium) return <View />;

  // When coming back from Paywall without unlocking, auto-go back
  useEffect(() => {
    if (isPremium || loading) return;
    const unsubscribe = navigation.addListener('focus', () => {
      if (navigation.canGoBack()) navigation.goBack();
    });
    return unsubscribe;
  }, [isPremium, loading, navigation]);

  if (!isPremium) return <View />;
  return <>{children}</>;
}
