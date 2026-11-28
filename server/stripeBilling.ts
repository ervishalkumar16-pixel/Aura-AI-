import Stripe from 'stripe';
import { db, generateId } from './db.ts';

export interface StripeReadiness {
  eligible: boolean;
  hasSecretKey: boolean;
  hasPublishableKey: boolean;
  hasWebhookSecret: boolean;
  livePaymentsEnabled: boolean;
  supportedCurrencies: string[];
  supportedPaymentMethods: string[];
  reason: string;
}

export function getStripeReadiness(): StripeReadiness {
  const secretKey = (process.env.STRIPE_SECRET_KEY || '').trim();
  const publishableKey = (process.env.STRIPE_PUBLISHABLE_KEY || '').trim();
  const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  const accountEligible = process.env.STRIPE_ACCOUNT_ELIGIBLE === 'true';

  const hasSecretKey = secretKey.length > 0;
  const hasPublishableKey = publishableKey.length > 0;
  const hasWebhookSecret = webhookSecret.length > 0;
  const livePaymentsEnabled = accountEligible && hasSecretKey;

  let reason = 'Live payments are active.';
  if (!accountEligible) {
    reason =
      'Live payments are disabled: Stripe does not currently support opening a standard business account from Nepal, and adult/legal-guardian account ownership plus Stripe identity verification must be completed before enabling checkout.';
  } else if (!hasSecretKey) {
    reason = 'Live payments are disabled: STRIPE_SECRET_KEY is not configured on the server.';
  }

  return {
    eligible: accountEligible,
    hasSecretKey,
    hasPublishableKey,
    hasWebhookSecret,
    livePaymentsEnabled,
    supportedCurrencies: accountEligible && hasSecretKey ? ['USD'] : ['USD'],
    supportedPaymentMethods: livePaymentsEnabled ? ['card', 'link'] : ['card', 'link', 'apple_pay', 'google_pay'],
    reason,
  };
}

function getStripeClient(): Stripe | null {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key || process.env.STRIPE_ACCOUNT_ELIGIBLE !== 'true') {
    return null;
  }
  return new Stripe(key);
}

export interface PlanRecord {
  id: string;
  name: string;
  description: string;
  currency: string;
  billing_interval: string;
  monthly_price: number | null;
  yearly_price: number | null;
  message_limit: number | null;
  token_limit: number | null;
  model_entitlements_json: string;
  features_json: string;
  active: number;
  sort_order: number;
  admin_configured: number;
}

export interface PromoValidationResult {
  valid: boolean;
  code: string;
  discountType?: 'percent' | 'fixed';
  discountAmount?: number;
  discountComputed?: number;
  message: string;
}

export function validatePromotionCode(params: {
  code?: string;
  planId: string;
  subtotal: number | null;
  currency: string;
}): PromoValidationResult {
  const cleanCode = (params.code || '').trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, code: '', message: 'Enter a promotion code.' };
  }

  const promo = db
    .prepare('SELECT * FROM promotions WHERE UPPER(code) = ?')
    .get(cleanCode) as
    | {
        code: string;
        discount_type: 'percent' | 'fixed';
        discount_amount: number;
        currency: string;
        start_date: string | null;
        expires_date: string | null;
        usage_limit: number | null;
        times_used: number;
        eligible_plans_json: string;
        active: number;
      }
    | undefined;

  if (!promo || promo.active !== 1) {
    return { valid: false, code: cleanCode, message: 'Promotion code is invalid or inactive.' };
  }

  const now = Date.now();
  if (promo.start_date && Date.parse(promo.start_date) > now) {
    return { valid: false, code: cleanCode, message: 'This promotion code is not active yet.' };
  }
  if (promo.expires_date && Date.parse(promo.expires_date) < now) {
    return { valid: false, code: cleanCode, message: 'This promotion code has expired.' };
  }
  if (promo.usage_limit !== null && promo.times_used >= promo.usage_limit) {
    return { valid: false, code: cleanCode, message: 'This promotion code has reached its usage limit.' };
  }

  const eligiblePlans = JSON.parse(promo.eligible_plans_json || '[]') as string[];
  if (eligiblePlans.length > 0 && !eligiblePlans.includes(params.planId)) {
    return { valid: false, code: cleanCode, message: 'Promotion code is not eligible for this plan.' };
  }

  let discountComputed = 0;
  if (params.subtotal !== null && params.subtotal > 0) {
    if (promo.discount_type === 'percent') {
      const pct = Math.min(100, Math.max(0, promo.discount_amount));
      discountComputed = Number(((params.subtotal * pct) / 100).toFixed(2));
    } else {
      if (promo.currency && promo.currency.toUpperCase() !== params.currency.toUpperCase()) {
        return {
          valid: false,
          code: cleanCode,
          message: `Promotion code applies only to ${promo.currency.toUpperCase()} billing.`,
        };
      }
      discountComputed = Math.min(params.subtotal, Math.max(0, promo.discount_amount));
    }
  }

  return {
    valid: true,
    code: promo.code,
    discountType: promo.discount_type,
    discountAmount: promo.discount_amount,
    discountComputed,
    message:
      promo.discount_type === 'percent'
        ? `${promo.discount_amount}% discount applied server-side.`
        : `${promo.currency} ${promo.discount_amount.toFixed(2)} discount applied server-side.`,
  };
}

export function calculateServerCheckoutSummary(params: {
  planId: string;
  billingInterval: 'monthly' | 'yearly';
  currency?: string;
  promoCode?: string;
}) {
  const plan = db
    .prepare('SELECT * FROM subscription_plans WHERE id = ?')
    .get(params.planId) as PlanRecord | undefined;

  if (!plan || plan.active !== 1) {
    return { ok: false as const, status: 404, error: 'Selected plan is unavailable or inactive.' };
  }

  if (plan.id === 'free') {
    return { ok: false as const, status: 400, error: 'The Free Plan does not require paid checkout.' };
  }

  const requestedCurrency = (params.currency || plan.currency || 'USD').toUpperCase();
  const readiness = getStripeReadiness();

  if (requestedCurrency === 'NPR' && !readiness.supportedCurrencies.includes('NPR')) {
    return {
      ok: false as const,
      status: 400,
      error:
        'NPR settlement is not enabled for this Stripe integration. Currency options depend on verified Stripe account settlement rules.',
    };
  }

  const basePrice = params.billingInterval === 'yearly' ? plan.yearly_price : plan.monthly_price;
  const priceConfigured = typeof basePrice === 'number' && Number.isFinite(basePrice) && basePrice > 0;
  const subtotal = priceConfigured ? basePrice : null;

  let discount = 0;
  let promoResult: PromoValidationResult | null = null;
  if (params.promoCode && params.promoCode.trim()) {
    promoResult = validatePromotionCode({
      code: params.promoCode,
      planId: plan.id,
      subtotal,
      currency: requestedCurrency,
    });
    if (!promoResult.valid) {
      return { ok: false as const, status: 400, error: promoResult.message };
    }
    discount = promoResult.discountComputed || 0;
  }

  const totalDue = subtotal !== null ? Number(Math.max(0, subtotal - discount).toFixed(2)) : null;

  return {
    ok: true as const,
    plan,
    currency: requestedCurrency,
    billingInterval: params.billingInterval,
    priceConfigured,
    subtotal,
    discount,
    totalDue,
    promo: promoResult,
    readiness,
  };
}

export async function createStripeCheckoutSessionForUser(params: {
  userId: string;
  userEmail: string;
  planId: string;
  billingInterval: 'monthly' | 'yearly';
  currency: string;
  promoCode?: string;
  originUrl: string;
}) {
  const readiness = getStripeReadiness();
  if (!readiness.livePaymentsEnabled) {
    return {
      ok: false as const,
      status: 503,
      configured: false,
      eligible: readiness.eligible,
      error: readiness.reason,
    };
  }

  const summary = calculateServerCheckoutSummary({
    planId: params.planId,
    billingInterval: params.billingInterval,
    currency: params.currency,
    promoCode: params.promoCode,
  });

  if (!summary.ok) {
    return { ok: false as const, status: summary.status, configured: true, eligible: true, error: summary.error };
  }

  if (!summary.priceConfigured || summary.totalDue === null) {
    return {
      ok: false as const,
      status: 400,
      configured: true,
      eligible: true,
      error: 'Plan price has not been configured by the administrator yet.',
    };
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return { ok: false as const, status: 503, configured: false, eligible: false, error: readiness.reason };
  }

  const unitAmount = Math.round(summary.totalDue * 100);
  const safeOrigin = params.originUrl.replace(/\/+$/, '');

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: params.userEmail,
    line_items: [
      {
        price_data: {
          currency: summary.currency.toLowerCase(),
          product_data: {
            name: `AURA AI — ${summary.plan.name}`,
            description: summary.plan.description || 'AURA AI subscription plan',
          },
          unit_amount: unitAmount,
          recurring: {
            interval: params.billingInterval === 'yearly' ? 'year' : 'month',
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      userId: params.userId,
      planId: summary.plan.id,
      billingInterval: params.billingInterval,
      promoCode: summary.promo?.code || '',
    },
    success_url: `${safeOrigin}/subscription.html?checkout=pending_webhook`,
    cancel_url: `${safeOrigin}/checkout.html?plan=${encodeURIComponent(summary.plan.id)}&cancelled=1`,
  });

  return {
    ok: true as const,
    sessionId: session.id,
    url: session.url,
  };
}

export function handleStripeWebhookEvent(rawBody: Buffer, signature: string | undefined) {
  const readiness = getStripeReadiness();
  if (!readiness.eligible || !readiness.hasSecretKey || !readiness.hasWebhookSecret) {
    return { ok: false as const, status: 503, error: 'Stripe webhooks are disabled until eligible account keys are configured.' };
  }
  if (!signature) {
    return { ok: false as const, status: 400, error: 'Missing Stripe-Signature header.' };
  }

  const stripe = getStripeClient();
  const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  if (!stripe || !webhookSecret) {
    return { ok: false as const, status: 503, error: 'Stripe configuration incomplete.' };
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    return {
      ok: false as const,
      status: 400,
      error: `Webhook signature verification failed: ${err instanceof Error ? err.message : 'Invalid signature'}`,
    };
  }

  // Idempotency check
  const alreadyProcessed = db
    .prepare('SELECT event_id FROM webhook_events WHERE event_id = ?')
    .get(event.id);
  if (alreadyProcessed) {
    return { ok: true as const, duplicate: true, eventType: event.type };
  }

  const now = new Date().toISOString();
  const tx = db.transaction(() => {
    db.prepare(`INSERT INTO webhook_events (event_id, provider, event_type, processed_at) VALUES (?, 'stripe', ?, ?)`).run(
      event.id,
      event.type,
      now
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const planId = session.metadata?.planId;
      const billingInterval = session.metadata?.billingInterval === 'yearly' ? 'yearly' : 'monthly';
      const promoCode = session.metadata?.promoCode || '';

      if (userId && planId) {
        const plan = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(planId) as PlanRecord | undefined;
        const paidStatus = session.payment_status === 'paid' ? 'active' : 'incomplete';
        const periodEnd = new Date();
        if (billingInterval === 'yearly') periodEnd.setFullYear(periodEnd.getFullYear() + 1);
        else periodEnd.setMonth(periodEnd.getMonth() + 1);

        if (paidStatus === 'active' && plan) {
          db.prepare(
            `UPDATE users SET plan = ?, subscription_status = 'active', token_allowance = ?, current_period_start = ?, current_period_end = ? WHERE id = ?`
          ).run(plan.id, plan.token_limit, now, periodEnd.toISOString(), userId);

          db.prepare(
            `INSERT INTO subscriptions (id, user_id, plan_id, provider, provider_customer_id, provider_subscription_id, billing_interval, status, start_date, renewal_date, created_at, updated_at)
             VALUES (?, ?, ?, 'stripe', ?, ?, ?, 'active', ?, ?, ?, ?)`
          ).run(
            generateId('sub'),
            userId,
            plan.id,
            String(session.customer || ''),
            String(session.subscription || ''),
            billingInterval,
            now,
            periodEnd.toISOString(),
            now,
            now
          );
        }

        const amountTotal = typeof session.amount_total === 'number' ? session.amount_total / 100 : 0;
        db.prepare(
          `INSERT INTO payments (id, user_id, plan_id, provider, provider_payment_id, amount, currency, status, promo_code, created_at)
           VALUES (?, ?, ?, 'stripe', ?, ?, ?, ?, ?, ?)`
        ).run(
          generateId('pay'),
          userId,
          planId,
          String(session.payment_intent || session.id),
          amountTotal,
          (session.currency || 'usd').toUpperCase(),
          session.payment_status === 'paid' ? 'succeeded' : 'pending',
          promoCode,
          now
        );

        if (promoCode && session.payment_status === 'paid') {
          db.prepare(`UPDATE promotions SET times_used = times_used + 1 WHERE UPPER(code) = ?`).run(
            promoCode.toUpperCase()
          );
        }
      }
    } else if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated') {
      const sub = event.data.object as Stripe.Subscription;
      const status = sub.status;
      const existingSub = db
        .prepare('SELECT user_id, plan_id FROM subscriptions WHERE provider_subscription_id = ?')
        .get(sub.id) as { user_id: string; plan_id: string } | undefined;

      if (existingSub) {
        db.prepare(
          `UPDATE subscriptions SET status = ?, cancel_at_period_end = ?, updated_at = ? WHERE provider_subscription_id = ?`
        ).run(status, sub.cancel_at_period_end ? 1 : 0, now, sub.id);

        if (status === 'active' || status === 'past_due' || status === 'canceled') {
          db.prepare(`UPDATE users SET subscription_status = ? WHERE id = ?`).run(status, existingSub.user_id);
        }
      }
    } else if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object as Stripe.Subscription;
      const existingSub = db
        .prepare('SELECT user_id FROM subscriptions WHERE provider_subscription_id = ?')
        .get(sub.id) as { user_id: string } | undefined;

      if (existingSub) {
        db.prepare(
          `UPDATE subscriptions SET status = 'canceled', updated_at = ? WHERE provider_subscription_id = ?`
        ).run(now, sub.id);
        db.prepare(`UPDATE users SET plan = 'free', subscription_status = 'canceled' WHERE id = ?`).run(
          existingSub.user_id
        );
      }
    } else if (event.type === 'invoice.payment_succeeded') {
      const invoice = event.data.object as Stripe.Invoice & { subscription?: string; payment_intent?: string };
      const subId = typeof invoice.subscription === 'string' ? invoice.subscription : '';
      const existingSub = subId
        ? (db.prepare('SELECT user_id, plan_id FROM subscriptions WHERE provider_subscription_id = ?').get(subId) as
            | { user_id: string; plan_id: string }
            | undefined)
        : undefined;

      if (existingSub) {
        db.prepare(`UPDATE users SET subscription_status = 'active' WHERE id = ?`).run(existingSub.user_id);
        db.prepare(
          `INSERT INTO payments (id, user_id, plan_id, provider, provider_payment_id, amount, currency, status, created_at)
           VALUES (?, ?, ?, 'stripe', ?, ?, ?, 'succeeded', ?)`
        ).run(
          generateId('pay'),
          existingSub.user_id,
          existingSub.plan_id,
          String(invoice.payment_intent || invoice.id),
          (invoice.amount_paid || 0) / 100,
          (invoice.currency || 'usd').toUpperCase(),
          now
        );
      }
    } else if (event.type === 'invoice.payment_failed' || event.type === 'payment_intent.payment_failed') {
      const obj = event.data.object as {
        id: string;
        subscription?: string;
        amount_due?: number;
        amount?: number;
        currency?: string;
        metadata?: { userId?: string; planId?: string };
      };
      const subId = typeof obj.subscription === 'string' ? obj.subscription : '';
      const existingSub = subId
        ? (db.prepare('SELECT user_id, plan_id FROM subscriptions WHERE provider_subscription_id = ?').get(subId) as
            | { user_id: string; plan_id: string }
            | undefined)
        : undefined;
      const userId = existingSub?.user_id || obj.metadata?.userId;
      if (userId) {
        if (existingSub) {
          db.prepare(`UPDATE users SET subscription_status = 'past_due' WHERE id = ?`).run(userId);
        }
        db.prepare(
          `INSERT INTO payments (id, user_id, plan_id, provider, provider_payment_id, amount, currency, status, created_at)
           VALUES (?, ?, ?, 'stripe', ?, ?, ?, 'failed', ?)`
        ).run(
          generateId('pay'),
          userId,
          existingSub?.plan_id || obj.metadata?.planId || '',
          obj.id,
          ((obj.amount_due ?? obj.amount) || 0) / 100,
          (obj.currency || 'usd').toUpperCase(),
          now
        );
      }
    } else if (event.type === 'charge.refunded') {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId = String(charge.payment_intent || charge.id);
      db.prepare(`UPDATE payments SET status = 'refunded' WHERE provider_payment_id = ?`).run(paymentIntentId);
    }
  });

  tx();
  return { ok: true as const, duplicate: false, eventType: event.type };
}

export async function cancelStripeSubscriptionIfLive(providerSubscriptionId: string) {
  const stripe = getStripeClient();
  if (!stripe || !providerSubscriptionId) return false;
  await stripe.subscriptions.update(providerSubscriptionId, { cancel_at_period_end: true });
  return true;
}
