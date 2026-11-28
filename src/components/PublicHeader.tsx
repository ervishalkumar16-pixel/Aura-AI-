import { Menu, X } from 'lucide-react';
import React, { useState } from 'react';
import { useAura } from '../context/AuraContext';
import type { PageId } from '../types/aura';

export function PublicHeader({ currentPage }: { currentPage?: PageId }) {
  const { firebaseUser, navigate } = useAura();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleSectionOrPage = (sectionId: string, pageTarget?: PageId) => {
    setMobileNavOpen(false);
    if (pageTarget) {
      navigate(pageTarget);
      return;
    }
    if (currentPage === 'landing') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('landing');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0F1115]/95 backdrop-blur border-b border-[#EAEAEA] dark:border-[#262A34]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => navigate(firebaseUser ? 'newchat' : 'landing')}
          className="flex items-center gap-2.5 shrink-0"
        >
          <img
            src="/assets/aistudio/AuraAI_a29c2793.png"
            alt="AURA AI"
            className="w-8 h-8 object-contain shrink-0"
          />
          <span className="text-[16px] font-bold tracking-tight whitespace-nowrap shrink-0 text-[#171717] dark:text-white">
            AURA AI
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#555] dark:text-[#9CA3AF]">
          <button
            type="button"
            onClick={() => handleSectionOrPage('models')}
            className="hover:text-[#171717] dark:hover:text-white whitespace-nowrap shrink-0"
          >
            Models
          </button>
          <button
            type="button"
            onClick={() => handleSectionOrPage('features')}
            className="hover:text-[#171717] dark:hover:text-white whitespace-nowrap shrink-0"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleSectionOrPage('pricing', 'pricing')}
            className={`whitespace-nowrap shrink-0 ${
              currentPage === 'pricing'
                ? 'text-[#171717] dark:text-white font-semibold'
                : 'hover:text-[#171717] dark:hover:text-white'
            }`}
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => handleSectionOrPage('faqs')}
            className="hover:text-[#171717] dark:hover:text-white whitespace-nowrap shrink-0"
          >
            FAQs
          </button>
          <button
            type="button"
            onClick={() => handleSectionOrPage('about', 'about')}
            className={`whitespace-nowrap shrink-0 ${
              currentPage === 'about'
                ? 'text-[#171717] dark:text-white font-semibold'
                : 'hover:text-[#171717] dark:hover:text-white'
            }`}
          >
            About
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          {firebaseUser ? (
            <>
              <button
                type="button"
                onClick={() => navigate('subscription')}
                className="px-3.5 py-2 rounded-lg text-[13.5px] font-medium text-[#171717] dark:text-white hover:bg-[#F7F7F8] dark:hover:bg-[#1C2029] transition-colors whitespace-nowrap shrink-0"
              >
                Subscription
              </button>
              <button
                type="button"
                onClick={() => navigate('newchat')}
                className="px-4 py-2 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Open Workspace
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-4 py-2 rounded-lg text-[13.5px] font-medium text-[#171717] dark:text-white hover:bg-[#F7F7F8] dark:hover:bg-[#1C2029] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="px-4 py-2 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg text-[#444] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#1C2029]"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileNavOpen && (
        <div className="md:hidden border-t border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] px-4 py-4 space-y-2">
          {[
            { label: 'Models', action: () => handleSectionOrPage('models') },
            { label: 'Features', action: () => handleSectionOrPage('features') },
            { label: 'Pricing', action: () => handleSectionOrPage('pricing', 'pricing') },
            { label: 'FAQs', action: () => handleSectionOrPage('faqs') },
            { label: 'About', action: () => handleSectionOrPage('about', 'about') },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="block w-full text-left px-3 py-2 rounded-lg text-[14px] font-medium text-[#444] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#171A21]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 flex gap-2">
            {firebaseUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    navigate('subscription');
                  }}
                  className="flex-1 py-2.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[13.5px] font-medium"
                >
                  Subscription
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    navigate('newchat');
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold"
                >
                  Open Workspace
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    navigate('login');
                  }}
                  className="flex-1 py-2.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[13.5px] font-medium"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    navigate('signup');
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
