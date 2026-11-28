import { ArrowLeft } from 'lucide-react';
import React from 'react';
import { useAura } from '../context/AuraContext';

export function LegalPages({ page }: { page: 'privacy' | 'terms' }) {
  const { firebaseUser, navigate } = useAura();

  return (
    <div className="min-h-screen bg-white dark:bg-[#0F1115] text-[#171717] dark:text-[#F3F4F6] overflow-y-auto">
      <header className="border-b border-[#EAEAEA] dark:border-[#262A34]">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(firebaseUser ? 'newchat' : 'landing')}
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#555] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{firebaseUser ? 'Back to Chat' : 'Back to AURA AI'}</span>
          </button>
          <div className="flex items-center gap-2">
            <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-6 h-6 object-contain" />
            <span className="text-[14px] font-semibold">AURA AI</span>
          </div>
        </div>
      </header>

      <main className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center gap-3 border-b border-[#EAEAEA] dark:border-[#262A34] pb-4">
          <button
            type="button"
            onClick={() => navigate('privacy')}
            className={`px-3.5 py-1.5 rounded-lg text-[13.5px] font-medium ${
              page === 'privacy' ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]' : 'text-[#777]'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => navigate('terms')}
            className={`px-3.5 py-1.5 rounded-lg text-[13.5px] font-medium ${
              page === 'terms' ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]' : 'text-[#777]'
            }`}
          >
            Terms & Conditions
          </button>
        </div>

        {page === 'privacy' ? (
          <article className="space-y-4 text-[14.5px] leading-relaxed text-[#444] dark:text-[#D1D5DB]">
            <h1 className="text-[28px] font-semibold text-[#171717] dark:text-white">AURA AI Privacy Policy</h1>
            <p>
              AURA AI is an AI platform co-founded by <strong>Vishal Kumar</strong> and <strong>Pratik Jain</strong>, with{' '}
              <strong>Vishal Kumar</strong> serving as CEO. We isolate each user&apos;s personal profile, preferences, conversations, and messages strictly to their authenticated Firebase User ID.
            </p>
            <h2 className="text-[18px] font-semibold text-[#171717] dark:text-white pt-2">1. Information We Collect</h2>
            <p>
              When you register or sign in with Google or Email & Password, Firebase Authentication verifies your account identity. Your profile fields (display name, email, optional photo URL, theme, language, preferred model, and plan tier) and chat threads are persisted in Cloud Firestore strictly scoped to your account.
            </p>
            <h2 className="text-[18px] font-semibold text-[#171717] dark:text-white pt-2">2. AI Processing & Zero-Cost Controls</h2>
            <p>
              Prompts sent to AI models are routed through our backend server gateway so API keys remain strictly confidential on the server. When Zero-Cost Mode is active, only verified free endpoints are called. Avoid submitting sensitive secrets, passwords, or payment credentials in AI prompts.
            </p>
            <h2 className="text-[18px] font-semibold text-[#171717] dark:text-white pt-2">3. Account Control & Deletion</h2>
            <p>
              You can rename, favourite, archive, or delete any conversation, export your account data, or permanently delete your profile and stored conversations directly from Profile or Settings.
            </p>
          </article>
        ) : (
          <article className="space-y-4 text-[14.5px] leading-relaxed text-[#444] dark:text-[#D1D5DB]">
            <h1 className="text-[28px] font-semibold text-[#171717] dark:text-white">AURA AI Terms & Conditions</h1>
            <p>
              By creating an account or accessing AURA AI, you agree to use the platform lawfully and responsibly.
            </p>
            <h2 className="text-[18px] font-semibold text-[#171717] dark:text-white pt-2">1. Accounts & Security</h2>
            <p>
              You are responsible for maintaining the confidentiality of your login credentials and only accessing data belonging to your own authenticated account.
            </p>
            <h2 className="text-[18px] font-semibold text-[#171717] dark:text-white pt-2">2. AI Model Output & Availability</h2>
            <p>
              AI responses are generated probabilistically by third-party and platform models and should be independently reviewed before critical decisions. Free endpoints may be subject to upstream rate limits or temporary demand spikes; paid features remain locked while Zero-Cost Mode is enabled.
            </p>
            <h2 className="text-[18px] font-semibold text-[#171717] dark:text-white pt-2">3. Intellectual Property & Generated Content</h2>
            <p>
              You retain responsibility for prompts you enter and content you export via Slides, Websites, Projects, or Library. Do not attempt to bypass server-side rate limits, cost guards, or Firestore access rules.
            </p>
          </article>
        )}
      </main>
    </div>
  );
}
