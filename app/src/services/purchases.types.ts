export type PlanPeriod = 'annual' | 'monthly';

export interface StorePlanInfo {
  id: PlanPeriod;
  productId: string;
  title: string;
  priceString: string;
  monthlyEquivalent: string;
  hasFreeTrial: boolean;
  trialLabel: string;
  packageRef?: unknown;
}

export interface PurchaseResult {
  success: boolean;
  cancelled?: boolean;
  isPro: boolean;
  mode: 'storekit' | 'sandbox_preview';
  message: string;
}

export const STOREKIT_PRODUCT_IDS = {
  annual: 'com.soltide.pro.annual',
  monthly: 'com.soltide.pro.monthly',
} as const;

export const ENTITLEMENT_ID = 'pro';

export const FALLBACK_PLANS: Record<PlanPeriod, StorePlanInfo> = {
  annual: {
    id: 'annual',
    productId: STOREKIT_PRODUCT_IDS.annual,
    title: 'Annual Plan',
    priceString: '$59.99 / year',
    monthlyEquivalent: '$4.99 / mo',
    hasFreeTrial: true,
    trialLabel: '7-day free trial',
  },
  monthly: {
    id: 'monthly',
    productId: STOREKIT_PRODUCT_IDS.monthly,
    title: 'Monthly Plan',
    priceString: '$12.99 / month',
    monthlyEquivalent: 'Flexible',
    hasFreeTrial: false,
    trialLabel: 'Cancel anytime',
  },
};
