import {
  BookOpen,
  ChevronsUpDown,
  Crown,
  Folder,
  Globe,
  HelpCircle,
  History,
  Image as ImageIcon,
  LogOut,
  MessageSquarePlus,
  PanelLeft,
  Presentation,
  Search,
  Settings,
  ShieldCheck,
  Sliders,
  User,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useAura } from '../context/AuraContext';
import type { PageId } from '../types/aura';

export function Sidebar() {
  const {
    user,
    usage,
    conversations,
    activeConversationId,
    activePage,
    navigate,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    setActiveConversationId,
    setActiveProjectId,
    setActiveExpert,
    setPricingModalOpen,
    setSearchModalOpen,
    openSettings,
    setInfoModalPage,
    logout,
    t,
  } = useAura();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const navItems: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'newchat', label: t.nav.newChat, icon: MessageSquarePlus },
    { id: 'history', label: t.sidebar.history, icon: History },
    { id: 'imagestudio', label: t.nav.imageStudio, icon: ImageIcon },
    { id: 'videostudio', label: t.nav.videoStudio, icon: Video },
    { id: 'slides', label: t.nav.slides, icon: Presentation },
    { id: 'websites', label: t.nav.websites, icon: Globe },
    { id: 'experts', label: t.nav.experts, icon: Users },
    { id: 'projects', label: t.nav.projects, icon: Folder },
    { id: 'library', label: t.nav.library, icon: BookOpen },
  ];

  const handleNavClick = (id: PageId) => {
    if (id === 'newchat') {
      setActiveConversationId(null);
      setActiveProjectId(null);
      setActiveExpert(null);
    }
    navigate(id);
  };

  const messagesUsed = usage?.messagesUsed ?? 0;
  const messageLimit = usage?.messageLimit ?? 15;
  const pct = Math.min(100, Math.round((messagesUsed / Math.max(1, messageLimit)) * 100));
  const initials = (user?.name || user?.email || 'A').charAt(0).toUpperCase();
  const recentChats = conversations.filter((c) => !c.archived).slice(0, 5);

  const sidebarBody = (
    <aside
      className={`flex flex-col h-full bg-white dark:bg-[#0F1115] border-r border-[#EAEAEA] dark:border-[#262A34] transition-all duration-200 select-none ${
        sidebarCollapsed ? 'w-[68px]' : 'w-[244px]'
      }`}
    >
      {/* Top logo + search + collapse */}
      <div className={`flex items-center ${sidebarCollapsed ? 'justify-center flex-col gap-2 py-3' : 'justify-between px-3.5 py-3.5'}`}>
        <button
          type="button"
          onClick={() => handleNavClick('newchat')}
          className="flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)]"
          title="AURA AI"
        >
          <img
            src="/assets/aistudio/AuraAI_a29c2793.png"
            alt="AURA AI"
            className="w-7 h-7 object-contain shrink-0"
          />
          {!sidebarCollapsed && (
            <span className="text-[14px] font-semibold tracking-tight text-[#171717] dark:text-white whitespace-nowrap">
              AURA AI
            </span>
          )}
        </button>

        <div className={`flex items-center ${sidebarCollapsed ? 'flex-col gap-1.5' : 'gap-1'}`}>
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            title="Search (⌘K)"
            className="p-1.5 rounded-lg text-[#666] dark:text-[#9CA3AF] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D] hover:text-[#171717] dark:hover:text-white transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:flex p-1.5 rounded-lg text-[#666] dark:text-[#9CA3AF] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D] hover:text-[#171717] dark:hover:text-white transition-colors"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            title="Close menu"
            className="md:hidden p-1.5 rounded-lg text-[#666] dark:text-[#9CA3AF] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-1 space-y-0.5" aria-label="Primary Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              title={sidebarCollapsed ? item.label : undefined}
              className={`w-full flex items-center ${
                sidebarCollapsed ? 'justify-center px-0 py-2.5' : 'gap-2.5 px-3 py-2'
              } rounded-lg text-[13.5px] transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#F1F1F2] dark:bg-[#20242D] text-[#171717] dark:text-white font-medium'
                  : 'text-[#555] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#171A21] hover:text-[#171717] dark:hover:text-white font-normal'
              }`}
            >
              <Icon className="w-[17px] h-[17px] shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}

        {!sidebarCollapsed && recentChats.length > 0 && (
          <div className="pt-4 mt-3 border-t border-[#EAEAEA] dark:border-[#262A34]">
            <div className="px-3 pb-1.5 text-[11px] font-semibold text-[#888] dark:text-[#9CA3AF] uppercase tracking-wider">
              Recent Chats
            </div>
            <div className="space-y-0.5">
              {recentChats.map((c) => {
                const isSelected = activePage === 'newchat' && activeConversationId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setActiveConversationId(c.id);
                      navigate('newchat');
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-[12.5px] truncate transition-colors ${
                      isSelected
                        ? 'bg-[#F1F1F2] dark:bg-[#20242D] text-[#171717] dark:text-white font-medium'
                        : 'text-[#666] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#171A21]'
                    }`}
                  >
                    {c.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom account & usage */}
      <div className="p-2.5 space-y-2 relative" ref={menuRef}>
        {!sidebarCollapsed ? (
          <>
            <button
              type="button"
              onClick={() => navigate('subscription')}
              className="w-full text-left rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-3 hover:border-[#D1D5DB] dark:hover:border-[#374151] transition-colors"
            >
              <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#171717] dark:text-white">
                <Crown className="w-3.5 h-3.5 text-[#777] dark:text-[#9CA3AF]" />
                <span>{usage?.planName || 'Free Plan'}</span>
              </div>
              <div className="mt-1 text-[11.5px] text-[#777] dark:text-[#9CA3AF] tabular-nums">
                {usage?.messageLimit === null
                  ? `${messagesUsed} messages sent`
                  : `${messagesUsed} out of ${messageLimit} ${t.sidebar.messagesUsed}`}
              </div>
              {usage?.messageLimit !== null && (
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#EAEAEA] dark:bg-[#262A34] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: 'var(--accent-color)' }}
                  />
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setPricingModalOpen(true)}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{t.sidebar.upgradeNow}</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setPricingModalOpen(true)}
            title={t.sidebar.upgradeNow}
            className="w-full flex items-center justify-center py-2 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] hover:opacity-90"
          >
            <Crown className="w-4 h-4" />
          </button>
        )}

        {/* Popover Account Menu */}
        {accountMenuOpen && (
          <div
            className={`absolute bottom-14 ${
              sidebarCollapsed ? 'left-16' : 'left-2.5 right-2.5'
            } w-[224px] rounded-xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-xl py-1.5 z-50`}
          >
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                navigate('profile');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <User className="w-4 h-4 text-[#666]" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                openSettings('general');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <Settings className="w-4 h-4 text-[#666]" />
              <span>{t.sidebar.settings}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                openSettings('ai_preferences');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <Sliders className="w-4 h-4 text-[#666]" />
              <span>{t.sidebar.aiPreferences}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                openSettings('refer_earn');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <UserPlus className="w-4 h-4 text-[#666]" />
              <span>{t.sidebar.referEarn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                navigate('subscription');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <Crown className="w-4 h-4 text-[#666]" />
              <span>Subscription &amp; Usage</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                navigate('pricing');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <Crown className="w-4 h-4 text-[#666]" />
              <span>View Plans</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                navigate('about');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <Users className="w-4 h-4 text-[#666]" />
              <span>About Founders</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                navigate('admin');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <ShieldCheck className="w-4 h-4 text-[#666]" />
              <span>{t.sidebar.adminConsole}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                setInfoModalPage('help');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <HelpCircle className="w-4 h-4 text-[#666]" />
              <span>{t.sidebar.howToUse}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                navigate('history');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#171717] dark:text-[#E5E7EB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <History className="w-4 h-4 text-[#666]" />
              <span>{t.sidebar.history}</span>
            </button>
            <div className="my-1 border-t border-[#EAEAEA] dark:border-[#262A34]" />
            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-[#DE5264] hover:bg-[#FFF1F2] dark:hover:bg-[#2A1519]"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.sidebar.logout}</span>
            </button>
          </div>
        )}

        {/* User profile trigger */}
        <button
          type="button"
          onClick={() => setAccountMenuOpen((v) => !v)}
          className={`w-full flex items-center ${
            sidebarCollapsed ? 'justify-center' : 'justify-between px-2'
          } py-1.5 rounded-lg hover:bg-[#F7F7F8] dark:hover:bg-[#171A21] transition-colors`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full text-white text-[13px] font-semibold flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#6D28D9' }}
              >
                {initials}
              </div>
            )}
            {!sidebarCollapsed && (
              <div className="text-left min-w-0">
                <div className="text-[13px] font-medium text-[#171717] dark:text-white truncate">
                  {user?.name || 'Vishal Kumar'}
                </div>
                <div className="text-[11px] text-[#777] dark:text-[#9CA3AF] capitalize">
                  {user?.plan || 'Free'}
                </div>
              </div>
            )}
          </div>
          {!sidebarCollapsed && <ChevronsUpDown className="w-3.5 h-3.5 text-[#888] shrink-0" />}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden md:block h-full shrink-0">{sidebarBody}</div>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
