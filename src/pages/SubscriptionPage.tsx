import { ArrowRight, CreditCard, ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useAura } from '../context/AuraContext';
import type { PaymentRecord, StripeReadiness, SubscriptionRecord, UsageHistoryRow, UsageSummary } from '../types/aura';

interface SubscriptionOverviewResponse {
  usage: UsageSummary;
  subscription: SubscriptionRecord | null;
  payments: PaymentRecord[];
  stripeReadiness: StripeReadiness;
}

export function SubscriptionPage() {
  const { apiFetch, navigate, navigateToCheckout, refreshAll, toast } = useAura();
  const [overview, setOverview] = useState<SubscriptionOverviewResponse | null>(null);
  const [usageHistory, setUsageHistory] = useState<UsageHistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [subOv, usageRes] = await Promise.all([
        apiFetch<SubscriptionOverviewResponse>('/api/subscription/overview'),
        apiFetch<{ history: UsageHistoryRow[] }>('/api/usage?range=monthly'),
      ]);
      setOverview(subOv);
      setUsageHistory(usageRes.history || []);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load subscription details', 'error');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelSubscription = async () => {
    setCancelling(true);
    try {
      const res = await apiFetch<{ ok: boolean; effectiveAt: string; message: string }>('/api/subscription/cancel', {
        method: 'POST',
      });
      toast(`${res.message} Effective: ${res.effectiveAt}`, 'success');
      await loadData();
      await refreshAll();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to cancel subscription', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading && !overview) {
    return <div className="p-8 text-[14px] text-[#777]">Loading subscription & usage...</div>;
  }

  const u = overview?.usage;
  const sub = overview?.subscription;
  const messagesUsed = u?.messagesUsed ?? 0;
  const messageLimit = u?.messageLimit ?? 15;
  const msgPct = messageLimit ? Math.min(100, Math.round((messagesUsed / Math.max(1, messageLimit)) * 100)) : 0;

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
      <div className="max-w-[1060px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-semibold tracking-tight">Subscription & Usage</h1>
            <p className="text-[13.5px] text-[#666] dark:text-[#9CA3AF] mt-1">
              Manage your AURA AI plan, message limits, provider-reported token usage, and payment history.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadData()}
              className="px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <span>Compare Plans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Plan Overview + Quota Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
          <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-5 space-y-3">
            <div className="text-[12px] text-[#777]">Current Plan & Status</div>
            <div className="text-[22px] font-semibold">{u?.planName || 'Free Plan'}</div>
            <div className="text-[12.5px] text-[#555] dark:text-[#9CA3AF] capitalize">
              Status: <strong>{u?.subscriptionStatus || 'free'}</strong>
              {sub?.billing_interval ? ` · ${sub.billing_interval}` : ''}
            </div>
            {sub?.renewal_date && (
              <div className="text-[12px] text-[#777]">
                {sub.cancel_at_period_end ? 'Ends on: ' : 'Next renewal: '}
                {new Date(sub.renewal_date).toLocaleDateString()}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-5 space-y-3">
            <div className="text-[12px] text-[#777]">Message Quota</div>
            <div className="text-[22px] font-semibold">
              {messagesUsed} {messageLimit !== null ? `/ ${messageLimit}` : 'used'}
            </div>
            {messageLimit !== null && (
              <div className="h-2 rounded-full bg-[#EAEAEA] dark:bg-[#262A34] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${msgPct}%`, backgroundColor: 'var(--accent-color)' }}
                />
              </div>
            )}
            <div className="text-[12px] text-[#777]">
              {u?.messagesRemaining !== null && u?.messagesRemaining !== undefined
                ? `${u.messagesRemaining} messages remaining`
                : 'Unlimited / plan governed'}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-5 space-y-3">
            <div className="text-[12px] text-[#777]">Provider-Reported Tokens</div>
            <div className="text-[22px] font-semibold">{(u?.tokensUsed ?? 0).toLocaleString()}</div>
            <div className="text-[12.5px] text-[#555] dark:text-[#9CA3AF]">
              Allowance:{' '}
              {typeof u?.tokenLimit === 'number' && u.tokenLimit > 0
                ? `${u.tokenLimit.toLocaleString()} tokens`
                : u?.planId === 'free'
                ? '15 lifetime free messages'
                : 'Configured by Admin'}
            </div>
            <div className="text-[12px] text-[#777]">
              Remaining:{' '}
              {typeof u?.tokensRemaining === 'number' ? u.tokensRemaining.toLocaleString() : 'Not capped'}
            </div>
          </div>
        </div>

        {/* Subscription Actions */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 text-[13px]">
            <div className="font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#16A36A]" />
              <span>Plan Upgrade & Billing Controls</span>
            </div>
            <p className="text-[#666] dark:text-[#9CA3AF]">
              {overview?.stripeReadiness.livePaymentsEnabled
                ? 'Stripe Checkout is active for subscription upgrades and cancellations.'
                : 'Live Stripe payments remain disabled pending eligibility & account verification.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigateToCheckout(u?.planId === 'free' ? 'pro' : u?.planId || 'pro')}
              className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Open Checkout</span>
            </button>
            {sub && sub.status === 'active' && !sub.cancel_at_period_end && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelSubscription}
                className="px-4 py-2 rounded-xl border border-[#DE5264]/40 text-[#DE5264] text-[13px] font-medium hover:bg-[#DE5264]/10"
              >
                {cancelling ? 'Scheduling Cancellation...' : 'Cancel at Period End'}
              </button>
            )}
          </div>
        </div>

        {/* Exact Usage History */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold">Recent Usage History</h2>
              <p className="text-[12px] text-[#777]">
                Tokens are recorded strictly from provider responses; unreturned counts remain unestimated.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="text-[12.5px] font-medium text-[#347FE0] inline-flex items-center gap-1"
            >
              <span>View Plan Details</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px] tabular-nums">
              <thead className="bg-[#FAFAFB] dark:bg-[#12151B] text-[#666]">
                <tr>
                  <th className="px-4 py-2.5">Model</th>
                  <th className="px-4 py-2.5">Provider</th>
                  <th className="px-4 py-2.5 text-right">Input</th>
                  <th className="px-4 py-2.5 text-right">Output</th>
                  <th className="px-4 py-2.5 text-right">Total Tokens</th>
                  <th className="px-4 py-2.5">Msg Counted</th>
                  <th className="px-4 py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#262A34]">
                {usageHistory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-[#777]">
                      No AI requests recorded yet.
                    </td>
                  </tr>
                ) : (
                  usageHistory.map((row) => {
                    const reported = Boolean(row.usage_reported) || row.tokens_in !== null || row.tokens_out !== null;
                    return (
                      <tr key={row.id}>
                        <td className="px-4 py-2.5 font-mono text-[12px]">{row.model_id}</td>
                        <td className="px-4 py-2.5">{row.provider}</td>
                        <td className="px-4 py-2.5 text-right">
                          {row.tokens_in !== null ? row.tokens_in.toLocaleString() : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          {row.tokens_out !== null ? row.tokens_out.toLocaleString() : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          {reported && typeof (row.total_tokens ?? row.tokens_in) === 'number'
                            ? (row.total_tokens ?? ((row.tokens_in || 0) + (row.tokens_out || 0))).toLocaleString()
                            : 'Usage not reported by provider'}
                        </td>
                        <td className="px-4 py-2.5">{row.message_counted ? 'Yes' : 'No'}</td>
                        <td className="px-4 py-2.5 text-[#777]">{new Date(row.created_at).toLocaleString()}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment History */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAEAEA] dark:border-[#262A34]">
            <h2 className="text-[15px] font-semibold">Payment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px] tabular-nums">
              <thead className="bg-[#FAFAFB] dark:bg-[#12151B] text-[#666]">
                <tr>
                  <th className="px-4 py-2.5">Plan</th>
                  <th className="px-4 py-2.5">Provider</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#262A34]">
                {!overview?.payments?.length ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[#777]">
                      No Stripe payments recorded for this account.
                    </td>
                  </tr>
                ) : (
                  overview.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 capitalize font-medium">{p.plan_id}</td>
                      <td className="px-4 py-2.5 uppercase">{p.provider}</td>
                      <td className="px-4 py-2.5">
                        {p.currency} {Number(p.amount).toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 capitalize">{p.status}</td>
                      <td className="px-4 py-2.5 text-[#777]">{new Date(p.created_at).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
