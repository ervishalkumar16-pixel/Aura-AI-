import { CheckCircle2, Info, Menu, XCircle } from 'lucide-react';
import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InfoModal } from './components/InfoModal';
import { ModelSelectorModal } from './components/ModelSelectorModal';
import { PricingModal } from './components/PricingModal';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { AuraProvider, useAura } from './context/AuraContext';
import { AdminPage } from './pages/AdminPage';
import { AboutPage } from './pages/AboutPage';
import { AuthPages } from './pages/AuthPages';
import { CheckoutPage } from './pages/CheckoutPage';
import { ComparePage } from './pages/ComparePage';
import { ExpertsPage } from './pages/ExpertsPage';
import { HistoryPage } from './pages/HistoryPage';
import { ImageStudioPage } from './pages/ImageStudioPage';
import { LandingPage } from './pages/LandingPage';
import { LegalPages } from './pages/LegalPages';
import { LibraryPage } from './pages/LibraryPage';
import { NewChatPage } from './pages/NewChatPage';
import { PricingPage } from './pages/PricingPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SlidesPage } from './pages/SlidesPage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { VideoStudioPage } from './pages/VideoStudioPage';
import { WebsitesPage } from './pages/WebsitesPage';

function AppShell() {
  const { loading, firebaseUser, activePage, setMobileMenuOpen, toasts } = useAura();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white dark:bg-[#0F1115]">
        <div className="flex items-center gap-3">
          <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-8 h-8 object-contain" />
          <span className="text-[15px] font-medium text-[#171717] dark:text-white">Loading AURA AI...</span>
        </div>
      </div>
    );
  }

  // Public Legal Pages (accessible whether signed in or signed out)
  if (activePage === 'privacy' || activePage === 'terms') {
    return (
      <>
        <LegalPages page={activePage} />
        <ToastOverlay toasts={toasts} />
      </>
    );
  }

  // Email verification status page (accessible when checking or verifying)
  if (activePage === 'verify-email') {
    return (
      <>
        <AuthPages mode="verify-email" />
        <ToastOverlay toasts={toasts} />
      </>
    );
  }

  // Public Info, Pricing, and Checkout Routes (accessible whether signed in or signed out)
  if (activePage === 'about') {
    return (
      <>
        <AboutPage />
        <InfoModal />
        <ToastOverlay toasts={toasts} />
      </>
    );
  }

  if (activePage === 'pricing') {
    return (
      <>
        <PricingPage />
        <InfoModal />
        <ToastOverlay toasts={toasts} />
      </>
    );
  }

  if (activePage === 'checkout') {
    return (
      <>
        <CheckoutPage />
        <InfoModal />
        <ToastOverlay toasts={toasts} />
      </>
    );
  }

  // Unauthenticated Public Routes
  if (!firebaseUser) {
    if (activePage === 'login' || activePage === 'signup' || activePage === 'forgot-password') {
      return (
        <>
          <AuthPages mode={activePage} />
          <InfoModal />
          <ToastOverlay toasts={toasts} />
        </>
      );
    }

    return (
      <>
        <LandingPage />
        <InfoModal />
        <ToastOverlay toasts={toasts} />
      </>
    );
  }

  // Signed-in users hitting landing/login/signup get handled cleanly by AuraContext redirect,
  // and render the private workspace immediately
  const renderPage = () => {
    switch (activePage) {
      case 'subscription':
        return <SubscriptionPage />;
      case 'profile':
        return <ProfilePage />;
      case 'history':
        return <HistoryPage />;
      case 'imagestudio':
        return <ImageStudioPage />;
      case 'videostudio':
        return <VideoStudioPage />;
      case 'slides':
        return <SlidesPage />;
      case 'websites':
        return <WebsitesPage />;
      case 'experts':
        return <ExpertsPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'library':
        return <LibraryPage />;
      case 'compare':
        return <ComparePage />;
      case 'admin':
        return <AdminPage />;
      case 'settings':
      case 'newchat':
      default:
        return <NewChatPage />;
    }
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-white dark:bg-[#0F1115] text-[#171717] dark:text-[#F3F4F6]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Compact Mobile Drawer Header */}
        <div className="md:hidden flex items-center justify-between px-4 py-2.5 border-b border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-lg text-[#555] dark:text-[#D1D5DB] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-6 h-6 object-contain" />
            <span className="text-[14px] font-semibold">AURA AI</span>
          </div>
          <div className="w-8" />
        </div>

        <main className="flex-1 min-h-0 overflow-hidden">{renderPage()}</main>
      </div>

      {/* Global Modals */}
      <ModelSelectorModal />
      <SettingsModal />
      <PricingModal />
      <SearchModal />
      <InfoModal />
      <ToastOverlay toasts={toasts} />
    </div>
  );
}

function ToastOverlay({
  toasts,
}: {
  toasts: Array<{ id: string; message: string; type: 'info' | 'success' | 'error' }>;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-xl text-[13px] font-medium text-[#171717] dark:text-white"
        >
          {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />}
          {t.type === 'error' && <XCircle className="w-4 h-4 text-[#DE5264] shrink-0" />}
          {t.type === 'info' && <Info className="w-4 h-4 text-[#347FE0] shrink-0" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuraProvider>
        <AppShell />
      </AuraProvider>
    </ErrorBoundary>
  );
}
