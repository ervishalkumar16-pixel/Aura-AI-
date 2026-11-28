import {
  Activity,
  CreditCard,
  Edit3,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Users,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { ProviderLogo } from '../components/ProviderLogo';
import { useAura } from '../context/AuraContext';
import type {
  PaymentRecord,
  PromotionItem,
  StripeReadiness,
  SubscriptionPlanItem,
  SubscriptionRecord,
} from '../types/aura';

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  plan: string;
  subscription_status: string;
  free_messages_allowed: number;
  free_messages_used: number;
  token_allowance: number | null;
  tokens_used: number;
  created_at: string;
}

interface AdminOverview {
  budget: { zeroCostMode: boolean; allowPaidCalls: boolean; hasGeminiKey: boolean; hasOpenRouterKey: boolean };
  stripeReadiness: StripeReadiness;
  users: AdminUserRow[];
  providers: Array<{ id: string; name: string; gateway: string; enabled: number; priority: number }>;
  models: Array<{
    id: string;
    provider: string;
    provider_key: string;
    gateway: string;
    display_name: string;
    model_id: string;
    api_type: string;
    cost_class: string;
    enabled: number;
    premium: number;
    priority: number;
    locked_reason: string;
  }>;
  plans: SubscriptionPlanItem[];
  promotions: PromotionItem[];
  subscriptions: SubscriptionRecord[];
  payments: PaymentRecord[];
  usageStats: {
    totalCalls: number;
    totalTokens: number;
    totalCost: number;
    errorCount: number;
    totalCountedMessages?: number;
  };
  planUsageBreakdown: Array<{ plan: string; users: number; messagesUsed: number; tokensUsed: number }>;
  modelUsageBreakdown: Array<{
    model_id: string;
    provider: string;
    requests: number;
    total_tokens: number;
    reported_cost: number;
  }>;
  totalConversations: number;
  mediaCounts: Array<{ kind: string; c: number }>;
}

interface UserActivityDetail {
  user: AdminUserRow;
  usageLogs: Array<{
    id: string;
    request_id?: string;
    model_id: string;
    provider: string;
    tokens_in: number | null;
    tokens_out: number | null;
    total_tokens: number | null;
    usage_reported: number;
    message_counted: number;
    status: string;
    created_at: string;
  }>;
  payments: PaymentRecord[];
  subscriptions: SubscriptionRecord[];
}

interface PlanFormState {
  mode: 'create' | 'edit';
  id: string;
  name: string;
  description: string;
  currency: string;
  billing_interval: string;
  monthly_price: string;
  yearly_price: string;
  message_limit: string;
  token_limit: string;
  model_entitlements: string;
  features: string;
  active: boolean;
}

export function AdminPage() {
  const { apiFetch, refreshAll, refreshModels, refreshPlans, toast } = useAura();
  const [status, setStatus] = useState<{ isAdmin: boolean; requiresSetup: boolean } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'analytics' | 'users' | 'plans' | 'promotions' | 'payments' | 'models'>('analytics');

  // Models state
  const [newModelProvider, setNewModelProvider] = useState('OpenRouter');
  const [newModelName, setNewModelName] = useState('');
  const [newModelId, setNewModelId] = useState('');
  const [newModelCostClass, setNewModelCostClass] = useState<'free_candidate' | 'paid'>('free_candidate');

  // Users search, edit, inspect
  const [userSearch, setUserSearch] = useState('');
  const [editingUser, setEditingUser] = useState<{
    id: string;
    name: string;
    email: string;
    plan: string;
    status: string;
    free_messages_allowed: string;
    token_allowance: string;
    subscription_status: string;
  } | null>(null);
  const [activityDrawer, setActivityDrawer] = useState<UserActivityDetail | null>(null);

  // Plans form modal
  const [planForm, setPlanForm] = useState<PlanFormState | null>(null);

  // Promotions form
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<'percent' | 'fixed'>('percent');
  const [promoAmount, setPromoAmount] = useState('');
  const [promoCurrency, setPromoCurrency] = useState('USD');
  const [promoStart, setPromoStart] = useState('');
  const [promoExpires, setPromoExpires] = useState('');
  const [promoUsageLimit, setPromoUsageLimit] = useState('');
  const [promoEligiblePlans, setPromoEligiblePlans] = useState('starter,pro,premium');

  const loadAdmin = useCallback(async () => {
    const st = await apiFetch<{ isAdmin: boolean; requiresSetup: boolean }>('/api/admin/status');
    setStatus(st);
    if (st.isAdmin) {
      const ov = await apiFetch<AdminOverview>('/api/admin/overview');
      setOverview(ov);
    }
  }, [apiFetch]);

  useEffect(() => {
    loadAdmin().catch(() => {});
  }, [loadAdmin]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/claim', {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      setPasscode('');
      await refreshAll();
      await loadAdmin();
      toast('Administrator access verified', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Verification failed', 'error');
    }
  };

  const openEditPlan = (p: SubscriptionPlanItem) => {
    setPlanForm({
      mode: 'edit',
      id: p.id,
      name: p.name,
      description: p.description || '',
      currency: p.currency || 'USD',
      billing_interval: p.billing_interval || 'monthly',
      monthly_price: p.monthly_price !== null && p.monthly_price !== undefined ? String(p.monthly_price) : '',
      yearly_price: p.yearly_price !== null && p.yearly_price !== undefined ? String(p.yearly_price) : '',
      message_limit: p.message_limit !== null && p.message_limit !== undefined ? String(p.message_limit) : '',
      token_limit: p.token_limit !== null && p.token_limit !== undefined ? String(p.token_limit) : '',
      model_entitlements: (p.model_entitlements || []).join(', '),
      features: (p.features || []).join('\n'),
      active: p.active !== false,
    });
  };

  const openCreatePlan = () => {
    setPlanForm({
      mode: 'create',
      id: '',
      name: '',
      description: '',
      currency: 'USD',
      billing_interval: 'monthly',
      monthly_price: '',
      yearly_price: '',
      message_limit: '',
      token_limit: '',
      model_entitlements: 'verified_free',
      features: '',
      active: true,
    });
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm) return;
    const parseNullableNum = (val: string) => {
      const t = val.trim();
      if (!t) return null;
      const n = Number(t);
      return Number.isFinite(n) ? n : null;
    };
    const payload = {
      id: planForm.id.trim() || undefined,
      name: planForm.name.trim(),
      description: planForm.description.trim(),
      currency: planForm.currency.trim().toUpperCase() || 'USD',
      billing_interval: planForm.billing_interval,
      monthly_price: parseNullableNum(planForm.monthly_price),
      yearly_price: parseNullableNum(planForm.yearly_price),
      message_limit: parseNullableNum(planForm.message_limit),
      token_limit: parseNullableNum(planForm.token_limit),
      model_entitlements: planForm.model_entitlements
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: planForm.features
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      active: planForm.active,
    };

    try {
      if (planForm.mode === 'create') {
        await apiFetch('/api/admin/plans', { method: 'POST', body: JSON.stringify(payload) });
        toast(`Plan "${payload.name}" created`, 'success');
      } else {
        await apiFetch(`/api/admin/plans/${planForm.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        toast(`Plan "${payload.name}" updated`, 'success');
      }
      setPlanForm(null);
      await loadAdmin();
      await refreshPlans();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save plan', 'error');
    }
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      await apiFetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          plan: editingUser.plan,
          status: editingUser.status,
          subscription_status: editingUser.subscription_status,
          free_messages_allowed: Number(editingUser.free_messages_allowed) || 15,
          token_allowance: editingUser.token_allowance.trim() ? Number(editingUser.token_allowance) : null,
        }),
      });
      setEditingUser(null);
      await loadAdmin();
      await refreshAll();
      toast('User account updated', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update user', 'error');
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(promoAmount);
    if (!promoCode.trim() || !Number.isFinite(amt) || amt <= 0) {
      toast('Enter a valid promotion code and positive discount amount.', 'error');
      return;
    }
    try {
      await apiFetch('/api/admin/promotions', {
        method: 'POST',
        body: JSON.stringify({
          code: promoCode.trim().toUpperCase(),
          discount_type: promoType,
          discount_amount: amt,
          currency: promoCurrency.trim().toUpperCase() || 'USD',
          start_date: promoStart || null,
          expires_date: promoExpires || null,
          usage_limit: promoUsageLimit.trim() ? Number(promoUsageLimit) : null,
          eligible_plans: promoEligiblePlans
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          active: true,
        }),
      });
      setPromoCode('');
      setPromoAmount('');
      setPromoUsageLimit('');
      await loadAdmin();
      toast('Promotion code saved', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save promotion code', 'error');
    }
  };

  if (status && !status.isAdmin) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <form
          onSubmit={handleClaim}
          className="w-full max-w-[420px] rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-6 space-y-4 shadow-lg"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#16A36A]" />
            <h1 className="text-[18px] font-semibold">
              {status.requiresSetup ? 'Claim First-Run Admin Access' : 'Administrator Verification'}
            </h1>
          </div>
          <p className="text-[13px] text-[#777] dark:text-[#9CA3AF]">
            {status.requiresSetup
              ? 'No administrator passcode is set yet. Choose a passcode (min 6 characters) to lock and claim the Admin Console for your account.'
              : 'Enter the server administrator passcode to unlock provider, model, user, plan, and billing controls.'}
          </p>
          <input
            required
            minLength={6}
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter admin passcode..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-medium"
          >
            {status.requiresSetup ? 'Claim Admin Access' : 'Unlock Admin Console'}
          </button>
        </form>
      </div>
    );
  }

  if (!overview) {
    return <div className="p-8 text-[13.5px] text-[#777]">Loading Admin Console...</div>;
  }

  const filteredUsers = overview.users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.plan.toLowerCase().includes(q);
  });

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
      <div className="max-w-[1160px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-semibold">AURA AI Admin Console</h1>
            <p className="text-[13px] text-[#777]">
              Platform governance, 15-message free tier enforcement, configurable plans, promotions, and provider controls.
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              try {
                await apiFetch('/api/models/verify-openrouter', { method: 'POST' });
                await loadAdmin();
                await refreshModels();
                toast('Live OpenRouter pricing verified', 'success');
              } catch (err) {
                toast(err instanceof Error ? err.message : 'Verification failed', 'error');
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#1C2029]"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Verify OpenRouter Catalogue
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F7F8] dark:bg-[#171A21] overflow-x-auto w-fit max-w-full">
          {[
            { id: 'analytics', label: 'Analytics & Guard' },
            { id: 'users', label: `Users (${overview.users.length})` },
            { id: 'plans', label: `Plans (${overview.plans.length})` },
            { id: 'promotions', label: `Promotions (${overview.promotions.length})` },
            { id: 'payments', label: 'Payments & Subs' },
            { id: 'models', label: 'Providers & Models' },
          ].map((tb) => (
            <button
              key={tb.id}
              type="button"
              onClick={() => setTab(tb.id as typeof tab)}
              className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap ${
                tab === tb.id ? 'bg-white dark:bg-[#20242D] shadow-2xs text-[#171717] dark:text-white' : 'text-[#666]'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        {/* 1. ANALYTICS & GUARD */}
        {tab === 'analytics' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              <div className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="text-[12px] text-[#777]">Total Users</div>
                <div className="text-[24px] font-semibold mt-1">{overview.users.length}</div>
              </div>
              <div className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="text-[12px] text-[#777]">Conversations</div>
                <div className="text-[24px] font-semibold mt-1">{overview.totalConversations}</div>
              </div>
              <div className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="text-[12px] text-[#777]">API Requests / Reported Tokens</div>
                <div className="text-[22px] font-semibold mt-1">
                  {overview.usageStats.totalCalls} · {overview.usageStats.totalTokens.toLocaleString()}
                </div>
              </div>
              <div className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="text-[12px] text-[#777]">Reported Spend / Errors</div>
                <div className="text-[22px] font-semibold mt-1">
                  ${overview.usageStats.totalCost.toFixed(2)} · {overview.usageStats.errorCount} err
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Zero-Cost Guard */}
              <div className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] space-y-3">
                <div className="text-[15px] font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#16A36A]" /> Launch Budget & Zero-Cost Guard
                </div>
                <div className="space-y-2.5 text-[13px]">
                  <div className="p-3 rounded-xl bg-[#FAFAFB] dark:bg-[#171A21] flex items-center justify-between">
                    <span>Zero-Cost Mode (NPR 0)</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch('/api/admin/budget', {
                          method: 'PATCH',
                          body: JSON.stringify({ zeroCostMode: !overview.budget.zeroCostMode }),
                        });
                        await loadAdmin();
                        await refreshModels();
                      }}
                      className={`px-3 py-1 rounded-lg text-[12px] font-semibold ${
                        overview.budget.zeroCostMode ? 'bg-[#16A36A] text-white' : 'bg-[#EAEAEA] dark:bg-[#262A34]'
                      }`}
                    >
                      {overview.budget.zeroCostMode ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFAFB] dark:bg-[#171A21] flex items-center justify-between">
                    <span>Server Keys Detected</span>
                    <span className="font-mono text-[12px]">
                      Gemini: {overview.budget.hasGeminiKey ? 'Yes' : 'No'} · OpenRouter:{' '}
                      {overview.budget.hasOpenRouterKey ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stripe Eligibility & Readiness */}
              <div className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] space-y-3">
                <div className="text-[15px] font-semibold flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#347FE0]" /> Stripe Billing Readiness
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAFAFB] dark:bg-[#171A21] space-y-2 text-[12.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#777]">Live Payments Enabled</span>
                    <span
                      className={`font-semibold ${
                        overview.stripeReadiness.livePaymentsEnabled ? 'text-[#16A36A]' : 'text-[#D97706]'
                      }`}
                    >
                      {overview.stripeReadiness.livePaymentsEnabled ? 'Live' : 'Disabled (Eligibility Guard)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#777]">Keys & Webhook Secret</span>
                    <span className="font-mono text-[11.5px]">
                      Secret: {overview.stripeReadiness.hasSecretKey ? 'Yes' : 'No'} · Webhook:{' '}
                      {overview.stripeReadiness.hasWebhookSecret ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <p className="text-[#666] dark:text-[#9CA3AF] pt-1 leading-relaxed">
                    {overview.stripeReadiness.reason}
                  </p>
                </div>
              </div>
            </div>

            {/* Free vs Paid Breakdown + Model Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 tabular-nums">
              <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-hidden">
                <div className="px-4 py-3 border-b border-[#EAEAEA] dark:border-[#262A34] text-[14px] font-semibold">
                  Usage by Plan Tier
                </div>
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                    <tr>
                      <th className="px-4 py-2">Plan</th>
                      <th className="px-4 py-2 text-right">Users</th>
                      <th className="px-4 py-2 text-right">Counted Messages</th>
                      <th className="px-4 py-2 text-right">Tokens</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.planUsageBreakdown.map((row) => (
                      <tr key={row.plan} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                        <td className="px-4 py-2 capitalize font-medium">{row.plan}</td>
                        <td className="px-4 py-2 text-right">{row.users}</td>
                        <td className="px-4 py-2 text-right">{row.messagesUsed}</td>
                        <td className="px-4 py-2 text-right">{row.tokensUsed.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-hidden">
                <div className="px-4 py-3 border-b border-[#EAEAEA] dark:border-[#262A34] text-[14px] font-semibold">
                  Model Usage Breakdown
                </div>
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                    <tr>
                      <th className="px-4 py-2">Model</th>
                      <th className="px-4 py-2">Provider</th>
                      <th className="px-4 py-2 text-right">Requests</th>
                      <th className="px-4 py-2 text-right">Reported Tokens</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.modelUsageBreakdown.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-[#777]">
                          No model usage logs recorded yet.
                        </td>
                      </tr>
                    ) : (
                      overview.modelUsageBreakdown.slice(0, 10).map((row) => (
                        <tr key={`${row.model_id}-${row.provider}`} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                          <td className="px-4 py-2 font-mono text-[11.5px]">{row.model_id}</td>
                          <td className="px-4 py-2">{row.provider}</td>
                          <td className="px-4 py-2 text-right">{row.requests}</td>
                          <td className="px-4 py-2 text-right">{row.total_tokens.toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. USERS MANAGEMENT */}
        {tab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users by name, email, or plan..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] text-[13px]"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-x-auto tabular-nums">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                  <tr>
                    <th className="px-4 py-2.5">User</th>
                    <th className="px-4 py-2.5">Plan</th>
                    <th className="px-4 py-2.5 text-right">Free Msgs</th>
                    <th className="px-4 py-2.5 text-right">Tokens Used</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                      <td className="px-4 py-2.5">
                        <div className="font-medium flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-[#777] shrink-0" />
                          <span>{u.name}</span>
                        </div>
                        <div className="text-[12px] text-[#777]">{u.email}</div>
                      </td>
                      <td className="px-4 py-2.5 capitalize">
                        {u.plan}
                        {u.role === 'admin' && <span className="ml-1.5 text-[11px] text-[#16A36A] font-semibold">· Admin</span>}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {u.free_messages_used ?? 0} / {u.free_messages_allowed ?? 15}
                      </td>
                      <td className="px-4 py-2.5 text-right">{(u.tokens_used ?? 0).toLocaleString()}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`text-[12px] font-medium capitalize ${
                            u.status === 'suspended' ? 'text-[#DE5264]' : 'text-[#16A36A]'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const detail = await apiFetch<UserActivityDetail>(`/api/admin/users/${u.id}/activity`);
                                setActivityDrawer(detail);
                              } catch (err) {
                                toast(err instanceof Error ? err.message : 'Unable to load activity', 'error');
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[11.5px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                          >
                            <Activity className="w-3 h-3 inline mr-1" />
                            Activity
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingUser({
                                id: u.id,
                                name: u.name,
                                email: u.email,
                                plan: u.plan || 'free',
                                status: u.status || 'active',
                                subscription_status: u.subscription_status || 'active',
                                free_messages_allowed: String(u.free_messages_allowed ?? 15),
                                token_allowance: u.token_allowance !== null && u.token_allowance !== undefined ? String(u.token_allowance) : '',
                              })
                            }
                            className="px-2.5 py-1 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[11.5px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                          >
                            <Edit3 className="w-3 h-3 inline mr-1" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextStatus = u.status === 'suspended' ? 'active' : 'suspended';
                              await apiFetch(`/api/admin/users/${u.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ status: nextStatus }),
                              });
                              await loadAdmin();
                              toast(`User ${nextStatus}`, 'success');
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium ${
                              u.status === 'suspended'
                                ? 'bg-[#16A36A]/15 text-[#16A36A]'
                                : 'bg-[#DE5264]/15 text-[#DE5264]'
                            }`}
                          >
                            {u.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. PLANS & LIMITS */}
        {tab === 'plans' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] text-[#777]">
                Prices, message limits, and token allowances left blank render transparently as &ldquo;Configured by Admin&rdquo; instead of unapproved numbers.
              </p>
              <button
                type="button"
                onClick={openCreatePlan}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold shrink-0"
              >
                <Plus className="w-4 h-4" /> Create Plan
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              {overview.plans.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-[16px] font-semibold">{p.name}</div>
                      <span className={`text-[11.5px] font-medium ${p.active === false ? 'text-[#777]' : 'text-[#16A36A]'}`}>
                        {p.active === false ? 'Inactive' : 'Active'}
                      </span>
                    </div>
                    {p.description && <p className="text-[12.5px] text-[#666] dark:text-[#9CA3AF]">{p.description}</p>}
                    <div className="text-[12.5px] text-[#555] dark:text-[#D1D5DB] space-y-1 pt-1">
                      <div>
                        Monthly:{' '}
                        <strong>
                          {p.monthly_price !== null ? `${p.currency || 'USD'} ${p.monthly_price}` : 'Configured by Admin'}
                        </strong>
                      </div>
                      <div>
                        Yearly:{' '}
                        <strong>
                          {p.yearly_price !== null ? `${p.currency || 'USD'} ${p.yearly_price}` : 'Configured by Admin'}
                        </strong>
                      </div>
                      <div>
                        Messages:{' '}
                        <strong>{p.message_limit !== null ? p.message_limit.toLocaleString() : 'Configured by Admin'}</strong>
                      </div>
                      <div>
                        Tokens:{' '}
                        <strong>{p.token_limit !== null ? p.token_limit.toLocaleString() : 'Configured by Admin'}</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditPlan(p)}
                    className="w-full py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                  >
                    Edit Plan &amp; Entitlements
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. PROMOTIONS */}
        {tab === 'promotions' && (
          <div className="space-y-5">
            <form
              onSubmit={handleCreatePromo}
              className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] space-y-4"
            >
              <div className="text-[15px] font-semibold flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#16A36A]" /> Create or Update Promotion Code
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
                <input
                  required
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Code (e.g. LAUNCH20)"
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent uppercase font-mono"
                />
                <select
                  value={promoType}
                  onChange={(e) => setPromoType(e.target.value as 'percent' | 'fixed')}
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115]"
                >
                  <option value="percent">Percent Off (%)</option>
                  <option value="fixed">Fixed Amount Off</option>
                </select>
                <input
                  required
                  type="number"
                  min="1"
                  step="0.01"
                  value={promoAmount}
                  onChange={(e) => setPromoAmount(e.target.value)}
                  placeholder="Discount amount"
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
                <input
                  value={promoCurrency}
                  onChange={(e) => setPromoCurrency(e.target.value.toUpperCase())}
                  placeholder="Currency (USD)"
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent uppercase"
                />
                <input
                  type="date"
                  value={promoStart}
                  onChange={(e) => setPromoStart(e.target.value)}
                  title="Start date"
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent"
                />
                <input
                  type="date"
                  value={promoExpires}
                  onChange={(e) => setPromoExpires(e.target.value)}
                  title="Expiration date"
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent"
                />
                <input
                  type="number"
                  min="1"
                  value={promoUsageLimit}
                  onChange={(e) => setPromoUsageLimit(e.target.value)}
                  placeholder="Usage limit (optional)"
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
                <input
                  value={promoEligiblePlans}
                  onChange={(e) => setPromoEligiblePlans(e.target.value)}
                  placeholder="Eligible plans (starter,pro,premium)"
                  className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold"
              >
                Save Promotion Code
              </button>
            </form>

            <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-x-auto tabular-nums">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                  <tr>
                    <th className="px-4 py-2.5">Code</th>
                    <th className="px-4 py-2.5">Discount</th>
                    <th className="px-4 py-2.5">Eligible Plans</th>
                    <th className="px-4 py-2.5 text-right">Redemptions</th>
                    <th className="px-4 py-2.5">Expires</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.promotions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-[#777]">
                        No promotion codes configured yet.
                      </td>
                    </tr>
                  ) : (
                    overview.promotions.map((pr) => (
                      <tr key={pr.code} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                        <td className="px-4 py-2.5 font-mono font-semibold">{pr.code}</td>
                        <td className="px-4 py-2.5">
                          {pr.discount_type === 'percent' ? `${pr.discount_amount}%` : `${pr.currency} ${pr.discount_amount}`}
                        </td>
                        <td className="px-4 py-2.5">{pr.eligible_plans.join(', ') || 'All paid plans'}</td>
                        <td className="px-4 py-2.5 text-right">
                          {pr.times_used} {pr.usage_limit ? `/ ${pr.usage_limit}` : ''}
                        </td>
                        <td className="px-4 py-2.5">{pr.expires_date || 'No expiry'}</td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await apiFetch(`/api/admin/promotions/${pr.code}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ active: !pr.active }),
                              });
                              await loadAdmin();
                            }}
                            className={`px-3 py-1 rounded-lg text-[11.5px] font-medium ${
                              pr.active ? 'bg-[#16A36A] text-white' : 'bg-[#EAEAEA] dark:bg-[#262A34]'
                            }`}
                          >
                            {pr.active ? 'Active' : 'Paused'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. PAYMENTS & SUBSCRIPTIONS */}
        {tab === 'payments' && (
          <div className="space-y-5 tabular-nums">
            <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-x-auto">
              <div className="px-4 py-3 border-b border-[#EAEAEA] dark:border-[#262A34] text-[14px] font-semibold">
                Subscriptions ({overview.subscriptions.length})
              </div>
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                  <tr>
                    <th className="px-4 py-2.5">User</th>
                    <th className="px-4 py-2.5">Plan</th>
                    <th className="px-4 py-2.5">Interval</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Renewal Date</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.subscriptions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#777]">
                        No paid subscriptions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    overview.subscriptions.map((s) => (
                      <tr key={s.id} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                        <td className="px-4 py-2.5">{s.user_email || s.user_id}</td>
                        <td className="px-4 py-2.5 capitalize">{s.plan_id}</td>
                        <td className="px-4 py-2.5 capitalize">{s.billing_interval}</td>
                        <td className="px-4 py-2.5 capitalize">{s.status}</td>
                        <td className="px-4 py-2.5">{s.renewal_date ? new Date(s.renewal_date).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-x-auto">
              <div className="px-4 py-3 border-b border-[#EAEAEA] dark:border-[#262A34] text-[14px] font-semibold">
                Payments ({overview.payments.length})
              </div>
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">User</th>
                    <th className="px-4 py-2.5">Plan</th>
                    <th className="px-4 py-2.5">Provider Ref</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-[#777]">
                        No payment transactions recorded yet. Live Stripe checkout activates once eligibility & keys are verified.
                      </td>
                    </tr>
                  ) : (
                    overview.payments.map((pay) => (
                      <tr key={pay.id} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                        <td className="px-4 py-2.5">{new Date(pay.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-2.5">{pay.user_email || pay.user_id}</td>
                        <td className="px-4 py-2.5 capitalize">{pay.plan_id}</td>
                        <td className="px-4 py-2.5 font-mono text-[11.5px]">{pay.provider_payment_id || '—'}</td>
                        <td className="px-4 py-2.5 text-right">
                          {pay.currency} {pay.amount.toFixed(2)}
                        </td>
                        <td className="px-4 py-2.5 capitalize">{pay.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. PROVIDERS & MODELS */}
        {tab === 'models' && (
          <div className="space-y-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiFetch('/api/admin/models', {
                  method: 'POST',
                  body: JSON.stringify({
                    provider: newModelProvider,
                    display_name: newModelName,
                    model_id: newModelId,
                    cost_class: newModelCostClass,
                  }),
                });
                setNewModelName('');
                setNewModelId('');
                await loadAdmin();
                await refreshModels();
                toast('Model added to registry', 'success');
              }}
              className="p-4 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] grid grid-cols-1 sm:grid-cols-5 gap-2.5"
            >
              <input
                value={newModelProvider}
                onChange={(e) => setNewModelProvider(e.target.value)}
                placeholder="Provider"
                className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13px]"
              />
              <input
                required
                value={newModelName}
                onChange={(e) => setNewModelName(e.target.value)}
                placeholder="Display Name"
                className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13px]"
              />
              <input
                required
                value={newModelId}
                onChange={(e) => setNewModelId(e.target.value)}
                placeholder="Exact API Model ID"
                className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13px] font-mono"
              />
              <select
                value={newModelCostClass}
                onChange={(e) => setNewModelCostClass(e.target.value as 'free_candidate' | 'paid')}
                className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13px]"
              >
                <option value="free_candidate">Free Candidate</option>
                <option value="paid">Paid</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Model
              </button>
            </form>

            <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                  <tr>
                    <th className="px-4 py-2.5">Model</th>
                    <th className="px-4 py-2.5">Exact API ID</th>
                    <th className="px-4 py-2.5">Cost Class</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Toggle</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.models.map((m) => (
                    <tr key={m.id} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                      <td className="px-4 py-2.5 flex items-center gap-2 font-medium">
                        <ProviderLogo providerKey={m.provider_key} size={18} />
                        <span>{m.display_name}</span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11.5px]">{m.model_id}</td>
                      <td className="px-4 py-2.5">{m.cost_class}</td>
                      <td className="px-4 py-2.5 text-[11.5px] text-[#777]">
                        {m.enabled ? 'Enabled' : m.locked_reason || 'Disabled'}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/api/admin/models/${m.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ enabled: m.enabled === 0 }),
                            });
                            await loadAdmin();
                            await refreshModels();
                          }}
                          className={`px-3 py-1 rounded-lg text-[11.5px] font-medium ${
                            m.enabled ? 'bg-[#16A36A] text-white' : 'bg-[#EAEAEA] dark:bg-[#262A34]'
                          }`}
                        >
                          {m.enabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveUserEdit}
            className="w-full max-w-[440px] rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-semibold">Edit User Plan &amp; Allowance</h3>
                <p className="text-[12px] text-[#777]">{editingUser.email}</p>
              </div>
              <button type="button" onClick={() => setEditingUser(null)} className="p-1 text-[#777]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium mb-1">Plan</label>
                <select
                  value={editingUser.plan}
                  onChange={(e) => setEditingUser({ ...editingUser, plan: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115]"
                >
                  {overview.plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Account Status</label>
                <select
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115]"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Free Messages Allowed</label>
                <input
                  type="number"
                  min="0"
                  value={editingUser.free_messages_allowed}
                  onChange={(e) => setEditingUser({ ...editingUser, free_messages_allowed: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Token Allowance (blank = plan)</label>
                <input
                  type="number"
                  min="0"
                  value={editingUser.token_allowance}
                  onChange={(e) => setEditingUser({ ...editingUser, token_allowance: e.target.value })}
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create / Edit Plan Modal */}
      {planForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSavePlan}
            className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold">
                {planForm.mode === 'create' ? 'Create Subscription Plan' : `Edit ${planForm.name}`}
              </h3>
              <button type="button" onClick={() => setPlanForm(null)} className="p-1 text-[#777]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium mb-1">Plan Name</label>
                <input
                  required
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Currency</label>
                <input
                  value={planForm.currency}
                  onChange={(e) => setPlanForm({ ...planForm, currency: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent uppercase"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium mb-1">Description</label>
                <input
                  value={planForm.description}
                  onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Monthly Price (blank = Admin configured)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={planForm.monthly_price}
                  onChange={(e) => setPlanForm({ ...planForm, monthly_price: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Yearly Price (blank = Admin configured)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={planForm.yearly_price}
                  onChange={(e) => setPlanForm({ ...planForm, yearly_price: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Message Limit (blank = Admin configured)</label>
                <input
                  type="number"
                  min="0"
                  value={planForm.message_limit}
                  onChange={(e) => setPlanForm({ ...planForm, message_limit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Token Allowance (blank = Admin configured)</label>
                <input
                  type="number"
                  min="0"
                  value={planForm.token_limit}
                  onChange={(e) => setPlanForm({ ...planForm, token_limit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium mb-1">Model Entitlements (comma-separated)</label>
                <input
                  value={planForm.model_entitlements}
                  onChange={(e) => setPlanForm({ ...planForm, model_entitlements: e.target.value })}
                  placeholder="verified_free, standard_tier, priority_routing"
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium mb-1">Features (one per line)</label>
                <textarea
                  rows={4}
                  value={planForm.features}
                  onChange={(e) => setPlanForm({ ...planForm, features: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent"
                />
              </div>
              <label className="sm:col-span-2 flex items-center gap-2 text-[13px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={planForm.active}
                  onChange={(e) => setPlanForm({ ...planForm, active: e.target.checked })}
                />
                <span>Plan is active and visible on pricing page</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPlanForm(null)}
                className="px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold"
              >
                Save Plan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* User Activity Drawer */}
      {activityDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="w-full max-w-[540px] h-full overflow-y-auto bg-white dark:bg-[#0F1115] border-l border-[#EAEAEA] dark:border-[#262A34] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-semibold">{activityDrawer.user.name}</h3>
                <p className="text-[12.5px] text-[#777]">
                  {activityDrawer.user.email} · {activityDrawer.user.plan} plan
                </p>
              </div>
              <button type="button" onClick={() => setActivityDrawer(null)} className="p-1 text-[#777]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 tabular-nums text-center">
              <div className="p-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="text-[11px] text-[#777]">Free Used</div>
                <div className="text-[16px] font-semibold mt-0.5">
                  {activityDrawer.user.free_messages_used} / {activityDrawer.user.free_messages_allowed}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="text-[11px] text-[#777]">Tokens Used</div>
                <div className="text-[16px] font-semibold mt-0.5">
                  {(activityDrawer.user.tokens_used ?? 0).toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="text-[11px] text-[#777]">Status</div>
                <div className="text-[16px] font-semibold mt-0.5 capitalize">{activityDrawer.user.status}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[13.5px] font-semibold">Recent Usage History ({activityDrawer.usageLogs.length})</div>
              <div className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] overflow-hidden tabular-nums">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-[#F7F7F8] dark:bg-[#171A21] text-[#666]">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Model</th>
                      <th className="px-3 py-2 text-right">Tokens</th>
                      <th className="px-3 py-2">Counted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activityDrawer.usageLogs.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-5 text-center text-[#777]">
                          No usage logs yet.
                        </td>
                      </tr>
                    ) : (
                      activityDrawer.usageLogs.map((log) => (
                        <tr key={log.id} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                          <td className="px-3 py-2">{new Date(log.created_at).toLocaleDateString()}</td>
                          <td className="px-3 py-2 font-mono text-[11px] truncate max-w-[160px]">{log.model_id}</td>
                          <td className="px-3 py-2 text-right">
                            {log.usage_reported === 1 && log.total_tokens !== null
                              ? log.total_tokens.toLocaleString()
                              : 'Not reported'}
                          </td>
                          <td className="px-3 py-2">{log.message_counted ? 'Yes' : 'No'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {activityDrawer.payments.length === 0 && (
              <div className="p-3.5 rounded-xl bg-[#FAFAFB] dark:bg-[#171A21] text-[12px] text-[#777] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0" />
                <span>No payment transactions recorded for this user.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
