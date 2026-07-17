import Purchases, { LOG_LEVEL } from 'react-native-purchases';
import { Platform } from 'react-native';

const RC_API_KEY_IOS = 'appl_EsMKIilGvacxsiNRkcfimgCgiOn';
export const PRODUCT_ID = 'com.zhangtingshuai.financecalc.premium_lifetime';
export const ENTITLEMENT_ID = 'premium';

export function configureRevenueCat(): void {
  if (Platform.OS === 'web') return;
  Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN);
  Purchases.configure({ apiKey: RC_API_KEY_IOS, appUserID: null, observerMode: false });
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
