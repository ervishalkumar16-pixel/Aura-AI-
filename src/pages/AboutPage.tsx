import { ArrowRight, Compass, Cpu, Layers, Target } from 'lucide-react';
import React from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { useAura } from '../context/AuraContext';

const FOUNDERS = [
  {
    name: 'Vishal Kumar',
    role: 'Chief Executive Officer and Co-Founder',
    initials: 'VK',
    bio: [
      'Vishal Kumar is the CEO and Co-Founder of AURA AI. He has a strong interest in programming, software development and artificial intelligence.',
      'He has worked on building multiple applications and websites, exploring how technology can make digital services more accessible and useful.',
      'His vision for AURA AI is to create an intelligent platform that brings different AI models and tools together in one convenient workspace.',
    ],
    interests: [
      'Software development',
      'Website development',
      'Mobile application development',
      'Artificial intelligence',
      'Technology innovation',
      'Product design',
    ],
  },
  {
    name: 'Pratik Jain',
    role: 'Co-Founder',
    initials: 'PJ',
    bio: [
      'Pratik Jain is the Co-Founder of AURA AI. He is interested in coding, technology and building applications for different devices.',
      'He is interested in creating software that works across mobile phones, tablets and personal computers.',
      'His contribution to AURA AI supports the shared vision of building useful, accessible and innovative AI technology.',
    ],
    interests: [
      'Programming',
      'Mobile application development',
      'Desktop application development',
      'Tablet-responsive software',
      'Technology and innovation',
      'Software development',
    ],
  },
];

export function AboutPage() {
  const { firebaseUser, navigate } = useAura();

  return (
    <div className="min-h-screen bg-white dark:bg-[#0F1115] text-[#171717] dark:text-[#F3F4F6] overflow-y-auto">
      <PublicHeader currentPage="about" />

      {/* Hero Banner */}
      <section className="aura-ambient-halo border-b border-[#EAEAEA] dark:border-[#262A34]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <p className="text-[12.5px] font-medium text-[#16A36A] tracking-wide">About AURA AI</p>
          <h1
            className="mt-3 max-w-3xl font-semibold tracking-tight leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.25rem)', textWrap: 'balance' }}
          >
            One Platform. Multiple AI Possibilities.
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] sm:text-[17px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
            Discover, compare and use intelligent AI tools in one unified workspace built for desktop, laptop, tablet, and mobile devices.
          </p>
        </div>
      </section>

      {/* Company Overview, Mission & Vision */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#16A36A]">
              <Target className="w-4 h-4" />
              <span>AURA AI Mission</span>
            </div>
            <h2 className="text-[20px] font-semibold tracking-tight">Focused on practical access</h2>
            <p className="text-[14.5px] text-[#555] dark:text-[#D1D5DB] leading-relaxed">
              To make powerful artificial intelligence easier to access through one organized platform.
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#16A36A]">
              <Compass className="w-4 h-4" />
              <span>AURA AI Vision</span>
            </div>
            <h2 className="text-[20px] font-semibold tracking-tight">Connected AI tools across every screen</h2>
            <p className="text-[14.5px] text-[#555] dark:text-[#D1D5DB] leading-relaxed">
              To build a globally accessible AI ecosystem that brings together intelligent models, creative tools and productivity features.
            </p>
          </div>
        </div>

        {/* Company Introduction & Development Journey */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#16A36A]">
            <Layers className="w-4 h-4" />
            <span>Company Development Journey</span>
          </div>
          <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-tight">
            From zero starting budget to an organized multi-model platform
          </h2>
          <p className="text-[14.5px] text-[#555] dark:text-[#D1D5DB] leading-relaxed">
            AURA AI began with an initial launch budget of NPR 0 and a clear engineering goal: organize multiple AI models, side-by-side model comparison, structured projects, and creative utilities inside a single, responsive workspace that protects personal account data.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#FAFAFB] dark:bg-[#0F1115] border border-[#EAEAEA] dark:border-[#262A34]">
              <div className="text-[13px] font-semibold">01 · Zero-Cost Architecture</div>
              <p className="mt-1 text-[13px] text-[#666] dark:text-[#9CA3AF]">
                Server-verified free model routing paired with strict cost guards and a 15-message free plan.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAFB] dark:bg-[#0F1115] border border-[#EAEAEA] dark:border-[#262A34]">
              <div className="text-[13px] font-semibold">02 · Cross-Device Workspace</div>
              <p className="mt-1 text-[13px] text-[#666] dark:text-[#9CA3AF]">
                Real-time Firestore persistence so conversations and settings stay synchronized across desktop, tablet, and phone.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAFAFB] dark:bg-[#0F1115] border border-[#EAEAEA] dark:border-[#262A34]">
              <div className="text-[13px] font-semibold">03 · Transparent Usage & Plans</div>
              <p className="mt-1 text-[13px] text-[#666] dark:text-[#9CA3AF]">
                Exact provider-reported token tracking, clear plan limits, and administrator-governed billing readiness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Founders Section — 2 Cards Side-by-Side on Desktop/Tablet, Stacked on Mobile */}
      <section className="border-y border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#12151B]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[#16A36A]">Leadership & Founders</p>
            <h2 className="mt-2 text-[26px] sm:text-[32px] font-semibold tracking-tight">
              Meet the founders of AURA AI
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FOUNDERS.map((founder) => (
              <article
                key={founder.name}
                className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[18px] font-semibold flex items-center justify-center shrink-0">
                      {founder.initials}
                    </div>
                    <div>
                      <h3 className="text-[20px] font-semibold tracking-tight">{founder.name}</h3>
                      <p className="text-[13.5px] font-medium text-[#16A36A]">{founder.role}</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[14px] text-[#555] dark:text-[#D1D5DB] leading-relaxed">
                    {founder.bio.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EAEAEA] dark:border-[#262A34] space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-[#777] dark:text-[#9CA3AF]">
                    <Cpu className="w-3.5 h-3.5 text-[#16A36A]" />
                    <span>Areas of Interest</span>
                  </div>
                  <p className="text-[13.5px] text-[#444] dark:text-[#D1D5DB] leading-relaxed">
                    {founder.interests.join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA & Footer */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#171717] dark:bg-[#171A21] text-white px-6 sm:px-10 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-tight">
              Start exploring AURA AI with 15 free messages
            </h2>
            <p className="text-[14px] text-[#D1D5DB]">
              Create an account or view plans tailored for personal and team AI workflows.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="px-5 py-2.5 rounded-xl border border-white/25 text-[14px] font-medium hover:bg-white/10 transition-colors"
            >
              View Plans
            </button>
            <button
              type="button"
              onClick={() => navigate(firebaseUser ? 'newchat' : 'signup')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#171717] text-[14px] font-semibold hover:opacity-90 transition-opacity"
            >
              <span>{firebaseUser ? 'Open Workspace' : 'Get Started Free'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
