import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Folder,
  Globe,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Presentation,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import React, { useState } from 'react';
import { ProviderLogo } from '../components/ProviderLogo';
import { PublicHeader } from '../components/PublicHeader';
import { useAura } from '../context/AuraContext';

type PreviewTabId =
  | 'chat'
  | 'models'
  | 'image'
  | 'video'
  | 'experts'
  | 'projects'
  | 'library'
  | 'tools';

const PREVIEW_TABS: Array<{
  id: PreviewTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  prompt: string;
  highlights: string[];
}> = [
  {
    id: 'chat',
    label: 'AI Chat',
    icon: MessageSquare,
    title: 'Multi-model conversations synced across every device',
    subtitle: 'Stream answers in real time with Auto Mode routing, file attachments, voice input, and cloud-synced history.',
    prompt: 'Draft a Q3 launch roadmap for a developer analytics product.',
    highlights: ['Real-time SSE token streaming', 'Automatic Firestore conversation backup', 'Edit, regenerate, copy, and feedback'],
  },
  {
    id: 'models',
    label: 'AI Model Selection',
    icon: Sparkles,
    title: 'Choose the right model — or let Auto Router decide',
    subtitle: 'Organized across Popular, Intelligent, Latest, Free, and Paid tiers with transparent cost controls.',
    prompt: 'Compare coding vs deep reasoning benchmarks on verified free endpoints.',
    highlights: ['Live free pricing verification', 'Auto Mode zero-cost routing', 'Paid models clearly marked and locked at NPR 0'],
  },
  {
    id: 'image',
    label: 'Image Studio',
    icon: ImageIcon,
    title: 'Interactive Canvas Photo Editor & Prompt Templates',
    subtitle: 'Adjust brightness, contrast, saturation, crop, and download studio visuals or inspect prompt presets.',
    prompt: 'Sunlit architectural studio terrace with warm oak and stone textures.',
    highlights: ['Local interactive Canvas photo editor', 'Preset aspect ratios and prompt templates', 'Transparent paid API status indicator'],
  },
  {
    id: 'video',
    label: 'Video Studio',
    icon: Video,
    title: 'Director Controls & Honest Billing Awareness',
    subtitle: 'Configure duration, resolution, aspect ratio, and audio tracks before enabling paid video endpoints.',
    prompt: '5s slow tracking shot over misty Himalayan ridges at dawn, 1080p.',
    highlights: ['16:9, 9:16, and 1:1 composition framing', 'Duration and resolution presets', 'Zero-cost guard prevents surprise video charges'],
  },
  {
    id: 'experts',
    label: 'AI Experts',
    icon: Users,
    title: 'Focused Personas & Custom Role Experts',
    subtitle: 'Start chats preloaded with tailored system instructions across coding, research, writing, and strategy.',
    prompt: 'Review my TypeScript API architecture for edge-case race conditions.',
    highlights: ['Built-in curated expert personas', 'Create & edit custom My Experts', 'Scoped instructions attached to chat sessions'],
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: Folder,
    title: 'Dedicated Workspaces With Project Instructions & Files',
    subtitle: 'Keep persistent project briefs, uploaded reference docs, and scoped chat threads organized together.',
    prompt: 'Summarize deliverables from the uploaded specification PDF.',
    highlights: ['Upload specification & data files', 'Per-project memory toggle', 'Isolated project conversation threads'],
  },
  {
    id: 'library',
    label: 'Library',
    icon: BookOpen,
    title: 'Searchable Vault for Documents, Decks, Sites & Media',
    subtitle: 'Save, rename, favourite, preview, and download artifacts produced across AURA AI workspaces.',
    prompt: 'Export Investor Pitch Deck PPTX and landing bundle ZIP.',
    highlights: ['Filter by type and favourites', 'Instant preview and download', 'Scoped strictly to your account'],
  },
  {
    id: 'tools',
    label: 'AI Tools',
    icon: Presentation,
    title: 'Slides Deck Builder & Live Website Generator',
    subtitle: 'Generate presentation outlines with PPTX/PDF export, or build HTML/CSS/JS sites with responsive preview & ZIP export.',
    prompt: 'Generate a 6-slide executive strategy deck and a responsive waitlist landing page.',
    highlights: ['Editable slide outlines -> PPTX/PDF', 'Desktop / Tablet / Mobile iframe preview', 'One-click ZIP download & hosted preview'],
  },
];

const FAQS = [
  {
    q: 'What is AURA AI and who built it?',
    a: 'AURA AI is a multi-model AI workspace co-founded by Vishal Kumar and Pratik Jain, with Vishal Kumar serving as CEO. It brings chat, model comparison, image and video workspaces, slides, website generation, experts, projects, and library tools into one unified platform.',
  },
  {
    q: 'Can I start using AURA AI with zero budget?',
    a: 'Yes. Zero-Cost Mode is active by default so verified free endpoints run immediately with NPR 0 spend while paid models remain visibly locked unless explicitly unlocked in billing configuration.',
  },
  {
    q: 'How is my account data and chat history stored?',
    a: 'Your profile, preferences, conversations, messages, favourites, and archives are stored securely in Cloud Firestore under your authenticated Firebase user ID and isolated via Firestore Security Rules so no other user can read or modify your data.',
  },
  {
    q: 'Does my chat history sync across different devices?',
    a: 'Yes. Signing in with Google or Email & Password on any desktop, tablet, or mobile browser loads your Cloud Firestore profile, preferences, and conversation history in real time.',
  },
  {
    q: 'How does Auto Mode select an AI model?',
    a: 'Auto Mode inspects your task type (fast Q&A, coding, deep reasoning, or multimodal attachments), checks enabled verified free models, selects the best eligible free model, shows you which model responded, and never falls back silently to paid APIs.',
  },
];

export function LandingPage() {
  const { navigate, navigateToCheckout, models, plans } = useAura();
  const [previewTab, setPreviewTab] = useState<PreviewTabId>('chat');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activePreview = PREVIEW_TABS.find((p) => p.id === previewTab) || PREVIEW_TABS[0];
  const freeModels = models.filter((m) => m.cost_class !== 'paid' && m.api_type === 'chat');
  const paidModels = models.filter((m) => m.cost_class === 'paid').slice(0, 6);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0F1115] text-[#171717] dark:text-[#F3F4F6] overflow-y-auto">
      <PublicHeader currentPage="landing" />

      {/* Hero Section */}
      <section className="aura-ambient-halo border-b border-[#EAEAEA] dark:border-[#262A34]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-16 pb-14 text-center">
          <p className="text-[12.5px] font-medium text-[#666] dark:text-[#9CA3AF] tracking-wide mb-4">
            Multi-Model AI Platform · 15 Free User Messages · Cross-Device Firestore Sync
          </p>

          <h1
            className="mx-auto max-w-3xl font-semibold tracking-tight text-[#171717] dark:text-white leading-[1.08]"
            style={{ fontSize: 'clamp(2.25rem, 4.6vw, 3.75rem)', textWrap: 'balance' }}
          >
            One Platform. Multiple AI Possibilities.
          </h1>

          <p className="mt-5 mx-auto max-w-2xl text-[16px] sm:text-[17.5px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
            Discover, compare and use intelligent AI tools in one unified workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate('signup')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[14.5px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>Start Using AURA AI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('models')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] text-[14.5px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] transition-colors whitespace-nowrap"
            >
              <span>Explore Models</span>
            </button>
          </div>

          {/* Interactive Product Preview Stage */}
          <div className="mt-12 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] shadow-[0_18px_50px_rgba(0,0,0,0.06)] overflow-hidden text-left">
            <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#12151B]">
              <div className="flex items-center gap-2">
                <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-5 h-5 object-contain" />
                <span className="text-[13px] font-semibold">AURA AI Workspace Preview</span>
              </div>
              <div className="text-[12px] text-[#777] dark:text-[#9CA3AF]">
                Interactive module showcase
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Preview Module Switcher */}
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#EAEAEA] dark:border-[#262A34] p-3 sm:p-4 bg-[#FAFAFB] dark:bg-[#12151B] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
                {PREVIEW_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = tab.id === previewTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewTab(tab.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] text-left transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-[#1C2029] text-[#171717] dark:text-white font-semibold border border-[#EAEAEA] dark:border-[#2D3340] shadow-xs'
                          : 'text-[#555] dark:text-[#9CA3AF] hover:bg-white/70 dark:hover:bg-[#171A21]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Module Stage */}
              <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-white dark:bg-[#171A21]">
                <div>
                  <div className="text-[12px] font-medium text-[#16A36A] mb-1.5">{activePreview.label}</div>
                  <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-tight">{activePreview.title}</h2>
                  <p className="mt-2 text-[14px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">{activePreview.subtitle}</p>
                </div>

                <div className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] p-4 space-y-3">
                  <div className="text-[11.5px] font-medium text-[#777] dark:text-[#9CA3AF]">Sample Workflow Prompt</div>
                  <div className="text-[13.5px] font-medium text-[#171717] dark:text-white">“{activePreview.prompt}”</div>
                  <div className="pt-2 border-t border-[#EAEAEA] dark:border-[#262A34] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {activePreview.highlights.map((h) => (
                      <div key={h} className="flex items-start gap-2 text-[12.5px] text-[#444] dark:text-[#D1D5DB]">
                        <Check className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ProviderLogo providerKey="google" size={18} />
                    <ProviderLogo providerKey="nvidia" size={18} />
                    <ProviderLogo providerKey="perplexity" size={18} />
                    <ProviderLogo providerKey="deepseek" size={18} />
                    <ProviderLogo providerKey="openai" size={18} />
                    <ProviderLogo providerKey="qwen" size={18} />
                    <ProviderLogo providerKey="kimi" size={18} />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('signup')}
                    className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#171717] dark:text-white hover:underline whitespace-nowrap"
                  >
                    <span>Open in workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Features Overview + Chat + Auto Router + Creative Suites */}
      <section id="features" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 space-y-12">
        <div className="max-w-2xl">
          <p className="text-[12.5px] font-medium text-[#16A36A]">Platform Capabilities</p>
          <h2 className="mt-2 text-[28px] sm:text-[34px] font-semibold tracking-tight" style={{ textWrap: 'balance' }}>
            Every workflow from prompt to shipped work
          </h2>
          <p className="mt-3 text-[15px] text-[#555] dark:text-[#9CA3AF]">
            Switch seamlessly between conversational reasoning, side-by-side comparisons, slide decks, live websites, structured projects, and your personal library.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Chat & Auto Router wide card */}
          <div className="md:col-span-7 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div>
              <div className="text-[12px] font-medium text-[#777] dark:text-[#9CA3AF]">01 · Conversational Core</div>
              <h3 className="mt-1.5 text-[20px] font-semibold">Streaming Chat & Transparent Auto Router</h3>
              <p className="mt-2 text-[14px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
                Send prompts with document or image attachments, regenerate or edit turns inline, rate responses, and let Auto Mode match your query to an eligible free model while displaying the selected model clearly.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F1115] border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="font-semibold">2–4 Model Compare</div>
                <div className="mt-1 text-[12.5px] text-[#777]">Run prompts side-by-side with latency & token counts.</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F1115] border border-[#EAEAEA] dark:border-[#262A34]">
                <div className="font-semibold">Cloud History Sync</div>
                <div className="mt-1 text-[12.5px] text-[#777]">Star favourites, archive threads, search across devices.</div>
              </div>
            </div>
          </div>

          {/* Image & Video Tools */}
          <div className="md:col-span-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div>
              <div className="text-[12px] font-medium text-[#777] dark:text-[#9CA3AF]">02 · Visual Studios</div>
              <h3 className="mt-1.5 text-[20px] font-semibold">Image Studio & Video Studio</h3>
              <p className="mt-2 text-[14px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
                Edit photos directly on an interactive HTML5 canvas with zero API cost, browse studio templates, and inspect paid video/image endpoints safely guarded against accidental charges.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#555] dark:text-[#D1D5DB]">
              <ShieldCheck className="w-4 h-4 text-[#16A36A] shrink-0" />
              <span>Paid image/video generation stays locked while NPR 0 guard is active.</span>
            </div>
          </div>

          {/* Experts & Projects & Library */}
          <div className="md:col-span-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-6 sm:p-7 space-y-3">
            <div className="text-[12px] font-medium text-[#777] dark:text-[#9CA3AF]">03 · Specialized Personas</div>
            <h3 className="text-[20px] font-semibold">AI Experts & Custom Roles</h3>
            <p className="text-[14px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
              Launch chats with curated domain experts or author custom instructions in My Experts to keep tone, structure, and rules consistent.
            </p>
          </div>

          <div className="md:col-span-7 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-6 sm:p-7 space-y-3">
            <div className="text-[12px] font-medium text-[#777] dark:text-[#9CA3AF]">04 · Organized Knowledge & Creation</div>
            <h3 className="text-[20px] font-semibold">Projects, Library, Slides & Website Builder</h3>
            <p className="text-[14px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
              Group instructions and uploaded reference files into Projects, archive outputs in Library, export executive decks to PPTX/PDF, and preview or download complete HTML/CSS/JS websites as ZIP archives.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Available AI Models */}
      <section id="models" className="border-y border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#12151B]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[12.5px] font-medium text-[#16A36A]">Model Catalogue</p>
              <h2 className="mt-2 text-[28px] sm:text-[34px] font-semibold tracking-tight">
                Live verified models & strict zero-cost controls
              </h2>
              <p className="mt-2 text-[14.5px] text-[#555] dark:text-[#9CA3AF]">
                Free endpoints verified on the server are immediately usable. Paid models remain visible and locked while Zero-Cost Mode is enabled.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('signup')}
              className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold whitespace-nowrap"
            >
              Try Free Models
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {freeModels.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderLogo providerKey={m.provider_key} size={24} />
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-semibold truncate">{m.display_name}</div>
                      <div className="text-[12px] text-[#777] dark:text-[#9CA3AF]">{m.provider}</div>
                    </div>
                  </div>
                  <span className="text-[11.5px] font-medium text-[#16A36A] whitespace-nowrap shrink-0">
                    {m.enabled ? 'Free · Active' : 'Free · Key needed'}
                  </span>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">{m.description}</p>
                <div className="text-[12px] text-[#777] dark:text-[#9CA3AF]">
                  {m.capabilities.join(' · ')}
                </div>
              </div>
            ))}

            {paidModels.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white/75 dark:bg-[#171A21]/75 p-5 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderLogo providerKey={m.provider_key} size={24} />
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-semibold truncate">{m.display_name}</div>
                      <div className="text-[12px] text-[#777] dark:text-[#9CA3AF]">{m.provider}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#777] whitespace-nowrap shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    Paid · Locked
                  </span>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">{m.description}</p>
                <div className="text-[12px] text-[#777] dark:text-[#9CA3AF]">
                  Locked in Zero-Cost Mode
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Pricing Overview */}
      <section id="pricing" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[12.5px] font-medium text-[#16A36A]">Pricing</p>
            <h2 className="mt-2 text-[28px] sm:text-[34px] font-semibold tracking-tight">
              Start free with 15 user messages
            </h2>
            <p className="mt-1.5 text-[14px] text-[#555] dark:text-[#9CA3AF]">
              Free accounts include 15 lifetime user messages. Paid plans, limits, and entitlements are configured by AURA AI administrators.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start">
            <button
              type="button"
              onClick={() => navigate('pricing', { hash: '#compare' })}
              className="px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#171A21]"
            >
              Compare Plans
            </button>
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F1F1F2] dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34]">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                  billingCycle === 'monthly' ? 'bg-white dark:bg-[#262A34] shadow-xs' : 'text-[#777]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                  billingCycle === 'yearly' ? 'bg-white dark:bg-[#262A34] shadow-xs' : 'text-[#777]'
                }`}
              >
                Yearly
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(plans.length > 0
            ? plans
            : [
                {
                  id: 'free',
                  name: 'Free Plan',
                  monthly_price: 0,
                  yearly_price: 0,
                  message_limit: 15,
                  token_limit: null,
                  features: ['15 lifetime user messages', 'Verified free AI models', 'Auto Mode & Firestore sync'],
                },
                {
                  id: 'starter',
                  name: 'Starter Plan',
                  monthly_price: null,
                  yearly_price: null,
                  message_limit: null,
                  token_limit: null,
                  features: ['Expanded message quota', 'Provider-reported token pool', 'Multi-model comparison & exports'],
                },
                {
                  id: 'pro',
                  name: 'Pro Plan',
                  monthly_price: null,
                  yearly_price: null,
                  message_limit: null,
                  token_limit: null,
                  features: ['Higher token & message allowances', 'Extended model entitlements', 'Priority workspace routing'],
                },
                {
                  id: 'premium',
                  name: 'Premium Plan',
                  monthly_price: null,
                  yearly_price: null,
                  message_limit: null,
                  token_limit: null,
                  features: ['Maximum configured capacity', 'Full model catalogue eligibility', 'Dedicated subscription management'],
                },
              ]
          ).map((plan) => {
            const rawPrice = billingCycle === 'monthly' ? plan.monthly_price : plan.yearly_price;
            const hasPrice = typeof rawPrice === 'number' && Number.isFinite(rawPrice);
            const isPro = plan.id === 'pro';
            const currencyCode = (plan.currency || 'USD').toUpperCase();
            const symbol = currencyCode === 'USD' ? '$' : `${currencyCode} `;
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
                  <div className="text-[15px] font-semibold">{plan.name}</div>
                  <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                    {plan.id === 'free' ? (
                      <>
                        <span className="text-[30px] font-bold">NPR 0</span>
                        <span className="text-[12.5px] text-[#777]">/ free</span>
                      </>
                    ) : hasPrice ? (
                      <>
                        <span className="text-[30px] font-bold">
                          {symbol}
                          {rawPrice}
                        </span>
                        <span className="text-[13px] text-[#777]">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                      </>
                    ) : (
                      <span className="text-[18px] font-semibold text-[#555] dark:text-[#D1D5DB]">
                        Pricing configured by Admin
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-[12.5px] text-[#777] tabular-nums">
                    {plan.message_limit !== null ? `${plan.message_limit.toLocaleString()} messages` : 'Message quota configured by Admin'}
                    {' · '}
                    {plan.token_limit !== null ? `${plan.token_limit.toLocaleString()} tokens` : 'Tokens configured by Admin'}
                  </div>

                  <ul className="mt-5 space-y-2.5 text-[13.5px]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => (plan.id === 'free' ? navigate('signup') : navigateToCheckout(plan.id, billingCycle))}
                  className={`w-full py-2.5 rounded-xl text-[13.5px] font-semibold transition-opacity hover:opacity-90 ${
                    isPro
                      ? 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                      : 'border border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                  }`}
                >
                  {plan.id === 'free' ? 'Start Free (15 Messages)' : 'View Checkout'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: About, Mission & Founders */}
      <section id="about" className="border-y border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#12151B]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <p className="text-[12.5px] font-medium text-[#16A36A]">About AURA AI</p>
            <h2 className="text-[26px] sm:text-[32px] font-semibold tracking-tight">
              Built for accessible everyday intelligence
            </h2>
            <p className="text-[14.5px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
              <strong>Mission:</strong> To make powerful artificial intelligence easier to access through one organized platform.
            </p>
            <p className="text-[14.5px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
              <strong>Vision:</strong> To build a globally accessible AI ecosystem that brings together intelligent models, creative tools and productivity features.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate('about')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold hover:opacity-90 transition-opacity"
              >
                <span>Meet the Founders</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-3.5">
            <div className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-4 space-y-1">
              <div className="text-[14.5px] font-semibold">Vishal Kumar</div>
              <div className="text-[12.5px] text-[#16A36A] font-medium">Chief Executive Officer & Co-Founder</div>
              <p className="text-[12.5px] text-[#666] dark:text-[#9CA3AF]">
                Focused on programming, web & mobile apps, AI, and unified product design.
              </p>
            </div>
            <div className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-4 space-y-1">
              <div className="text-[14.5px] font-semibold">Pratik Jain</div>
              <div className="text-[12.5px] text-[#16A36A] font-medium">Co-Founder</div>
              <p className="text-[12.5px] text-[#666] dark:text-[#9CA3AF]">
                Focused on coding and cross-device software across mobile, tablet, and desktop.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: FAQs */}
      <section id="faqs" className="max-w-[900px] mx-auto px-4 sm:px-6 py-20 space-y-8">
        <div className="text-center">
          <p className="text-[12.5px] font-medium text-[#16A36A]">FAQs</p>
          <h2 className="mt-2 text-[28px] sm:text-[32px] font-semibold tracking-tight">Frequently asked questions</h2>
        </div>

        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262A34] border border-[#EAEAEA] dark:border-[#262A34] rounded-2xl bg-white dark:bg-[#171A21] overflow-hidden">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAFAFB] dark:hover:bg-[#1C2029]"
                >
                  <span className="text-[14.5px] font-medium">{item.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="px-5 sm:px-6 pb-4 text-[13.5px] text-[#555] dark:text-[#9CA3AF] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final Get Started CTA */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-20">
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#171717] dark:bg-[#171A21] text-white px-6 sm:px-10 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-tight">
              Ready to open your personal AI workspace?
            </h2>
            <p className="text-[14px] text-[#D1D5DB]">
              Create a free account with Google or Email and carry your chats and settings across every device.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="px-5 py-2.5 rounded-xl border border-white/25 text-[14px] font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => navigate('signup')}
              className="px-5 py-2.5 rounded-xl bg-white text-[#171717] text-[14px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0B0D11]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-6 h-6 object-contain" />
            <span className="text-[14px] font-semibold">AURA AI</span>
            <span className="text-[12.5px] text-[#777]">· Co-founded by Vishal Kumar & Pratik Jain</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#555] dark:text-[#9CA3AF]">
            <button type="button" onClick={() => scrollToSection('models')} className="hover:text-[#171717] dark:hover:text-white">
              Models
            </button>
            <button type="button" onClick={() => scrollToSection('features')} className="hover:text-[#171717] dark:hover:text-white">
              Features
            </button>
            <button type="button" onClick={() => navigate('pricing')} className="hover:text-[#171717] dark:hover:text-white">
              Pricing
            </button>
            <button type="button" onClick={() => navigate('about')} className="hover:text-[#171717] dark:hover:text-white">
              About
            </button>
            <button type="button" onClick={() => navigate('privacy')} className="hover:text-[#171717] dark:hover:text-white">
              Privacy
            </button>
            <button type="button" onClick={() => navigate('terms')} className="hover:text-[#171717] dark:hover:text-white">
              Terms
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
