import { ArrowRight, Check, Info, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { useAura } from '../context/AuraContext';
import type { SubscriptionPlanItem } from '../types/aura';

function formatPlanPrice(plan: SubscriptionPlanItem, cycle: 'monthly' | 'yearly') {
  if (plan.id === 'free') return { primary: 'NPR 0', secondary: 'Free forever · 15 lifetime user messages' };
  const val = cycle === 'yearly' ? plan.yearly_price : plan.monthly_price;
  if (typeof val === 'number' && Number.isFinite(val)) {
    const symbol = (plan.currency || 'USD').toUpperCase() === 'USD' ? '$' : `${(plan.currency || 'USD').toUpperCase()} `;
    return {
      primary: `${symbol}${val}`,
      secondary: `billed ${cycle}`,
    };
  }
  return {
    primary: 'Configured by Admin',
    secondary: 'Price pending admin configuration',
  };
}

export function PricingPage() {
  const { plans, user, firebaseUser, navigate, navigateToCheckout } = useAura();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const displayPlans: SubscriptionPlanItem[] =
    plans.length > 0
      ? plans
      : [
          {
            id: 'free',
            name: 'Free Plan',
            description: 'Get started with 15 lifetime user messages across verified free AI models.',
            currency: 'USD',
            monthly_price: 0,
            yearly_price: 0,
            message_limit: 15,
            token_limit: null,
            features: ['15 free user messages total', 'Verified free AI models', 'Auto Mode routing & Firestore sync'],
          },
          {
            id: 'starter',
            name: 'Starter Plan',
            description: 'Everyday multi-model workspace tier configured by the platform administrator.',
            currency: 'USD',
            monthly_price: null,
            yearly_price: null,
            message_limit: null,
            token_limit: null,
            features: ['Expanded message quota', 'Provider-reported token pool', 'Multi-model comparison & exports'],
          },
          {
            id: 'pro',
            name: 'Pro Plan',
            description: 'Higher-capacity tier for heavy coding, research, and multimodal workflows.',
            currency: 'USD',
            monthly_price: null,
            yearly_price: null,
            message_limit: null,
            token_limit: null,
            features: ['Higher token & message allowances', 'Extended model entitlements', 'Priority workspace access'],
          },
          {
            id: 'premium',
            name: 'Premium Plan',
            description: 'Full-scale tier for intensive multi-model productivity and custom workflows.',
            currency: 'USD',
            monthly_price: null,
            yearly_price: null,
            message_limit: null,
            token_limit: null,
            features: ['Maximum plan allowances', 'Full model catalogue eligibility', 'Dedicated subscription management'],
          },
        ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0F1115] text-[#171717] dark:text-[#F3F4F6] overflow-y-auto">
      <PublicHeader currentPage="pricing" />

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 space-y-14">
        {/* Header & Billing Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[#16A36A]">Subscription Plans</p>
            <h1
              className="mt-2 font-semibold tracking-tight leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', textWrap: 'balance' }}
            >
              Start free with 15 messages. Scale when ready.
            </h1>
            <p className="mt-3 text-[15.5px] text-[#555] dark:text-[#9CA3AF]">
              Every new AURA AI account includes 15 free user messages. Paid plan pricing, message quotas, and token allowances are managed dynamically by AURA AI administrators.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F1F1F2] dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] self-start shrink-0">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                billingCycle === 'monthly' ? 'bg-white dark:bg-[#262A34] shadow-xs' : 'text-[#777]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                billingCycle === 'yearly' ? 'bg-white dark:bg-[#262A34] shadow-xs' : 'text-[#777]'
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayPlans.map((plan) => {
            const priceDisplay = formatPlanPrice(plan, billingCycle);
            const isPro = plan.id === 'pro';
            const isCurrent = user?.plan === plan.id;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 flex flex-col justify-between space-y-6 border ${
                  isPro
                    ? 'border-[#171717] dark:border-white bg-[#FAFAFB] dark:bg-[#171A21]'
                    : 'border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#12151B]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[17px] font-semibold">{plan.name}</h2>
                    {isCurrent && (
                      <span className="text-[11.5px] font-semibold text-[#16A36A]">Active</span>
                    )}
                  </div>
                  {plan.description && (
                    <p className="mt-2 text-[13px] text-[#666] dark:text-[#9CA3AF] leading-relaxed">
                      {plan.description}
                    </p>
                  )}

                  <div className="mt-4 pt-4 border-t border-[#EAEAEA] dark:border-[#262A34] tabular-nums">
                    <div className="text-[24px] font-bold tracking-tight">{priceDisplay.primary}</div>
                    <div className="text-[12px] text-[#777] mt-0.5">{priceDisplay.secondary}</div>
                  </div>

                  <div className="mt-4 space-y-1.5 text-[12.5px] text-[#444] dark:text-[#D1D5DB] tabular-nums">
                    <div>
                      Message Limit:{' '}
                      <strong>
                        {typeof plan.message_limit === 'number'
                          ? `${plan.message_limit.toLocaleString()} ${plan.id === 'free' ? 'lifetime' : 'messages'}`
                          : 'Configured by Admin'}
                      </strong>
                    </div>
                    <div>
                      Token Allowance:{' '}
                      <strong>
                        {typeof plan.token_limit === 'number' && plan.token_limit > 0
                          ? `${plan.token_limit.toLocaleString()} tokens`
                          : plan.id === 'free'
                          ? 'Free tier verified'
                          : 'Configured by Admin'}
                      </strong>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-[13px]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  {plan.id === 'free' ? (
                    <button
                      type="button"
                      onClick={() => navigate(firebaseUser ? 'newchat' : 'signup')}
                      className="w-full py-2.5 px-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13.5px] font-semibold hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] transition-colors"
                    >
                      {firebaseUser ? 'Open Chat' : 'Start Free (15 Messages)'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigateToCheckout(plan.id, billingCycle)}
                      className={`w-full py-2.5 px-4 rounded-xl text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 ${
                        isPro
                          ? 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                          : 'bg-[#F7F7F8] dark:bg-[#20242D] text-[#171717] dark:text-white border border-[#EAEAEA] dark:border-[#262A34]'
                      }`}
                    >
                      <span>{isCurrent ? 'Manage Plan' : `Select ${plan.name}`}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Plan Comparison Table */}
        <section id="compare" className="space-y-4">
          <div>
            <h2 className="text-[22px] font-semibold tracking-tight">Compare Plans</h2>
            <p className="text-[13.5px] text-[#666] dark:text-[#9CA3AF] mt-1">
              Side-by-side breakdown of quotas, billing configuration, and workspace capabilities.
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-x-auto bg-white dark:bg-[#171A21]">
            <table className="w-full text-left text-[13.5px] tabular-nums">
              <thead className="bg-[#FAFAFB] dark:bg-[#12151B] text-[#666] dark:text-[#9CA3AF] border-b border-[#EAEAEA] dark:border-[#262A34]">
                <tr>
                  <th className="px-4 py-3 font-medium">Capability</th>
                  {displayPlans.map((p) => (
                    <th key={p.id} className="px-4 py-3 font-semibold text-[#171717] dark:text-white">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#262A34]">
                <tr>
                  <td className="px-4 py-3 text-[#666] dark:text-[#9CA3AF]">Price ({billingCycle})</td>
                  {displayPlans.map((p) => {
                    const pr = formatPlanPrice(p, billingCycle);
                    return (
                      <td key={p.id} className="px-4 py-3 font-medium">
                        {pr.primary}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#666] dark:text-[#9CA3AF]">Message Limit</td>
                  {displayPlans.map((p) => (
                    <td key={p.id} className="px-4 py-3">
                      {typeof p.message_limit === 'number'
                        ? `${p.message_limit.toLocaleString()}${p.id === 'free' ? ' lifetime' : ''}`
                        : 'Configured by Admin'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#666] dark:text-[#9CA3AF]">Token Pool</td>
                  {displayPlans.map((p) => (
                    <td key={p.id} className="px-4 py-3">
                      {typeof p.token_limit === 'number' && p.token_limit > 0
                        ? p.token_limit.toLocaleString()
                        : p.id === 'free'
                        ? 'Provider free tier'
                        : 'Configured by Admin'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#666] dark:text-[#9CA3AF]">Provider Token Accounting</td>
                  {displayPlans.map((p) => (
                    <td key={p.id} className="px-4 py-3">
                      Exact provider-reported
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#666] dark:text-[#9CA3AF]">Cross-Device Cloud Sync</td>
                  {displayPlans.map((p) => (
                    <td key={p.id} className="px-4 py-3 text-[#16A36A] font-medium">
                      Included
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Honest Stripe & Admin Configuration Note */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-5 flex items-start gap-3 text-[13px] text-[#555] dark:text-[#9CA3AF]">
          <Info className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-[#171717] dark:text-white flex items-center gap-2">
              <span>Stripe Eligibility & Billing Governance</span>
              <ShieldCheck className="w-4 h-4 text-[#16A36A]" />
            </div>
            <p>
              Paid subscriptions use server-verified Stripe Checkout Sessions and webhook synchronization. Live Stripe billing remains disabled until legal business/adult-guardian Stripe account eligibility and server keys are activated.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
