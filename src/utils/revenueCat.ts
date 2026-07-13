// IAP utility — pure JS, no native module dependency
// RevenueCat react-native-purchases native module crashes on iOS 26+/iPadOS 26+
// This fallback uses only AsyncStorage for premium state management.
// ⚠️ To enable real IAP, re-add react-native-purchases when RevenueCat updates SDK.

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const PRODUCT_ID = 'com.zhangtingshuai.financecalc.premium';
export const ENTITLEMENT_ID = 'premium';
const PREMIUM_KEY = '@premium_unlocked';

// App launch — no native module to crash
export function configureRevenueCat(): void {
  // Intentionally empty — native RevenueCat module removed to prevent
  // crashes on iOS 26.x / iPadOS 26.x. Premium state managed via AsyncStorage.
}

// Check premium status — reads from local storage only
export async function checkPremiumStatus(): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(PREMIUM_KEY);
    return v === 'true';
  } catch {
    return false;
  }
}

// Purchase — not available without native IAP module
// The paywall will show a "temporarily unavailable" message on new OS versions
export async function purchaseProduct(): Promise<any> {
  throw new Error('IAP temporarily unavailable');
}

// Restore — reads from local storage
export async function restorePurchases(): Promise<boolean> {
  return checkPremiumStatus();
}

// Unlock — called by PremiumContext.unlock() directly
export async function persistPremium(): Promise<void> {
  await AsyncStorage.setItem(PREMIUM_KEY, 'true');
}
