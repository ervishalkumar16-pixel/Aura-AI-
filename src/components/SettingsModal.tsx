import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  Coins,
  Copy,
  CreditCard,
  Download,
  Gift,
  Link2,
  Lock,
  Monitor,
  Moon,
  Plus,
  Search,
  Settings,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { deleteUser, sendPasswordResetEmail, updatePassword } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import { useAura } from '../context/AuraContext';
import { auth, mapFirebaseAuthError } from '../lib/firebase';
import {
  deleteFirestoreConversation,
  deleteUserFirestoreData,
  updateFirestoreUserProfile,
  uploadProfilePicture,
} from '../services/firestoreService';
import type { SettingsTabId } from '../types/aura';
import { ProviderLogo } from './ProviderLogo';

const ACCENTS = [
  { name: 'Green', color: '#16A36A' },
  { name: 'Blue', color: '#347FE0' },
  { name: 'Purple', color: '#8254E8' },
  { name: 'Orange', color: '#E49A43' },
  { name: 'Red', color: '#DE5264' },
];

const FONTS = [
  { id: 'Google Sans Flex', label: 'Google Sans Flex', preview: 'Ask AURA AI anything' },
  { id: 'Figtree', label: 'Figtree', preview: 'Ask AURA AI anything' },
  { id: 'Geist', label: 'Geist', preview: 'Ask AURA AI anything' },
  { id: 'Instrument Sans', label: 'Instrument Sans', preview: 'Ask AURA AI anything' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono', preview: 'Ask AURA AI anything' },
  { id: 'IBM Plex Sans', label: 'IBM Plex Sans', preview: 'Ask AURA AI anything' },
  { id: 'Source Serif', label: 'Source Serif', preview: 'Ask AURA AI anything' },
  { id: 'System', label: 'System (SF Pro)', preview: 'Ask AURA AI anything' },
];

export function SettingsModal() {
  const {
    settingsModalOpen,
    settingsTab,
    openSettings,
    closeSettings,
    settings,
    updateSettings,
    firebaseUser,
    user,
    usage,
    models,
    providers,
    conversations,
    setPricingModalOpen,
    refreshAll,
    refreshConversations,
    setActiveConversationId,
    navigate,
    apiFetch,
    toast,
    t,
  } = useAura();

  // Memory state
  const [memories, setMemories] = useState<Array<{ id: string; content: string; category: string }>>([]);
  const [newMemory, setNewMemory] = useState('');

  // Usage state
  const [usageRange, setUsageRange] = useState<'daily' | 'weekly' | 'monthly' | '3month'>('monthly');
  const [usageData, setUsageData] = useState<{
    byModel: Array<{
      model_id: string;
      provider: string;
      requests: number;
      tokens_in: number | null;
      tokens_out: number | null;
      total_cost: number;
      reported_rows?: number;
    }>;
    history: Array<{
      id: string;
      model_id: string;
      provider: string;
      tokens_in: number | null;
      tokens_out: number | null;
      usage_reported?: number | boolean;
      status: string;
      created_at: string;
    }>;
  } | null>(null);

  // Referrals state
  const [referralsData, setReferralsData] = useState<{
    referralCode: string;
    verifiedCount: number;
    referrals: Array<{ id: string; referred_email: string; status: string; reward_tokens: number; created_at: string }>;
  } | null>(null);

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profilePhoneCode, setProfilePhoneCode] = useState('+977');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCountry, setProfileCountry] = useState('Nepal');
  const [profileAvatar, setProfileAvatar] = useState('');

  // Security state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [sessionsList, setSessionsList] = useState<Array<{ id: string; deviceInfo: string; ip: string; createdAt: string; current: boolean }>>([]);

  // AI Preferences local state
  const [aiTab, setAiTab] = useState<'text' | 'image'>('text');
  const [aiSearch, setAiSearch] = useState('');
  const [providerOrder, setProviderOrder] = useState<string[]>([]);
  const [disabledProviders, setDisabledProviders] = useState<string[]>([]);
  const [autoModePref, setAutoModePref] = useState(true);
  const [fallbackPref, setFallbackPref] = useState(true);

  // Connected accounts
  const [connected, setConnected] = useState<Array<{ id: string; provider: string; account_label: string; scopes: string }>>([]);

  useEffect(() => {
    if (!settingsModalOpen) return;
    if (user) {
      setProfileName(user.name);
      setProfilePhoneCode(user.phone_code || '+977');
      setProfilePhone(user.phone || '');
      setProfileCountry(user.country || 'Nepal');
      setProfileAvatar(user.avatar_url || '');
    }
    if (settings?.ai_preferences_json) {
      try {
        const parsed = JSON.parse(settings.ai_preferences_json);
        setProviderOrder(parsed.providerOrder || providers.map((p) => p.id));
        setDisabledProviders(parsed.disabledProviders || []);
        setAutoModePref(parsed.autoMode !== false);
        setFallbackPref(parsed.fallbackEnabled !== false);
      } catch {
        setProviderOrder(providers.map((p) => p.id));
      }
    }
  }, [settingsModalOpen, user, settings, providers]);

  useEffect(() => {
    if (!settingsModalOpen) return;
    if (settingsTab === 'memory') {
      apiFetch<Array<{ id: string; content: string; category: string }>>('/api/memory').then(setMemories).catch(() => {});
    } else if (settingsTab === 'tokens_usage') {
      apiFetch<typeof usageData>(`/api/usage?range=${usageRange}`).then(setUsageData).catch(() => {});
    } else if (settingsTab === 'refer_earn') {
      apiFetch<typeof referralsData>('/api/referrals').then(setReferralsData).catch(() => {});
    } else if (settingsTab === 'privacy_security') {
      apiFetch<typeof sessionsList>('/api/auth/sessions').then(setSessionsList).catch(() => {});
    } else if (settingsTab === 'connected_accounts') {
      apiFetch<typeof connected>('/api/connected-accounts').then(setConnected).catch(() => {});
    }
  }, [settingsModalOpen, settingsTab, usageRange, apiFetch]);

  if (!settingsModalOpen || !settings) return null;

  const navTabs: Array<{ id: SettingsTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'general', label: t.settings.general, icon: Settings },
    { id: 'ai_preferences', label: t.settings.aiPreferences, icon: Sliders },
    { id: 'memory', label: t.settings.memory, icon: Sparkles },
    { id: 'subscription', label: t.settings.subscription, icon: CreditCard },
    { id: 'tokens_usage', label: t.settings.tokensUsage, icon: Coins },
    { id: 'refer_earn', label: t.settings.referEarn, icon: Gift },
    { id: 'profile', label: t.settings.profile, icon: User },
    { id: 'privacy_security', label: t.settings.privacySecurity, icon: Lock },
    { id: 'notifications', label: t.settings.notifications, icon: Bell },
    { id: 'connected_accounts', label: t.settings.connectedAccounts, icon: Link2 },
  ];

  const notificationsObj = (() => {
    try {
      return JSON.parse(settings.notifications_json || '{}');
    } catch {
      return {};
    }
  })();

  const handleSaveAiPrefs = async () => {
    await updateSettings({
      ai_preferences_json: JSON.stringify({
        autoMode: autoModePref,
        fallbackEnabled: fallbackPref,
        providerOrder,
        disabledProviders,
      }),
    });
  };

  const moveProvider = (id: string, dir: -1 | 1) => {
    const idx = providerOrder.indexOf(id);
    if (idx === -1) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= providerOrder.length) return;
    const copy = [...providerOrder];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    setProviderOrder(copy);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    try {
      const url = await uploadProfilePicture(firebaseUser.uid, file);
      setProfileAvatar(url);
      await updateFirestoreUserProfile(firebaseUser.uid, { photoURL: url });
      toast('Profile image uploaded', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Profile image upload failed', 'error');
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (firebaseUser) {
        await updateFirestoreUserProfile(firebaseUser.uid, {
          displayName: profileName,
          photoURL: profileAvatar,
        });
      }
      await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: profileName,
          phone_code: profilePhoneCode,
          phone: profilePhone,
          country: profileCountry,
          avatar_url: profileAvatar,
        }),
      });
      await refreshAll();
      toast(t.settings.updatedToast, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update profile', 'error');
    }
  };

  const handleExportAccount = async () => {
    try {
      const data = await apiFetch('/api/export-account');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aura-ai-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Account data exported', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed', 'error');
    }
  };

  const orderedProviders = [...providers].sort((a, b) => {
    const ia = providerOrder.indexOf(a.id);
    const ib = providerOrder.indexOf(b.id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/45 backdrop-blur-[1px]">
      <div className="w-full max-w-[820px] h-[85vh] max-h-[680px] flex flex-col sm:flex-row rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl overflow-hidden">
        {/* Left Navigation Panel */}
        <div className="w-full sm:w-[220px] shrink-0 border-b sm:border-b-0 sm:border-r border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#14171D] p-3 flex flex-col">
          <div className="flex items-center justify-between px-2 py-2 mb-2">
            <span className="text-[15px] font-semibold text-[#171717] dark:text-white">{t.settings.title}</span>
            <button
              type="button"
              onClick={closeSettings}
              className="sm:hidden p-1 rounded-lg text-[#777] hover:bg-[#EAEAEA] dark:hover:bg-[#20242D]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-y-auto pb-1 sm:pb-0">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = settingsTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => openSettings(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#EAECEF] dark:bg-[#242934] text-[#171717] dark:text-white font-medium'
                      : 'text-[#666] dark:text-[#9CA3AF] hover:bg-[#F1F1F2] dark:hover:bg-[#1D212B]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Content Panel */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAEAEA] dark:border-[#262A34]">
            <div>
              <h2 className="text-[17px] font-semibold text-[#171717] dark:text-white">
                {navTabs.find((n) => n.id === settingsTab)?.label}
              </h2>
              {settingsTab === 'general' && (
                <p className="text-[12.5px] text-[#777] dark:text-[#9CA3AF] mt-0.5">{t.settings.generalSubtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={closeSettings}
              className="hidden sm:flex p-1.5 rounded-lg text-[#777] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* 1. GENERAL */}
            {settingsTab === 'general' && (
              <>
                {/* Language */}
                <div>
                  <label className="block text-[13px] font-medium text-[#171717] dark:text-white mb-2.5">
                    {t.settings.languagePrefs}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { code: 'en', native: 'English', sub: 'English' },
                      { code: 'hi', native: 'हिन्दी', sub: 'Hindi' },
                      { code: 'bn', native: 'বাংলা', sub: 'Bengali' },
                      { code: 'ne', native: 'नेपाली', sub: 'Nepali' },
                    ].map((lang) => {
                      const active = settings.language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => updateSettings({ language: lang.code as 'en' | 'hi' | 'bn' | 'ne' })}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                            active
                              ? 'border-[#347FE0] bg-[#347FE0]/[0.05]'
                              : 'border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                          }`}
                        >
                          <div>
                            <div className="text-[13.5px] font-medium text-[#171717] dark:text-white">{lang.native}</div>
                            <div className="text-[11.5px] text-[#777] dark:text-[#9CA3AF]">{lang.sub}</div>
                          </div>
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                              active ? 'bg-[#347FE0] border-[#347FE0] text-white' : 'border-[#D1D5DB]'
                            }`}
                          >
                            {active && <Check className="w-2.5 h-2.5" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Appearance */}
                <div>
                  <label className="block text-[13px] font-medium text-[#171717] dark:text-white mb-2.5">
                    {t.settings.appearance}
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'system', label: t.settings.system, icon: Monitor },
                      { id: 'light', label: t.settings.light, icon: Sun },
                      { id: 'dark', label: t.settings.dark, icon: Moon },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = settings.appearance === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => updateSettings({ appearance: item.id as 'system' | 'light' | 'dark' })}
                          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-[13px] font-medium transition-colors ${
                            active
                              ? 'bg-[#171717] text-white border-[#171717] dark:bg-white dark:text-[#171717]'
                              : 'border-[#EAEAEA] dark:border-[#262A34] text-[#555] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accent Color */}
                <div>
                  <label className="block text-[13px] font-medium text-[#171717] dark:text-white mb-2.5">
                    {t.settings.accentColor}
                  </label>
                  <div className="flex items-center gap-3 flex-wrap">
                    {ACCENTS.map((a) => {
                      const active = settings.accent_color.toLowerCase() === a.color.toLowerCase();
                      return (
                        <button
                          key={a.color}
                          type="button"
                          title={a.name}
                          onClick={() => updateSettings({ accent_color: a.color })}
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform ${
                            active ? 'ring-2 ring-offset-2 ring-[#171717] dark:ring-white scale-105' : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: a.color }}
                        >
                          {active && <Check className="w-4 h-4 text-white" />}
                        </button>
                      );
                    })}
                    <label className="flex items-center gap-1.5 text-[12px] text-[#777] cursor-pointer ml-2">
                      <input
                        type="color"
                        value={settings.accent_color}
                        onChange={(e) => updateSettings({ accent_color: e.target.value })}
                        className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <span>Custom</span>
                    </label>
                  </div>
                </div>

                {/* Font */}
                <div>
                  <label className="block text-[13px] font-medium text-[#171717] dark:text-white mb-2.5">
                    {t.settings.font}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {FONTS.map((f) => {
                      const active = settings.font_family === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => updateSettings({ font_family: f.id })}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                            active
                              ? 'border-[#347FE0] bg-[#347FE0]/[0.05]'
                              : 'border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                          }`}
                        >
                          <div>
                            <div className="text-[13px] font-semibold text-[#171717] dark:text-white">{f.label}</div>
                            <div className="text-[11.5px] text-[#777] dark:text-[#9CA3AF]">{f.preview}</div>
                          </div>
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                              active ? 'bg-[#347FE0] border-[#347FE0] text-white' : 'border-[#D1D5DB]'
                            }`}
                          >
                            {active && <Check className="w-2.5 h-2.5" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Read-aloud voice */}
                <div>
                  <label className="block text-[13px] font-medium text-[#171717] dark:text-white mb-2.5">
                    {t.settings.readAloudVoice}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['female', 'male'] as const).map((v) => {
                      const active = settings.read_aloud_voice === v;
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => updateSettings({ read_aloud_voice: v })}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-[13px] capitalize ${
                            active
                              ? 'border-[#347FE0] bg-[#347FE0]/[0.05] font-medium'
                              : 'border-[#EAEAEA] dark:border-[#262A34]'
                          }`}
                        >
                          <span>{v}</span>
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                              active ? 'bg-[#347FE0] border-[#347FE0] text-white' : 'border-[#D1D5DB]'
                            }`}
                          >
                            {active && <Check className="w-2.5 h-2.5" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Additional General Controls */}
                <div className="space-y-3 pt-2 border-t border-[#EAEAEA] dark:border-[#262A34]">
                  {[
                    { key: 'compact_sidebar' as const, label: 'Compact sidebar by default' },
                    { key: 'show_model_labels' as const, label: 'Show model & provider labels beside responses' },
                    { key: 'reduce_animation' as const, label: 'Reduce animation & motion' },
                    { key: 'enter_to_send' as const, label: 'Press Enter to send messages' },
                    { key: 'auto_save' as const, label: 'Auto-save conversations' },
                  ].map((item) => {
                    const checked = settings[item.key] === 1;
                    return (
                      <label key={item.key} className="flex items-center justify-between cursor-pointer">
                        <span className="text-[13px] text-[#333] dark:text-[#D1D5DB]">{item.label}</span>
                        <button
                          type="button"
                          onClick={() => updateSettings({ [item.key]: checked ? 0 : 1 })}
                          className={`w-10 h-5.5 rounded-full transition-colors p-0.5 ${
                            checked ? 'bg-[#16A36A]' : 'bg-[#D1D5DB] dark:bg-[#374151]'
                          }`}
                        >
                          <div
                            className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                              checked ? 'translate-x-4.5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </label>
                    );
                  })}
                </div>
              </>
            )}

            {/* 2. AI PREFERENCES */}
            {settingsTab === 'ai_preferences' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAiTab('text')}
                    className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium ${
                      aiTab === 'text' ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]' : 'bg-[#F7F7F8] dark:bg-[#20242D]'
                    }`}
                  >
                    Text Models
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiTab('image')}
                    className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium ${
                      aiTab === 'image' ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]' : 'bg-[#F7F7F8] dark:bg-[#20242D]'
                    }`}
                  >
                    Image Models
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={aiSearch}
                    onChange={(e) => setAiSearch(e.target.value)}
                    placeholder="Search providers..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13px]"
                  />
                </div>

                <div className="space-y-2">
                  {orderedProviders
                    .filter((p) => p.name.toLowerCase().includes(aiSearch.toLowerCase()))
                    .map((p, idx) => {
                      const isDisabled = disabledProviders.includes(p.id);
                      const provModels = models.filter(
                        (m) => m.provider_key === p.id && (aiTab === 'text' ? m.api_type === 'chat' : m.api_type === 'image')
                      );
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex flex-col gap-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveProvider(p.id, -1)}
                                className="text-[#888] hover:text-[#171717] disabled:opacity-30"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === orderedProviders.length - 1}
                                onClick={() => moveProvider(p.id, 1)}
                                className="text-[#888] hover:text-[#171717] disabled:opacity-30"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                            <ProviderLogo providerKey={p.id} size={22} />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-medium text-[#171717] dark:text-white truncate">{p.name}</div>
                              <div className="text-[11.5px] text-[#777]">
                                {provModels.some((m) => m.enabled) ? 'Active free endpoint' : 'Locked / requires key'}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setDisabledProviders((prev) =>
                                  prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                                )
                              }
                              className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${
                                !isDisabled ? 'bg-[#16A36A]' : 'bg-[#D1D5DB] dark:bg-[#374151]'
                              }`}
                            >
                              <div
                                className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                                  !isDisabled ? 'translate-x-4.5' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#EAEAEA] dark:border-[#262A34]">
                  <label className="flex items-center justify-between text-[13px]">
                    <span>Enable Auto Mode by default</span>
                    <input type="checkbox" checked={autoModePref} onChange={(e) => setAutoModePref(e.target.checked)} />
                  </label>
                  <label className="flex items-center justify-between text-[13px]">
                    <span>Allow verified free fallback when primary free model fails</span>
                    <input type="checkbox" checked={fallbackPref} onChange={(e) => setFallbackPref(e.target.checked)} />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleSaveAiPrefs}
                  className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
                >
                  Save Preferences
                </button>
              </div>
            )}

            {/* 3. MEMORY */}
            {settingsTab === 'memory' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
                  <div>
                    <div className="text-[14px] font-medium text-[#171717] dark:text-white">Enable account memory</div>
                    <div className="text-[12px] text-[#777]">Let the assistant remember important details across chats when available</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSettings({ memory_enabled: settings.memory_enabled === 1 ? 0 : 1 })}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${
                      settings.memory_enabled === 1 ? 'bg-[#16A36A]' : 'bg-[#D1D5DB] dark:bg-[#374151]'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                        settings.memory_enabled === 1 ? 'translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newMemory.trim()) return;
                    const created = await apiFetch<{ id: string; content: string; category: string }>('/api/memory', {
                      method: 'POST',
                      body: JSON.stringify({ content: newMemory.trim() }),
                    });
                    setMemories((prev) => [created, ...prev]);
                    setNewMemory('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={newMemory}
                    onChange={(e) => setNewMemory(e.target.value)}
                    placeholder="Add a preference or context to remember..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13px]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </form>

                <div className="space-y-2">
                  {memories.length === 0 ? (
                    <div className="text-[13px] text-[#777] py-4 text-center">No saved memory items yet.</div>
                  ) : (
                    memories.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px]"
                      >
                        <span>{m.content}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/api/memory/${m.id}`, { method: 'DELETE' });
                            setMemories((prev) => prev.filter((x) => x.id !== m.id));
                          }}
                          className="text-[#DE5264] hover:opacity-80 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-3 border-t border-[#EAEAEA] dark:border-[#262A34]">
                  <button
                    type="button"
                    onClick={async () => {
                      if (firebaseUser) {
                        for (const c of conversations) {
                          await deleteFirestoreConversation(firebaseUser.uid, c.id).catch(() => {});
                        }
                      }
                      await apiFetch('/api/conversations', { method: 'DELETE' }).catch(() => {});
                      setActiveConversationId(null);
                      await refreshConversations();
                      toast('Conversation history cleared', 'success');
                    }}
                    className="px-4 py-2 rounded-xl border border-[#DE5264]/40 text-[#DE5264] text-[13px] font-medium hover:bg-[#DE5264]/10"
                  >
                    Clear All Conversation History
                  </button>
                </div>
              </div>
            )}

            {/* 4. SUBSCRIPTION */}
            {settingsTab === 'subscription' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
                  <div>
                    <div className="text-[12px] text-[#777]">Current Plan</div>
                    <div className="text-[18px] font-semibold text-[#171717] dark:text-white">
                      {usage?.planName || 'Free Plan'}
                    </div>
                    <div className="text-[12px] text-[#777] capitalize">
                      Status: {usage?.subscriptionStatus || 'active'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        closeSettings();
                        navigate('subscription');
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                    >
                      Manage Subscription
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeSettings();
                        navigate('pricing');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold"
                    >
                      View Plans
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] space-y-2 tabular-nums">
                  <div className="flex justify-between text-[13px]">
                    <span>{(usage?.planId || 'free') === 'free' ? 'Lifetime Free Messages' : 'Messages'}</span>
                    <span className="font-medium">
                      {usage?.messageLimit !== null && usage?.messageLimit !== undefined
                        ? `${usage?.messagesUsed ?? 0} of ${usage.messageLimit}`
                        : `${usage?.messagesUsed ?? 0} sent (configured by plan)`}
                    </span>
                  </div>
                  {usage?.messageLimit !== null && usage?.messageLimit !== undefined && (
                    <div className="h-2 rounded-full bg-[#EAEAEA] dark:bg-[#262A34] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.round(((usage?.messagesUsed ?? 0) / Math.max(1, usage.messageLimit)) * 100))}%`,
                          backgroundColor: 'var(--accent-color)',
                        }}
                      />
                    </div>
                  )}
                  <div className="flex justify-between text-[12.5px] text-[#777] pt-2">
                    <span>Provider-reported tokens consumed</span>
                    <span>
                      {usage?.tokenLimit !== null && usage?.tokenLimit !== undefined
                        ? `${(usage?.tokensUsed ?? 0).toLocaleString()} / ${usage.tokenLimit.toLocaleString()}`
                        : `${(usage?.tokensUsed ?? 0).toLocaleString()} total`}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 5. TOKENS USAGE */}
            {settingsTab === 'tokens_usage' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    {(['daily', 'weekly', 'monthly', '3month'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setUsageRange(r)}
                        className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium capitalize ${
                          usageRange === r ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]' : 'bg-[#F7F7F8] dark:bg-[#20242D]'
                        }`}
                      >
                        {r === '3month' ? '3 Months' : r}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closeSettings();
                      navigate('subscription');
                    }}
                    className="text-[12.5px] font-medium text-[#16A36A] hover:underline"
                  >
                    Full Usage Log →
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 tabular-nums">
                  <div className="p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
                    <div className="text-[12px] text-[#777]">Provider-Reported Tokens</div>
                    <div className="text-[20px] font-semibold mt-1">{(usage?.tokensUsed ?? 0).toLocaleString()}</div>
                  </div>
                  <div className="p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
                    <div className="text-[12px] text-[#777]">Remaining Pool</div>
                    <div className="text-[20px] font-semibold mt-1">
                      {usage?.tokenLimit !== null && usage?.tokenLimit !== undefined
                        ? Math.max(0, usage.tokenLimit - (usage?.tokensUsed ?? 0)).toLocaleString()
                        : 'Plan configured'}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] overflow-hidden">
                  <table className="w-full text-left text-[12.5px] tabular-nums">
                    <thead className="bg-[#F7F7F8] dark:bg-[#20242D] text-[#666]">
                      <tr>
                        <th className="px-3.5 py-2.5">Model</th>
                        <th className="px-3.5 py-2.5">Provider</th>
                        <th className="px-3.5 py-2.5 text-right">Requests</th>
                        <th className="px-3.5 py-2.5 text-right">Reported Tokens</th>
                        <th className="px-3.5 py-2.5 text-right">Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!usageData?.byModel?.length ? (
                        <tr>
                          <td colSpan={5} className="px-3.5 py-6 text-center text-[#777]">
                            No token usage recorded for this timeframe yet.
                          </td>
                        </tr>
                      ) : (
                        usageData.byModel.map((row, idx) => {
                          const hasReportedTokens =
                            row.tokens_in !== null && row.tokens_out !== null && (row.reported_rows === undefined || row.reported_rows > 0);
                          return (
                            <tr key={idx} className="border-t border-[#EAEAEA] dark:border-[#262A34]">
                              <td className="px-3.5 py-2 font-mono text-[12px]">{row.model_id}</td>
                              <td className="px-3.5 py-2">{row.provider}</td>
                              <td className="px-3.5 py-2 text-right">{row.requests}</td>
                              <td className="px-3.5 py-2 text-right">
                                {hasReportedTokens
                                  ? ((row.tokens_in ?? 0) + (row.tokens_out ?? 0)).toLocaleString()
                                  : 'Usage not reported'}
                              </td>
                              <td className="px-3.5 py-2 text-right">${row.total_cost.toFixed(4)}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 6. REFER & EARN */}
            {settingsTab === 'refer_earn' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] space-y-3">
                  <div className="text-[13px] font-medium">Your Referral Code</div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 rounded-lg bg-[#F7F7F8] dark:bg-[#20242D] font-mono text-[14px]">
                      {referralsData?.referralCode || user?.referral_code}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${window.location.origin}/signup?ref=${referralsData?.referralCode || user?.referral_code}`
                        );
                        toast('Referral link copied', 'success');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[12.5px] font-medium flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Link
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] tabular-nums">
                  <div className="text-[12.5px] text-[#777]">Verified Referrals</div>
                  <div className="text-[22px] font-semibold mt-1">{referralsData?.verifiedCount ?? 0}</div>
                  {referralsData?.referrals?.length ? (
                    <div className="mt-3 space-y-1.5 text-[12.5px]">
                      {referralsData.referrals.map((r) => (
                        <div key={r.id} className="flex justify-between py-1 border-t border-[#EAEAEA] dark:border-[#262A34]">
                          <span>{r.referred_email}</span>
                          <span className="capitalize text-[#16A36A]">{r.status} (+{r.reward_tokens.toLocaleString()} tokens)</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12.5px] text-[#777] mt-2">
                      Share your referral link. Verified signups appear here automatically.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* 7. PROFILE */}
            {settingsTab === 'profile' && (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="flex items-center gap-4">
                  {profileAvatar ? (
                    <img src={profileAvatar} alt="Avatar" className="w-14 h-14 rounded-full object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#6D28D9] text-white text-xl font-semibold flex items-center justify-center">
                      {profileName.charAt(0).toUpperCase() || 'V'}
                    </div>
                  )}
                  <label className="px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium cursor-pointer hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]">
                    Upload Picture
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium mb-1">Full name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-medium mb-1">Phone</label>
                  <div className="flex gap-2">
                    <select
                      value={profilePhoneCode}
                      onChange={(e) => setProfilePhoneCode(e.target.value)}
                      className="px-3 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13px]"
                    >
                      <option value="+977">NP +977</option>
                      <option value="+91">IN +91</option>
                      <option value="+880">BD +880</option>
                      <option value="+1">US +1</option>
                      <option value="+44">UK +44</option>
                    </select>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12.5px] font-medium mb-1">Email</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#F1F1F2] dark:bg-[#1B1F27] text-[13.5px] text-[#777]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-medium mb-1">Country</label>
                    <input
                      type="text"
                      value={profileCountry}
                      onChange={(e) => setProfileCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                    />
                  </div>
                </div>

                <div className="text-[12px] text-[#777]">
                  Member since: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#8254E8] text-white text-[13.5px] font-medium hover:opacity-95"
                >
                  Update profile
                </button>
              </form>
            )}

            {/* 8. PRIVACY & SECURITY */}
            {settingsTab === 'privacy_security' && (
              <div className="space-y-5">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!firebaseUser) return;
                    if (newPw.length < 8 || !/[A-Za-z]/.test(newPw) || !/[0-9]/.test(newPw)) {
                      toast('Password must be at least 8 characters with letters and numbers.', 'error');
                      return;
                    }
                    try {
                      await updatePassword(firebaseUser, newPw);
                      setCurrentPw('');
                      setNewPw('');
                      toast('Password updated', 'success');
                    } catch (err) {
                      const code = (err as { code?: string }).code || '';
                      if (code === 'auth/requires-recent-login' && firebaseUser.email) {
                        await sendPasswordResetEmail(auth, firebaseUser.email).catch(() => {});
                        toast('For security, a password reset link was sent to your email.', 'info');
                      } else {
                        toast(mapFirebaseAuthError(err), 'error');
                      }
                    }
                  }}
                  className="space-y-2.5 p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]"
                >
                  <div className="text-[13.5px] font-medium">Change / Set Password</div>
                  <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder="Current password (optional)"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13px]"
                  />
                  <input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="New password (min 8 chars, letters + numbers)"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13px]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[12.5px] font-medium"
                  >
                    Update Password
                  </button>
                </form>

                <div className="p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-medium">Active Sessions</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch('/api/auth/logout-others', { method: 'POST' });
                        const updated = await apiFetch<typeof sessionsList>('/api/auth/sessions');
                        setSessionsList(updated);
                        toast('Signed out of other devices', 'success');
                      }}
                      className="text-[12px] text-[#347FE0] font-medium"
                    >
                      Sign out other devices
                    </button>
                  </div>
                  {sessionsList.map((s) => (
                    <div key={s.id} className="text-[12px] text-[#666] dark:text-[#9CA3AF] flex justify-between py-1 border-t border-[#EAEAEA] dark:border-[#262A34]">
                      <span className="truncate max-w-[260px]">{s.deviceInfo}</span>
                      <span>{s.current ? 'Current session' : new Date(s.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportAccount}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium"
                  >
                    <Download className="w-4 h-4" /> Export Account Data
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!firebaseUser) return;
                      try {
                        await deleteUserFirestoreData(firebaseUser.uid);
                        await apiFetch('/api/account', { method: 'DELETE' }).catch(() => {});
                        await deleteUser(firebaseUser);
                        closeSettings();
                        toast('Account deleted', 'success');
                        navigate('landing');
                      } catch (err) {
                        const code = (err as { code?: string }).code || '';
                        if (code === 'auth/requires-recent-login') {
                          toast('Please re-authenticate before deleting your account.', 'error');
                        } else {
                          toast(mapFirebaseAuthError(err), 'error');
                        }
                      }
                    }}
                    className="px-4 py-2 rounded-xl border border-[#DE5264]/40 text-[#DE5264] text-[13px] font-medium"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            )}

            {/* 9. NOTIFICATIONS */}
            {settingsTab === 'notifications' && (
              <div className="space-y-3">
                {[
                  { key: 'email', label: 'Email notifications' },
                  { key: 'updates', label: 'Product updates & model launches' },
                  { key: 'usage', label: 'Usage & quota alerts' },
                  { key: 'generations', label: 'Generation completed alerts' },
                  { key: 'subscription', label: 'Subscription & billing notices' },
                ].map((n) => {
                  const val = notificationsObj[n.key] !== false;
                  return (
                    <label
                      key={n.key}
                      className="flex items-center justify-between p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] cursor-pointer"
                    >
                      <span className="text-[13.5px]">{n.label}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettings({
                            notifications_json: JSON.stringify({ ...notificationsObj, [n.key]: !val }),
                          })
                        }
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${
                          val ? 'bg-[#16A36A]' : 'bg-[#D1D5DB] dark:bg-[#374151]'
                        }`}
                      >
                        <div
                          className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                            val ? 'translate-x-4.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </label>
                  );
                })}
              </div>
            )}

            {/* 10. CONNECTED ACCOUNTS */}
            {settingsTab === 'connected_accounts' && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] text-[#666] dark:text-[#9CA3AF]">
                  OAuth integrations (Google Workspace, GitHub) appear here when OAuth credentials are configured on the server. AURA AI never requests or stores third-party passwords.
                </div>
                {connected.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]"
                  >
                    <div>
                      <div className="text-[13.5px] font-medium">{acc.provider}</div>
                      <div className="text-[12px] text-[#777]">{acc.account_label}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/connected-accounts/${acc.id}`, { method: 'DELETE' });
                        setConnected((prev) => prev.filter((x) => x.id !== acc.id));
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#EAEAEA] text-[12px] text-[#DE5264]"
                    >
                      Disconnect
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
