// Apple In-App Purchase — using expo-in-app-purchases (no RevenueCat needed)
import * as IAP from 'expo-in-app-purchases';
import { Platform } from 'react-native';

export const PRODUCT_ID = 'com.zhangtingshuai.financecalc.premium_lifetime';

let _unlockCallback: (() => void) | null = null;

// PremiumContext calls this to register its unlock function
export function onPurchaseSuccess(cb: () => void): void {
  _unlockCallback = cb;
}

// Connect to App Store once at app start
export async function connectIAP(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await IAP.connectAsync();
    // Listen for purchases globally
    IAP.setPurchaseListener(({ responseCode, results }) => {
      if (responseCode === IAP.IAPResponseCode.OK && results) {
        for (const purchase of results) {
          if (!purchase.acknowledged && purchase.productId === PRODUCT_ID) {
            IAP.finishTransactionAsync(purchase, false); // false = non-consumable
            _unlockCallback?.();
          }
        }
      }
    });
  } catch (e) {
    console.warn('IAP connect failed:', e);
  }
}

// Purchase the premium product
export async function purchasePremium(): Promise<void> {
  const { responseCode } = await IAP.getProductsAsync([PRODUCT_ID]);
  if (responseCode !== IAP.IAPResponseCode.OK) {
    throw new Error('Unable to fetch product from App Store');
  }
  await IAP.purchaseItemAsync(PRODUCT_ID);
}

// Restore previous purchases
export async function restorePremium(): Promise<boolean> {
  const { responseCode, results } = await IAP.getPurchaseHistoryAsync();
  if (responseCode !== IAP.IAPResponseCode.OK || !results) return false;
  for (const purchase of results) {
    if (purchase.productId === PRODUCT_ID) {
      if (!purchase.acknowledged) {
        await IAP.finishTransactionAsync(purchase, false);
      }
      return true;
    }
  }
  return false;
}
