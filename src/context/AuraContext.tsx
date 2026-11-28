import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { TRANSLATIONS, type LanguageCode, type TranslationBundle } from '../i18n/translations';
import { auth } from '../lib/firebase';
import {
  ensureFirestoreUserProfile,
  subscribeConversations,
  subscribeUserProfile,
  updateFirestoreUserProfile,
  type FirestoreUserProfile,
} from '../services/firestoreService';
import type {
  AIModelItem,
  BudgetStatus,
  ConversationItem,
  CustomExpertItem,
  LibraryItem,
  PageId,
  ProjectItem,
  ProviderItem,
  SettingsTabId,
  SubscriptionPlanItem,
  UsageSummary,
  UserProfile,
  UserSettings,
} from '../types/aura';

interface ToastItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

interface AuraContextValue {
  loading: boolean;
  firebaseUser: FirebaseUser | null;
  firestoreProfile: FirestoreUserProfile | null;
  user: UserProfile | null;
  settings: UserSettings | null;
  usage: UsageSummary | null;
  setUsage: React.Dispatch<React.SetStateAction<UsageSummary | null>>;
  budget: BudgetStatus | null;
  models: AIModelItem[];
  providers: ProviderItem[];
  plans: SubscriptionPlanItem[];
  conversations: ConversationItem[];
  projects: ProjectItem[];
  library: LibraryItem[];
  customExperts: CustomExpertItem[];

  activePage: PageId;
  navigate: (page: PageId, opts?: { search?: string; hash?: string }) => void;
  navigateToCheckout: (planId: string, billing?: 'monthly' | 'yearly') => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;

  selectedModelId: string;
  setSelectedModelId: (id: string) => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  activeExpert: { id: string; name: string; instructions: string; modelId?: string } | null;
  setActiveExpert: (e: { id: string; name: string; instructions: string; modelId?: string } | null) => void;
  draftPrompt: string;
  setDraftPrompt: (p: string) => void;

  modelModalOpen: boolean;
  setModelModalOpen: (v: boolean) => void;
  settingsModalOpen: boolean;
  settingsTab: SettingsTabId;
  openSettings: (tab?: SettingsTabId) => void;
  closeSettings: () => void;
  pricingModalOpen: boolean;
  setPricingModalOpen: (v: boolean) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (v: boolean) => void;
  infoModalPage: 'help' | 'privacy' | 'terms' | null;
  setInfoModalPage: (p: 'help' | 'privacy' | 'terms' | null) => void;

  t: TranslationBundle;
  toast: (message: string, type?: 'info' | 'success' | 'error') => void;
  toasts: ToastItem[];

  firestorePermissionError: boolean;
  setFirestorePermissionError: (v: boolean) => void;
  retryFirestoreSetup: () => Promise<boolean>;

  getAuthHeaders: () => Promise<Record<string, string>>;
  refreshAll: () => Promise<void>;
  refreshModels: () => Promise<void>;
  refreshPlans: () => Promise<void>;
  refreshConversations: () => Promise<void>;
  refreshProjects: () => Promise<void>;
  refreshLibrary: () => Promise<void>;
  refreshCustomExperts: () => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  apiFetch: <T = unknown>(url: string, init?: RequestInit) => Promise<T>;
  logout: () => Promise<void>;
}

const AuraContext = createContext<AuraContextValue | null>(null);

const FONT_MAP: Record<string, string> = {
  'Google Sans Flex': "'Plus Jakarta Sans', 'Google Sans Flex', system-ui, sans-serif",
  Figtree: "'Figtree', system-ui, sans-serif",
  Geist: "'Plus Jakarta Sans', system-ui, sans-serif",
  'Instrument Sans': "'Instrument Sans', system-ui, sans-serif",
  'JetBrains Mono': "'JetBrains Mono', monospace",
  'IBM Plex Sans': "'IBM Plex Sans', system-ui, sans-serif",
  'Source Serif': "'Source Serif 4', Georgia, serif",
  System: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

const PUBLIC_PAGES = new Set<PageId>([
  'landing',
  'about',
  'pricing',
  'checkout',
  'login',
  'signup',
  'forgot-password',
  'privacy',
  'terms',
]);
const AUTH_ONLY_REDIRECT_PAGES = new Set<PageId>(['landing', 'login', 'signup']);

function parsePathToPage(pathname: string): PageId {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean || clean === 'dashboard.html' || clean === 'index.html' || clean === 'dashboard') {
    return 'landing';
  }
  if (clean === 'about.html' || clean === 'about') {
    return 'about';
  }
  if (clean === 'pricing.html' || clean === 'pricing') {
    return 'pricing';
  }
  if (clean === 'checkout.html' || clean === 'checkout') {
    return 'checkout';
  }
  if (clean === 'subscription.html' || clean === 'subscription') {
    return 'subscription';
  }
  if (clean === 'admin.html' || clean === 'admin') {
    return 'admin';
  }
  if (clean === 'login.html' || clean === 'login' || clean === 'signin' || clean === 'signin.html') {
    return 'login';
  }
  if (clean === 'signup.html' || clean === 'signup') {
    return 'signup';
  }
  if (clean === 'forgot-password.html' || clean === 'forgot-password') {
    return 'forgot-password';
  }
  if (clean === 'verify-email.html' || clean === 'verify-email') {
    return 'verify-email';
  }
  if (clean === 'privacy.html' || clean === 'privacy') {
    return 'privacy';
  }
  if (clean === 'terms.html' || clean === 'terms') {
    return 'terms';
  }
  if (clean === 'chat.html' || clean === 'chat' || clean === 'newchat') {
    return 'newchat';
  }
  if (clean === 'profile.html' || clean === 'profile') {
    return 'profile';
  }
  if (clean === 'settings.html' || clean === 'settings') {
    return 'settings';
  }
  if (clean === 'history.html' || clean === 'history') {
    return 'history';
  }
  const workspacePages: PageId[] = [
    'imagestudio',
    'videostudio',
    'slides',
    'websites',
    'experts',
    'projects',
    'library',
    'compare',
    'admin',
  ];
  if (workspacePages.includes(clean as PageId)) {
    return clean as PageId;
  }
  return 'landing';
}

function pageToPath(page: PageId): string {
  switch (page) {
    case 'landing':
      return '/dashboard.html';
    case 'about':
      return '/about.html';
    case 'pricing':
      return '/pricing.html';
    case 'checkout':
      return '/checkout.html';
    case 'subscription':
      return '/subscription.html';
    case 'admin':
      return '/admin.html';
    case 'login':
      return '/login.html';
    case 'signup':
      return '/signup.html';
    case 'forgot-password':
      return '/forgot-password.html';
    case 'verify-email':
      return '/verify-email.html';
    case 'privacy':
      return '/privacy.html';
    case 'terms':
      return '/terms.html';
    case 'newchat':
      return '/chat.html';
    case 'profile':
      return '/profile.html';
    case 'settings':
      return '/settings.html';
    case 'history':
      return '/history.html';
    default:
      return `/${page}`;
  }
}

export function AuraProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firestoreProfile, setFirestoreProfile] = useState<FirestoreUserProfile | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [budget, setBudget] = useState<BudgetStatus | null>(null);
  const [models, setModels] = useState<AIModelItem[]>([]);
  const [providers, setProviders] = useState<ProviderItem[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [customExperts, setCustomExperts] = useState<CustomExpertItem[]>([]);

  const [activePage, setActivePage] = useState<PageId>(() => parsePathToPage(window.location.pathname));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedModelId, setSelectedModelId] = useState<string>('auto');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeExpert, setActiveExpert] = useState<{
    id: string;
    name: string;
    instructions: string;
    modelId?: string;
  } | null>(null);
  const [draftPrompt, setDraftPrompt] = useState('');

  const [modelModalOpen, setModelModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTabId>('general');
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [infoModalPage, setInfoModalPage] = useState<'help' | 'privacy' | 'terms' | null>(null);
  const [firestorePermissionError, setFirestorePermissionError] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const activePageRef = useRef<PageId>(activePage);
  activePageRef.current = activePage;
  const unsubProfileRef = useRef<(() => void) | null>(null);
  const unsubConvsRef = useRef<(() => void) | null>(null);

  const toast = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 3600);
  }, []);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'XMLHttpRequest',
    };
    const current = auth.currentUser;
    if (current) {
      try {
        const token = await current.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      } catch {
        // ignore if token unavailable
      }
    }
    return headers;
  }, []);

  const apiFetch = useCallback(
    async <T = unknown,>(url: string, init?: RequestInit): Promise<T> => {
      const baseHeaders = await getAuthHeaders();
      const headers = new Headers(init?.headers || {});
      Object.entries(baseHeaders).forEach(([k, v]) => {
        if (!headers.has(k)) headers.set(k, v);
      });
      if (init?.body && !headers.has('Content-Type') && !(init.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...init, headers, credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error((data as { error?: string }).error || `Request failed (${res.status})`) as Error & {
          status?: number;
          code?: string;
          payload?: unknown;
        };
        err.status = res.status;
        err.code = (data as { code?: string }).code;
        err.payload = data;
        throw err;
      }
      return data as T;
    },
    [getAuthHeaders]
  );

  const navigate = useCallback((page: PageId, opts?: { search?: string; hash?: string }) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    const targetPath = `${pageToPath(page)}${opts?.search || ''}${opts?.hash || ''}`;
    const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (currentFull !== targetPath) {
      window.history.pushState({ page }, '', targetPath);
    }
    if (page === 'settings') {
      setSettingsTab('general');
      setSettingsModalOpen(true);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToCheckout = useCallback(
    (planId: string, billing: 'monthly' | 'yearly' = 'monthly') => {
      const params = new URLSearchParams({ plan: planId, billing });
      navigate('checkout', { search: `?${params.toString()}` });
    },
    [navigate]
  );

  useEffect(() => {
    const onPop = () => setActivePage(parsePathToPage(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const refreshModels = useCallback(async () => {
    const data = await apiFetch<{ budget: BudgetStatus; providers: ProviderItem[]; models: AIModelItem[] }>('/api/models');
    setBudget(data.budget);
    setProviders(data.providers);
    setModels(data.models);
  }, [apiFetch]);

  const refreshPlans = useCallback(async () => {
    const plansData = await apiFetch<SubscriptionPlanItem[]>('/api/subscription/plans');
    setPlans(plansData);
  }, [apiFetch]);

  const refreshConversations = useCallback(async () => {
    // Firestore onSnapshot listener keeps conversations synchronized in real time
  }, []);

  const refreshProjects = useCallback(async () => {
    if (!auth.currentUser) {
      setProjects([]);
      return;
    }
    try {
      const rows = await apiFetch<ProjectItem[]>('/api/projects');
      setProjects(rows);
    } catch {
      setProjects([]);
    }
  }, [apiFetch]);

  const refreshLibrary = useCallback(async () => {
    if (!auth.currentUser) {
      setLibrary([]);
      return;
    }
    try {
      const rows = await apiFetch<LibraryItem[]>('/api/library');
      setLibrary(rows);
    } catch {
      setLibrary([]);
    }
  }, [apiFetch]);

  const refreshCustomExperts = useCallback(async () => {
    if (!auth.currentUser) {
      setCustomExperts([]);
      return;
    }
    try {
      const rows = await apiFetch<CustomExpertItem[]>('/api/experts');
      setCustomExperts(rows);
    } catch {
      setCustomExperts([]);
    }
  }, [apiFetch]);

  const syncBackendForUser = useCallback(
    async (fbUser: FirebaseUser | null) => {
      try {
        const [modelsData, plansData] = await Promise.all([
          apiFetch<{ budget: BudgetStatus; providers: ProviderItem[]; models: AIModelItem[] }>('/api/models'),
          apiFetch<SubscriptionPlanItem[]>('/api/subscription/plans'),
        ]);
        setBudget(modelsData.budget);
        setProviders(modelsData.providers);
        setModels(modelsData.models);
        setPlans(plansData);

        if (fbUser) {
          const meData = await apiFetch<{
            user: UserProfile | null;
            settings: UserSettings | null;
            usage: UsageSummary | null;
          }>('/api/auth/me');

          if (meData.user) {
            setUser({
              ...meData.user,
              name: fbUser.displayName || meData.user.name,
              email: fbUser.email || meData.user.email,
              emailVerified: fbUser.emailVerified,
              avatar_url: fbUser.photoURL || meData.user.avatar_url,
            });
          }
          if (meData.settings) {
            setSettings(meData.settings);
            setSidebarCollapsed(meData.settings.compact_sidebar === 1);
          }
          setUsage(meData.usage);

          await Promise.all([refreshProjects(), refreshLibrary(), refreshCustomExperts()]);
        } else {
          setUser(null);
          setSettings(null);
          setUsage(null);
          setProjects([]);
          setLibrary([]);
          setCustomExperts([]);
        }
      } catch (err) {
        console.error('Failed syncing workspace:', err);
      }
    },
    [apiFetch, refreshProjects, refreshLibrary, refreshCustomExperts]
  );

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      await syncBackendForUser(auth.currentUser);
    } finally {
      setLoading(false);
    }
  }, [syncBackendForUser]);

  const attachFirestoreForUser = useCallback(
    async (fbUser: FirebaseUser): Promise<boolean> => {
      unsubProfileRef.current?.();
      unsubConvsRef.current?.();
      unsubProfileRef.current = null;
      unsubConvsRef.current = null;

      try {
        const ensured = await ensureFirestoreUserProfile(fbUser);
        setFirestoreProfile(ensured);
        setFirestorePermissionError(false);

        if ((ensured.freeMessagesUsed || 0) > 0 || (ensured.tokensUsed || 0) > 0) {
          apiFetch<{ usage: UsageSummary }>('/api/usage/reconcile', {
            method: 'POST',
            body: JSON.stringify({
              freeMessagesUsed: ensured.freeMessagesUsed || 0,
              tokensUsed: ensured.tokensUsed || 0,
            }),
          })
            .then((r) => {
              if (r?.usage) setUsage(r.usage);
            })
            .catch(() => {});
        }

        unsubProfileRef.current = subscribeUserProfile(fbUser.uid, (prof) => {
          if (!prof) return;
          setFirestoreProfile(prof);
          setFirestorePermissionError(false);
          setUser((prev) => ({
            id: fbUser.uid,
            name: prof.displayName || fbUser.displayName || prev?.name || 'AURA User',
            email: prof.email || fbUser.email || prev?.email || '',
            emailVerified: fbUser.emailVerified,
            role: prev?.role || (fbUser.email === 'codewithsmile8045@gmail.com' && fbUser.emailVerified ? 'admin' : 'user'),
            status: prof.accountStatus || 'active',
            phone_code: prev?.phone_code || '+977',
            phone: prev?.phone || '',
            country: prev?.country || 'Nepal',
            avatar_url: prof.photoURL || fbUser.photoURL || '',
            plan: prof.currentPlan || prof.subscriptionPlan || 'free',
            subscription_status: prof.subscriptionStatus || prev?.subscription_status || 'free',
            free_messages_allowed: prof.freeMessagesAllowed ?? prev?.free_messages_allowed ?? 15,
            free_messages_used: prof.freeMessagesUsed ?? prev?.free_messages_used ?? 0,
            referral_code: prev?.referral_code || 'AURA-USER',
            created_at: prev?.created_at || new Date().toISOString(),
          }));
          setSelectedModelId(prof.preferredModel || 'auto');
          setSettings((prev) =>
            prev
              ? {
                  ...prev,
                  appearance: prof.theme || prev.appearance,
                  language: prof.language || prev.language,
                  default_chat_model: prof.preferredModel || prev.default_chat_model,
                }
              : null
          );
        });

        unsubConvsRef.current = subscribeConversations(fbUser.uid, (items) => {
          setConversations(items);
        });
        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
          setFirestorePermissionError(true);
        } else {
          console.error('Firestore profile setup error:', err);
        }
        return false;
      }
    },
    [apiFetch]
  );

  const retryFirestoreSetup = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    const ok = await attachFirestoreForUser(auth.currentUser);
    if (ok) {
      toast('Connected to Cloud Firestore successfully!', 'success');
    } else {
      toast('Still blocked by Firestore rules — ensure rules are published in aura-ai-b4879.', 'error');
    }
    return ok;
  }, [attachFirestoreForUser, toast]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        await attachFirestoreForUser(fbUser);
        await syncBackendForUser(fbUser);

        if (AUTH_ONLY_REDIRECT_PAGES.has(activePageRef.current)) {
          navigate('newchat');
        }
      } else {
        unsubProfileRef.current?.();
        unsubConvsRef.current?.();
        unsubProfileRef.current = null;
        unsubConvsRef.current = null;
        setFirestoreProfile(null);
        setFirestorePermissionError(false);
        setConversations([]);
        await syncBackendForUser(null);

        if (!PUBLIC_PAGES.has(activePageRef.current)) {
          navigate('login');
        }
      }

      setLoading(false);
    });

    return () => {
      unsubAuth();
      unsubProfileRef.current?.();
      unsubConvsRef.current?.();
    };
  }, [attachFirestoreForUser, syncBackendForUser, navigate]);

  const handleSelectModelId = useCallback((id: string) => {
    setSelectedModelId(id);
    if (auth.currentUser) {
      updateFirestoreUserProfile(auth.currentUser.uid, { preferredModel: id }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const appearance = firestoreProfile?.theme || settings?.appearance || 'light';
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const isDark = appearance === 'dark' || (appearance === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);

    const accent = settings?.accent_color || '#16A36A';
    root.style.setProperty('--accent-color', accent);

    const fontName = settings?.font_family || 'Google Sans Flex';
    root.style.setProperty('--app-font', FONT_MAP[fontName] || FONT_MAP['Google Sans Flex']);

    root.classList.toggle('reduce-motion', settings?.reduce_animation === 1);
  }, [settings, firestoreProfile]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && auth.currentUser) {
        e.preventDefault();
        setSearchModalOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const langCode: LanguageCode =
    (firestoreProfile?.language as LanguageCode) || (settings?.language as LanguageCode) || 'en';
  const t = TRANSLATIONS[langCode] || TRANSLATIONS.en;

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
      try {
        const fsPatch: Partial<Pick<FirestoreUserProfile, 'theme' | 'language' | 'preferredModel'>> = {};
        if (patch.appearance) fsPatch.theme = patch.appearance;
        if (patch.language) fsPatch.language = patch.language;
        if (patch.default_chat_model) fsPatch.preferredModel = patch.default_chat_model;
        if (auth.currentUser && Object.keys(fsPatch).length > 0) {
          await updateFirestoreUserProfile(auth.currentUser.uid, fsPatch);
        }

        const updated = await apiFetch<UserSettings>('/api/settings', {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        setSettings(updated);
        if (patch.compact_sidebar !== undefined) {
          setSidebarCollapsed(updated.compact_sidebar === 1);
        }
        toast(TRANSLATIONS[(updated.language as LanguageCode) || 'en'].settings.updatedToast, 'success');
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Failed to save setting', 'error');
      }
    },
    [apiFetch, toast]
  );

  const openSettings = useCallback((tab: SettingsTabId = 'general') => {
    setSettingsTab(tab);
    setSettingsModalOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsModalOpen(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore network error on backend logout
    }
    setFirebaseUser(null);
    setFirestoreProfile(null);
    setUser(null);
    setSettings(null);
    setUsage(null);
    setConversations([]);
    setProjects([]);
    setLibrary([]);
    setCustomExperts([]);
    setActiveConversationId(null);
    navigate('landing');
  }, [navigate]);

  return (
    <AuraContext.Provider
      value={{
        loading,
        firebaseUser,
        firestoreProfile,
        user,
        settings,
        usage,
        setUsage,
        budget,
        models,
        providers,
        plans,
        conversations,
        projects,
        library,
        customExperts,
        activePage,
        navigate,
        navigateToCheckout,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        selectedModelId,
        setSelectedModelId: handleSelectModelId,
        activeConversationId,
        setActiveConversationId,
        activeProjectId,
        setActiveProjectId,
        activeExpert,
        setActiveExpert,
        draftPrompt,
        setDraftPrompt,
        modelModalOpen,
        setModelModalOpen,
        settingsModalOpen,
        settingsTab,
        openSettings,
        closeSettings,
        pricingModalOpen,
        setPricingModalOpen,
        searchModalOpen,
        setSearchModalOpen,
        infoModalPage,
        setInfoModalPage,
        firestorePermissionError,
        setFirestorePermissionError,
        retryFirestoreSetup,
        t,
        toast,
        toasts,
        getAuthHeaders,
        refreshAll,
        refreshModels,
        refreshPlans,
        refreshConversations,
        refreshProjects,
        refreshLibrary,
        refreshCustomExperts,
        updateSettings,
        apiFetch,
        logout,
      }}
    >
      {children}
    </AuraContext.Provider>
  );
}

export function useAura() {
  const ctx = useContext(AuraContext);
  if (!ctx) throw new Error('useAura must be used within AuraProvider');
  return ctx;
}
