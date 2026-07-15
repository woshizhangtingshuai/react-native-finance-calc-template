// IAP — temporarily uses free unlock (App Store rejects on iOS 26 with RevenueCat native module)
// Will be replaced with native StoreKit 2 module in v3
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const PRODUCT_ID = 'com.zhangtingshuai.financecalc.premium';
export const ENTITLEMENT_ID = 'premium';
const PREMIUM_KEY = '@premium_unlocked';

export function configureRevenueCat(): void {
  // Native IAP modules crash on iOS 26. Temporarily disabled.
}

export async function purchaseProduct(): Promise<any> {
  // For review: unlock directly since IAP module is removed
  await AsyncStorage.setItem(PREMIUM_KEY, 'true');
  return {};
}

export async function checkPremiumStatus(): Promise<boolean> {
  try { return await AsyncStorage.getItem(PREMIUM_KEY) === 'true'; }
  catch { return false; }
}

export async function restorePurchases(): Promise<boolean> {
  return checkPremiumStatus();
}
