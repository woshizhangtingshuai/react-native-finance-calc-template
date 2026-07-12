import Purchases, { LOG_LEVEL } from 'react-native-purchases';
import { Platform } from 'react-native';

// ⚠️ 替换为真实的 RevenueCat iOS API Key
// 在 https://app.revenuecat.com → 你的项目 → API Keys 获取
const RC_API_KEY_IOS = 'appl_EsMKIilGvacxsiNRkcfimgCgiOn';
// 产品 ID — 与 App Store Connect 中创建的一致
export const PRODUCT_ID = 'com.zhangtingshuai.financecalc.premium';
// Entitlement ID
export const ENTITLEMENT_ID = 'premium';

export function configureRevenueCat(): void {
  if (Platform.OS === 'web') return;
  try {
    Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN);
    Purchases.configure({ apiKey: RC_API_KEY_IOS, appUserID: null, observerMode: false });
  } catch (e) {
    // RevenueCat init failure must not crash the app
    console.warn('RevenueCat configure failed:', e);
  }
}

async function getOffering() {
  const offerings = await Purchases.getOfferings();
  return offerings.current;
}

export async function purchaseProduct() {
  const offering = await getOffering();
  if (!offering?.availablePackages?.length) throw new Error('No products available');
  const { customerInfo } = await Purchases.purchasePackage(offering.availablePackages[0]);
  return customerInfo;
}

export async function checkPremiumStatus(): Promise<boolean> {
  try {
    const info = await Purchases.getCustomerInfo();
    return info.entitlements.active[ENTITLEMENT_ID]?.isActive === true;
  } catch { return false; }
}

export async function restorePurchases(): Promise<boolean> {
  try {
    const info = await Purchases.restorePurchases();
    return info.entitlements.active[ENTITLEMENT_ID]?.isActive === true;
  } catch { return false; }
}
