import { Check, ExternalLink, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import { useAura } from '../context/AuraContext';
import type { SubscriptionPlanItem } from '../types/aura';

export function PricingModal() {
  const { pricingModalOpen, setPricingModalOpen, plans, user, navigate, navigateToCheckout } = useAura();
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');

  if (!pricingModalOpen) return null;

  const displayPlans: SubscriptionPlanItem[] =
    plans.length > 0
      ? plans.filter((p) => p.id !== 'free')
      : [
          {
            id: 'starter',
            name: 'Starter Plan',
            monthly_price: null,
            yearly_price: null,
            message_limit: null,
            token_limit: null,
            features: ['Expanded message quota', 'Provider-reported token pool', 'Multi-model comparison'],
          },
          {
            id: 'pro',
            name: 'Pro Plan',
            monthly_price: null,
            yearly_price: null,
            message_limit: null,
            token_limit: null,
            features: ['Higher token & message allowances', 'Extended model entitlements', 'Priority workspace tools'],
          },
          {
            id: 'premium',
            name: 'Premium Plan',
            monthly_price: null,
            yearly_price: null,
            message_limit: null,
            token_limit: null,
            features: ['Maximum plan allowances', 'Full model catalogue eligibility', 'Dedicated subscription management'],
          },
        ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]">
      <div className="relative w-full max-w-[860px] rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setPricingModalOpen(false)}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#777] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 className="text-center text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#171717] dark:text-white">
          Upgrade Your AURA AI Plan
        </h2>
        <p className="text-center text-[13.5px] text-[#666] dark:text-[#9CA3AF] mt-1">
          Free accounts include 15 lifetime user messages. Select a paid tier to review checkout details.
        </p>

        {/* Monthly / Yearly Toggle */}
        <div className="mt-5 flex justify-center">
          <div className="inline-flex items-center p-1 rounded-full bg-[#F1F1F2] dark:bg-[#20242D]">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                billing === 'monthly'
                  ? 'bg-white dark:bg-[#171A21] text-[#171717] dark:text-white shadow-xs'
                  : 'text-[#666] dark:text-[#9CA3AF]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling('yearly')}
              className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                billing === 'yearly'
                  ? 'bg-white dark:bg-[#171A21] text-[#171717] dark:text-white shadow-xs'
                  : 'text-[#666] dark:text-[#9CA3AF]'
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayPlans.map((plan) => {
            const rawPrice = billing === 'yearly' ? plan.yearly_price : plan.monthly_price;
            const hasPrice = typeof rawPrice === 'number' && Number.isFinite(rawPrice);
            const isPro = plan.id === 'pro';
            const isCurrent = user?.plan === plan.id;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-5 flex flex-col justify-between ${
                  isPro
                    ? 'border-2 border-[#16A36A] bg-white dark:bg-[#171A21]'
                    : 'border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#14171D]'
                }`}
              >
                <div>
                  <div className="text-[15px] font-semibold text-[#171717] dark:text-white">{plan.name}</div>
                  <div className="mt-2 tabular-nums">
                    {hasPrice ? (
                      <div className="flex items-baseline gap-1">
                        <span className="text-[28px] font-bold text-[#171717] dark:text-white">${rawPrice}</span>
                        <span className="text-[12.5px] text-[#777]">/ {billing === 'yearly' ? 'yr' : 'mo'}</span>
                      </div>
                    ) : (
                      <div className="text-[15px] font-semibold text-[#555] dark:text-[#D1D5DB]">
                        Pricing configured by Admin
                      </div>
                    )}
                  </div>

                  <div className="mt-3 py-2 px-3 rounded-lg bg-white dark:bg-[#1B1F27] border border-[#EAEAEA] dark:border-[#262A34] text-[12px] text-[#444] dark:text-[#D1D5DB] tabular-nums space-y-0.5">
                    <div>
                      Messages:{' '}
                      <strong>
                        {typeof plan.message_limit === 'number' ? plan.message_limit.toLocaleString() : 'Admin configured'}
                      </strong>
                    </div>
                    <div>
                      Tokens:{' '}
                      <strong>
                        {typeof plan.token_limit === 'number' && plan.token_limit > 0
                          ? plan.token_limit.toLocaleString()
                          : 'Admin configured'}
                      </strong>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-[12.5px] text-[#444] dark:text-[#D1D5DB]">
                        <Check className="w-3.5 h-3.5 text-[#16A36A] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPricingModalOpen(false);
                    navigateToCheckout(plan.id, billing);
                  }}
                  disabled={isCurrent}
                  className={`mt-5 w-full py-2.5 px-4 rounded-xl text-[13px] font-semibold transition-opacity ${
                    isPro
                      ? 'bg-[#16A36A] text-white hover:opacity-95'
                      : 'border border-[#D4D4D8] dark:border-[#374151] bg-white dark:bg-[#20242D] text-[#171717] dark:text-white hover:bg-[#F7F7F8] dark:hover:bg-[#2A2F3A]'
                  } disabled:opacity-50`}
                >
                  {isCurrent ? 'Current Plan' : `Continue to Checkout`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 py-2.5 px-4 rounded-xl bg-[#F7F7F8] dark:bg-[#20242D] text-[12.5px] text-[#555] dark:text-[#D1D5DB]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#16A36A]" />
            <span>Exact provider-reported token tracking across all plans.</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setPricingModalOpen(false);
              navigate('pricing');
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#171717] dark:text-white hover:underline"
          >
            <span>Compare All Plans</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
