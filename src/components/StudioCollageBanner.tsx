import React from 'react';

export function StudioCollageBanner({
  variant,
}: {
  variant: 'image' | 'video' | 'slides' | 'website';
}) {
  if (variant === 'image') {
    return (
      <div className="relative w-full h-44 sm:h-52 overflow-hidden select-none pointer-events-none">
        <div className="absolute inset-0 grid grid-cols-5 gap-2.5 px-4 -mt-3 opacity-90">
          <div className="rounded-xl bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#92400E] p-3 flex items-end shadow-sm">
            <svg viewBox="0 0 120 90" className="w-full h-full opacity-90">
              <circle cx="88" cy="24" r="14" fill="#FFF7ED" opacity="0.8" />
              <path d="M0 72 Q35 45 70 62 T120 55 L120 90 L0 90 Z" fill="#451A03" opacity="0.55" />
            </svg>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#0F766E] via-[#14B8A6] to-[#0F172A] p-3 flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 100 100" className="w-20 h-20">
              <circle cx="50" cy="46" r="24" fill="#F8FAFC" opacity="0.92" />
              <rect x="34" y="34" width="32" height="20" rx="8" fill="#0F172A" />
              <circle cx="44" cy="44" r="3" fill="#38BDF8" />
            </svg>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#FFE4E6] via-[#FB7185] to-[#881337] p-3 flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 100 100" className="w-20 h-20">
              <circle cx="50" cy="44" r="26" fill="#FFE4E6" opacity="0.85" />
              <path d="M26 88 C26 66 74 66 74 88" fill="#4C0519" opacity="0.5" />
            </svg>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#1E1B4B] via-[#4338CA] to-[#EC4899] p-3 flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 120 90" className="w-full h-full">
              <circle cx="42" cy="44" r="18" fill="#22D3EE" opacity="0.55" />
              <circle cx="72" cy="46" r="20" fill="#F472B6" opacity="0.65" />
            </svg>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#D1FAE5] via-[#34D399] to-[#065F46] p-3 flex items-end shadow-sm">
            <svg viewBox="0 0 120 90" className="w-full h-full">
              <rect x="18" y="20" width="84" height="52" rx="8" fill="#FFFFFF" opacity="0.3" />
              <circle cx="44" cy="42" r="12" fill="#ECFDF5" opacity="0.7" />
            </svg>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white dark:via-[#0F1115]/75 dark:to-[#0F1115]" />
      </div>
    );
  }

  if (variant === 'video') {
    return (
      <div className="relative w-full h-44 sm:h-52 overflow-hidden select-none pointer-events-none">
        <div className="absolute inset-0 grid grid-cols-5 gap-2.5 px-4 -mt-3 opacity-90">
          <div className="rounded-xl bg-gradient-to-br from-[#FEF08A] to-[#EA580C] p-3 flex items-end">
            <div className="w-full h-1.5 rounded-full bg-white/40" />
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#CBD5E1] via-[#64748B] to-[#1E293B] p-3 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-white/80">24fps · 1080p</span>
            <div className="w-10 h-10 rounded-full border-2 border-white/60 self-center" />
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#0F766E] via-[#34D399] to-[#F43F5E] p-3 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center">
              <div className="w-0 h-0 border-y-[7px] border-y-transparent border-l-[12px] border-l-white ml-1" />
            </div>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#171717] via-[#404040] to-[#737373] p-3 flex items-end">
            <div className="w-full flex gap-1">
              {[4, 7, 5, 9, 6, 8, 4].map((h, i) => (
                <div key={i} className="flex-1 bg-white/40 rounded-xs" style={{ height: h * 3 }} />
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-[#E2E8F0] to-[#475569] p-3" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/75 to-white dark:via-[#0F1115]/80 dark:to-[#0F1115]" />
      </div>
    );
  }

  if (variant === 'slides') {
    return (
      <div className="relative w-full h-44 sm:h-52 overflow-hidden select-none pointer-events-none">
        <div className="absolute inset-0 grid grid-cols-4 gap-3 px-6 -mt-2 opacity-90">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 shadow-sm">
            <div className="text-[11px] font-semibold text-[#171717]">Q3 Strategy</div>
            <div className="mt-2 h-2 w-20 bg-[#CBD5E1] rounded" />
            <div className="mt-1.5 h-2 w-14 bg-[#E2E8F0] rounded" />
          </div>
          <div className="rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] p-4 shadow-sm">
            <div className="text-sm font-bold text-[#312E81]">24.8%</div>
            <div className="mt-2 h-8 w-full rounded bg-[#818CF8]/30" />
          </div>
          <div className="rounded-xl bg-[#DC2626] p-4 text-white shadow-sm">
            <div className="text-sm font-bold tracking-tight">Generative AI</div>
            <div className="mt-2 h-2 w-24 bg-white/40 rounded" />
          </div>
          <div className="rounded-xl bg-[#111827] p-4 text-white shadow-sm">
            <div className="text-xs font-medium text-emerald-400">Roadmap 2027</div>
            <div className="mt-2 h-2 w-20 bg-white/25 rounded" />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/75 to-white dark:via-[#0F1115]/80 dark:to-[#0F1115]" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-44 sm:h-52 overflow-hidden select-none pointer-events-none">
      <div className="absolute inset-0 grid grid-cols-4 gap-3 px-6 -mt-2 opacity-90">
        <div className="rounded-xl bg-[#2B2D42] p-4 text-white shadow-sm">
          <div className="text-xs font-semibold">Redefining Digital Experiences</div>
          <div className="mt-3 h-10 rounded bg-white/10" />
        </div>
        <div className="rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] p-4 shadow-sm">
          <div className="text-xs font-semibold text-[#171717]">Minimal Studio</div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <div className="h-10 rounded bg-[#E5E7EB]" />
            <div className="h-10 rounded bg-[#D1D5DB]" />
          </div>
        </div>
        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 shadow-sm">
          <div className="text-xs font-semibold text-[#065F46]">Launch Faster</div>
          <div className="mt-2 h-8 rounded bg-[#10B981]/20" />
        </div>
        <div className="rounded-xl bg-[#1E1B4B] p-4 text-white shadow-sm">
          <div className="text-xs font-semibold">Design Systems</div>
          <div className="mt-2 h-8 rounded bg-[#6366F1]/40" />
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/75 to-white dark:via-[#0F1115]/80 dark:to-[#0F1115]" />
    </div>
  );
}
