import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldAlert, Tag } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useAura } from '../context/AuraContext';
import type { CheckoutSummary, PromoValidation } from '../types/aura';

export function CheckoutPage() {
  const { plans, user, firebaseUser, apiFetch, navigate, toast } = useAura();

  const urlParams = new URLSearchParams(window.location.search);
  const initialPlan = urlParams.get('plan') || 'pro';
  const initialBilling = urlParams.get('billing') === 'yearly' ? 'yearly' : 'monthly';
  const wasCancelled = urlParams.get('cancelled') === '1';

  const paidPlans = plans.filter((p) => p.id !== 'free' && p.active !== false);

  const [selectedPlanId, setSelectedPlanId] = useState(initialPlan === 'free' ? 'pro' : initialPlan);
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>(initialBilling);
  const [currency, setCurrency] = useState('USD');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<PromoValidation | null>(null);
  const [summary, setSummary] = useState<CheckoutSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'link' | 'apple_pay' | 'google_pay'>('card');
  const [billingName, setBillingName] = useState(user?.name || firebaseUser?.displayName || '');
  const [billingCountry, setBillingCountry] = useState(user?.country || 'Nepal');
  const [savePaymentMethod, setSavePaymentMethod] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name && !billingName) setBillingName(user.name);
    if (user?.country) setBillingCountry(user.country);
  }, [user, billingName]);

  const loadSummary = useCallback(
    async (planId: string, billing: 'monthly' | 'yearly', curr: string, promo: string) => {
      setLoadingSummary(true);
      setSummaryError(null);
      try {
        const qs = new URLSearchParams({
          planId,
          billing,
          currency: curr,
          ...(promo ? { promoCode: promo } : {}),
        });
        const data = await apiFetch<CheckoutSummary>(`/api/checkout/summary?${qs.toString()}`);
        setSummary(data);
      } catch (err) {
        setSummaryError(err instanceof Error ? err.message : 'Unable to load checkout summary.');
      } finally {
        setLoadingSummary(false);
      }
    },
    [apiFetch]
  );

  useEffect(() => {
    loadSummary(selectedPlanId, billingInterval, currency, appliedPromo);
  }, [selectedPlanId, billingInterval, currency, appliedPromo, loadSummary]);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoInput.trim().toUpperCase();
    if (!clean) {
      setAppliedPromo('');
      setPromoFeedback(null);
      return;
    }
    if (!firebaseUser) {
      toast('Sign in to validate promotion codes.', 'info');
      return;
    }
    try {
      const res = await apiFetch<PromoValidation>('/api/promotions/validate', {
        method: 'POST',
        body: JSON.stringify({
          code: clean,
          planId: selectedPlanId,
          billing: billingInterval,
          currency,
        }),
      });
      setPromoFeedback(res);
      setAppliedPromo(res.code);
      toast(res.message, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid promotion code.';
      setPromoFeedback({ valid: false, code: clean, message: msg });
      setAppliedPromo('');
      toast(msg, 'error');
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      navigate('login');
      return;
    }
    if (!acceptedTerms) {
      toast('Please confirm the subscription terms before continuing.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ sessionId: string; url: string | null }>('/api/subscription/checkout', {
        method: 'POST',
        body: JSON.stringify({
          planId: selectedPlanId,
          billing: billingInterval,
          currency,
          promoCode: appliedPromo || undefined,
          acceptedTerms,
        }),
      });
      if (res.url) {
        window.location.assign(res.url);
      } else {
        toast('Checkout session created, but redirect URL was not returned.', 'error');
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Checkout unavailable', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const liveEnabled = Boolean(summary?.stripeReadiness.livePaymentsEnabled);
  const priceConfigured = Boolean(summary?.priceConfigured);
  const formatAmount = (val: number | null | undefined) => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return 'Configured by Admin';
    const sym = currency === 'USD' ? '$' : `${currency} `;
    return `${sym}${val.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#0F1115] overflow-y-auto">
      {/* Left Column — Dark Navy/Slate Subscription Summary */}
      <div className="lg:col-span-5 bg-[#0A2540] text-white px-6 sm:px-10 py-8 sm:py-12 flex flex-col justify-between">
        <div className="max-w-[440px] w-full mx-auto lg:ml-auto lg:mr-4 space-y-8">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-white/80 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to plans</span>
            </button>

            <div className="flex items-center gap-2">
              <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-6 h-6 object-contain" />
              <span className="text-[14px] font-semibold tracking-tight">AURA AI</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[13px] font-medium text-[#7DD3FC]">Subscribe to AURA AI</div>
            <div className="text-[32px] font-bold tracking-tight tabular-nums">
              {loadingSummary
                ? 'Loading...'
                : summary && summary.priceConfigured
                ? formatAmount(summary.totalDue)
                : 'Configured by Admin'}
            </div>
            <div className="text-[13px] text-white/75">
              {summary?.plan.name || 'Subscription Plan'} · Billed {billingInterval}
            </div>
          </div>

          {/* Plan & Frequency Selectors */}
          <div className="space-y-4 rounded-2xl bg-white/5 border border-white/10 p-4">
            {paidPlans.length > 0 && (
              <div>
                <label className="block text-[12px] text-white/70 mb-1.5">Selected Plan</label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0F3154] border border-white/15 text-[13.5px] text-white focus:outline-none"
                >
                  {paidPlans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] text-white/70 mb-1.5">Billing Frequency</label>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0F3154] border border-white/10 text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => setBillingInterval('monthly')}
                    className={`py-1.5 rounded-lg font-medium ${
                      billingInterval === 'monthly' ? 'bg-white text-[#0A2540]' : 'text-white/75'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingInterval('yearly')}
                    className={`py-1.5 rounded-lg font-medium ${
                      billingInterval === 'yearly' ? 'bg-white text-[#0A2540]' : 'text-white/75'
                    }`}
                  >
                    Yearly
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] text-white/70 mb-1.5">Settlement Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0F3154] border border-white/15 text-[13px] text-white focus:outline-none"
                >
                  {(summary?.stripeReadiness.supportedCurrencies || ['USD']).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Promotion Code */}
          <form onSubmit={handleApplyPromo} className="space-y-2">
            <label className="block text-[12px] text-white/75">Promotion Code</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter promotion code"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/10 border border-white/15 text-[13px] text-white placeholder:text-white/40 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/20 text-[13px] font-medium whitespace-nowrap"
              >
                Apply
              </button>
            </div>
            {promoFeedback && (
              <p className={`text-[12px] ${promoFeedback.valid ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'}`}>
                {promoFeedback.message}
              </p>
            )}
          </form>

          {/* Totals Breakdown */}
          <div className="space-y-2.5 pt-4 border-t border-white/15 text-[13.5px] tabular-nums">
            <div className="flex justify-between text-white/80">
              <span>Subtotal</span>
              <span>{formatAmount(summary?.subtotal)}</span>
            </div>
            {summary && summary.discount > 0 && (
              <div className="flex justify-between text-[#6EE7B7]">
                <span>Discount ({summary.promo?.code})</span>
                <span>-{formatAmount(summary.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[15px] font-semibold pt-2 border-t border-white/15">
              <span>Total due today</span>
              <span>{formatAmount(summary?.totalDue)}</span>
            </div>
          </div>
        </div>

        <div className="max-w-[440px] w-full mx-auto lg:ml-auto lg:mr-4 pt-8 text-[12px] text-white/55">
          Billing & settlement currencies depend on verified Stripe account eligibility and settlement rules.
        </div>
      </div>

      {/* Right Column — White Stripe Hosted Checkout Panel */}
      <div className="lg:col-span-7 bg-white dark:bg-[#0F1115] text-[#171717] dark:text-[#F3F4F6] px-6 sm:px-12 py-8 sm:py-12 flex items-center">
        <form onSubmit={handleSubscribe} className="max-w-[480px] w-full mx-auto lg:ml-4 space-y-6">
          {wasCancelled && (
            <div className="p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[13px]">
              Checkout was cancelled before completion. No charge was made.
            </div>
          )}

          {summaryError && (
            <div className="p-3.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] text-[13px]">
              {summaryError}
            </div>
          )}

          {/* Eligibility & Readiness Gate Notice */}
          {!liveEnabled && (
            <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] dark:bg-[#292111] p-4 space-y-2 text-[#92400E] dark:text-[#FCD34D]">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Live Stripe Payments Disabled Pending Eligibility</span>
              </div>
              <p className="text-[12.5px] leading-relaxed">
                {summary?.stripeReadiness.reason ||
                  'Stripe does not currently support opening a standard business account from Nepal, and adult/legal-guardian ownership plus Stripe identity verification is required before live payments can run.'}
              </p>
              <p className="text-[12px] opacity-90">
                For security and compliance, card numbers and CVC codes are never collected or stored in AURA AI.
              </p>
            </div>
          )}

          {/* Contact Email */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-semibold">Contact information</label>
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="text-[12.5px] font-medium text-[#347FE0] hover:underline"
                >
                  Sign in to continue
                </button>
              )}
            </div>
            <input
              type="email"
              readOnly
              value={user?.email || firebaseUser?.email || 'Sign in required for checkout'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[13.5px]"
            />
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-2.5">
            <label className="block text-[13px] font-semibold">Payment method</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'card' as const, label: 'Card' },
                { id: 'link' as const, label: 'Link' },
                { id: 'apple_pay' as const, label: 'Apple Pay' },
                { id: 'google_pay' as const, label: 'Google Pay' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`py-2.5 px-3 rounded-xl border text-[12.5px] font-medium transition-colors ${
                    paymentMethod === m.id
                      ? 'border-[#171717] dark:border-white bg-[#F7F7F8] dark:bg-[#1C2029]'
                      : 'border-[#EAEAEA] dark:border-[#262A34] text-[#666]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] flex items-center gap-3 text-[12.5px] text-[#666] dark:text-[#9CA3AF]">
              <CreditCard className="w-4 h-4 shrink-0" />
              <span>
                When live Stripe Checkout is activated, payment details (Card, Link, Apple Pay, Google Pay depending on device & region eligibility) are collected securely on Stripe&apos;s hosted payment surface.
              </span>
            </div>
          </div>

          {/* Billing Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Billing name</label>
              <input
                type="text"
                value={billingName}
                onChange={(e) => setBillingName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium mb-1">Country / region</label>
              <input
                type="text"
                value={billingCountry}
                onChange={(e) => setBillingCountry(e.target.value)}
                placeholder="Country"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] text-[13.5px]"
              />
            </div>
          </div>

          {/* Save Payment & Terms Consent */}
          <div className="space-y-3 text-[12.5px] text-[#555] dark:text-[#9CA3AF]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={savePaymentMethod}
                onChange={(e) => setSavePaymentMethod(e.target.checked)}
                className="mt-0.5"
              />
              <span>Save my payment method via Stripe for faster future renewals (when live Stripe is enabled).</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm that by subscribing, I authorize recurring {billingInterval} charges processed securely by Stripe in accordance with AURA AI{' '}
                <button type="button" onClick={() => navigate('terms')} className="underline text-[#171717] dark:text-white">
                  Terms
                </button>{' '}
                and{' '}
                <button type="button" onClick={() => navigate('privacy')} className="underline text-[#171717] dark:text-white">
                  Privacy Policy
                </button>
                .
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={!liveEnabled || !priceConfigured || submitting || !acceptedTerms}
            className="w-full py-3 px-4 rounded-xl bg-[#0A2540] dark:bg-white text-white dark:text-[#0A2540] text-[14px] font-semibold flex items-center justify-center gap-2 disabled:opacity-45 transition-opacity"
          >
            {liveEnabled ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {!liveEnabled
                ? 'Live Checkout Disabled (Stripe Eligibility Required)'
                : !priceConfigured
                ? 'Plan Pricing Pending Admin Configuration'
                : submitting
                ? 'Redirecting to Stripe Checkout...'
                : 'Subscribe with Stripe'}
            </span>
          </button>

          <div className="text-center text-[12px] text-[#777] dark:text-[#9CA3AF]">
            Powered by Stripe Checkout · Subscription status updates strictly via verified Stripe webhooks
          </div>
        </form>
      </div>
    </div>
  );
}
