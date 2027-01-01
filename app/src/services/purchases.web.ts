import {
  FALLBACK_PLANS,
  PlanPeriod,
  PurchaseResult,
  StorePlanInfo,
} from './purchases.types';

export function isStoreKitConfigured(): boolean {
  return false;
}

export async function initPurchases(): Promise<boolean> {
  return false;
}

export async function fetchStorePlans(): Promise<Record<PlanPeriod, StorePlanInfo>> {
  return FALLBACK_PLANS;
}

export async function checkProEntitlement(): Promise<boolean> {
  return false;
}

export async function purchasePlan(
  plan: PlanPeriod,
  _storePlan: StorePlanInfo
): Promise<PurchaseResult> {
  // Interactive preview simulation on web; iOS native builds run direct Apple StoreKit 2 via purchases.native.ts.
  await new Promise((r) => setTimeout(r, 420));
  return {
    success: true,
    isPro: true,
    mode: 'sandbox_preview',
    message:
      plan === 'annual'
        ? '7-Day Free Trial activated (Preview Mode) — Annual $59.99/yr unlocked.'
        : 'Soltide Pro Monthly activated (Preview Mode) — $12.99/mo unlocked.',
  };
}

export async function restoreStorePurchases(): Promise<PurchaseResult> {
  await new Promise((r) => setTimeout(r, 250));
  return {
    success: false,
    isPro: false,
    mode: 'sandbox_preview',
    message: 'Restore Purchases connects to Apple StoreKit 2 on iOS devices.',
  };
}
