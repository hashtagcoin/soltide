import {
  finishTransaction,
  getAvailablePurchases,
  getSubscriptions,
  initConnection,
  Purchase,
  PurchaseError,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestSubscription,
  setup,
  Subscription,
} from 'react-native-iap';
import {
  FALLBACK_PLANS,
  PlanPeriod,
  PurchaseResult,
  STOREKIT_PRODUCT_IDS,
  StorePlanInfo,
} from './purchases.types';

const ALL_SUB_SKUS: string[] = [
  STOREKIT_PRODUCT_IDS.annual,
  STOREKIT_PRODUCT_IDS.monthly,
];

let connectionReady = false;
let initPromise: Promise<boolean> | null = null;

export function isStoreKitConfigured(): boolean {
  return connectionReady;
}

export async function initPurchases(): Promise<boolean> {
  if (connectionReady) return true;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      // Enable direct native Apple StoreKit 2 (zero third-party SDKs or API keys)
      setup({ storekitMode: 'STOREKIT2_MODE' });
      const ok = await initConnection();
      connectionReady = Boolean(ok);
      return connectionReady;
    } catch {
      connectionReady = false;
      return false;
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
}

export async function fetchStorePlans(): Promise<Record<PlanPeriod, StorePlanInfo>> {
  const ready = await initPurchases();
  if (!ready) return FALLBACK_PLANS;

  try {
    const subs: Subscription[] = await getSubscriptions({ skus: ALL_SUB_SKUS });
    if (!subs || subs.length === 0) return FALLBACK_PLANS;

    const plans: Record<PlanPeriod, StorePlanInfo> = { ...FALLBACK_PLANS };
    for (const sub of subs) {
      const s = sub as Subscription & {
        localizedPrice?: string;
        price?: string;
        introductoryPrice?: string;
      };
      const localized = s.localizedPrice || s.price;
      if (sub.productId === STOREKIT_PRODUCT_IDS.annual && localized) {
        const numeric = parseFloat(s.price || '59.99');
        const currencyPrefix = localized.replace(/[0-9.,\s]+/g, '') || '$';
        const monthlyEq = Number.isFinite(numeric)
          ? `${currencyPrefix}${(numeric / 12).toFixed(2)} / mo`
          : FALLBACK_PLANS.annual.monthlyEquivalent;

        plans.annual = {
          id: 'annual',
          productId: sub.productId,
          title: 'Annual Plan',
          priceString: `${localized} / year`,
          monthlyEquivalent: monthlyEq,
          hasFreeTrial: true,
          trialLabel: '7-day free trial',
          packageRef: sub,
        };
      } else if (sub.productId === STOREKIT_PRODUCT_IDS.monthly && localized) {
        plans.monthly = {
          id: 'monthly',
          productId: sub.productId,
          title: 'Monthly Plan',
          priceString: `${localized} / month`,
          monthlyEquivalent: 'Flexible',
          hasFreeTrial: false,
          trialLabel: 'Cancel anytime',
          packageRef: sub,
        };
      }
    }
    return plans;
  } catch {
    return FALLBACK_PLANS;
  }
}

/**
 * Checks StoreKit 2 Transaction.currentEntitlements directly on-device.
 */
export async function checkProEntitlement(): Promise<boolean> {
  const ready = await initPurchases();
  if (!ready) return false;

  try {
    const activePurchases = await getAvailablePurchases({ onlyIncludeActiveItems: true });
    return activePurchases.some((p) => ALL_SUB_SKUS.includes(p.productId));
  } catch {
    return false;
  }
}

export async function purchasePlan(
  plan: PlanPeriod,
  storePlan: StorePlanInfo
): Promise<PurchaseResult> {
  const ready = await initPurchases();
  if (!ready) {
    return {
      success: false,
      isPro: false,
      mode: 'storekit',
      message: 'Unable to reach Apple App Store. Please check your connection and try again.',
    };
  }

  const sku = storePlan.productId;

  return new Promise<PurchaseResult>((resolve) => {
    let settled = false;
    let updateSub: { remove: () => void } | null = null;
    let errorSub: { remove: () => void } | null = null;

    const cleanup = () => {
      try {
        updateSub?.remove();
        errorSub?.remove();
      } catch {
        // Ignore listener teardown errors
      }
    };

    const done = (result: PurchaseResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const handleVerifiedPurchase = async (purchase: Purchase) => {
      try {
        await finishTransaction({ purchase, isConsumable: false });
      } catch {
        // StoreKit 2 retries unfinished transactions automatically if needed
      }
      done({
        success: true,
        isPro: true,
        mode: 'storekit',
        message:
          plan === 'annual'
            ? '7-Day Free Trial activated via Apple App Store!'
            : 'Soltide Pro Monthly activated via Apple App Store!',
      });
    };

    updateSub = purchaseUpdatedListener((purchase: Purchase) => {
      if (purchase && ALL_SUB_SKUS.includes(purchase.productId)) {
        void handleVerifiedPurchase(purchase);
      }
    });

    errorSub = purchaseErrorListener((err: PurchaseError) => {
      const code = String(err?.code || '');
      if (code === 'E_USER_CANCELLED' || code === 'E_USER_CANCELED') {
        done({
          success: false,
          cancelled: true,
          isPro: false,
          mode: 'storekit',
          message: 'Purchase canceled.',
        });
        return;
      }
      done({
        success: false,
        isPro: false,
        mode: 'storekit',
        message: err?.message || 'Unable to complete Apple StoreKit purchase.',
      });
    });

    requestSubscription({
      sku,
      andDangerouslyFinishTransactionAutomaticallyIOS: false,
    })
      .then((res) => {
        const direct = Array.isArray(res) ? res[0] : res;
        if (direct && ALL_SUB_SKUS.includes(direct.productId)) {
          void handleVerifiedPurchase(direct);
        }
      })
      .catch((err: unknown) => {
        const e = err as { code?: string; message?: string };
        const code = String(e?.code || '');
        if (code === 'E_USER_CANCELLED' || code === 'E_USER_CANCELED') {
          done({
            success: false,
            cancelled: true,
            isPro: false,
            mode: 'storekit',
            message: 'Purchase canceled.',
          });
        } else {
          done({
            success: false,
            isPro: false,
            mode: 'storekit',
            message: e?.message || 'Unable to complete Apple StoreKit purchase.',
          });
        }
      });
  });
}

export async function restoreStorePurchases(): Promise<PurchaseResult> {
  const ready = await initPurchases();
  if (!ready) {
    return {
      success: false,
      isPro: false,
      mode: 'storekit',
      message: 'Unable to reach Apple App Store. Please check your connection.',
    };
  }

  try {
    const activePurchases = await getAvailablePurchases({ onlyIncludeActiveItems: true });
    const hasPro = activePurchases.some((p) => ALL_SUB_SKUS.includes(p.productId));
    return {
      success: hasPro,
      isPro: hasPro,
      mode: 'storekit',
      message: hasPro
        ? 'Soltide Pro membership restored via Apple App Store.'
        : 'No active Soltide Pro subscription found for this Apple ID.',
    };
  } catch (err: unknown) {
    const e = err as { message?: string };
    return {
      success: false,
      isPro: false,
      mode: 'storekit',
      message: e?.message || 'Could not contact Apple App Store. Please retry.',
    };
  }
}
