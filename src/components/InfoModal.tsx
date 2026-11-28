import { X } from 'lucide-react';
import React from 'react';
import { useAura } from '../context/AuraContext';

export function InfoModal() {
  const { infoModalPage, setInfoModalPage } = useAura();
  if (!infoModalPage) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
      <div className="w-full max-w-[640px] max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAEAEA] dark:border-[#262A34]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInfoModalPage('help')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium ${
                infoModalPage === 'help' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : 'text-[#777]'
              }`}
            >
              How to use AURA AI
            </button>
            <button
              type="button"
              onClick={() => setInfoModalPage('privacy')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium ${
                infoModalPage === 'privacy' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : 'text-[#777]'
              }`}
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setInfoModalPage('terms')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium ${
                infoModalPage === 'terms' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : 'text-[#777]'
              }`}
            >
              Terms
            </button>
          </div>
          <button
            type="button"
            onClick={() => setInfoModalPage(null)}
            className="p-1.5 rounded-lg text-[#777] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-[13.5px] leading-relaxed text-[#444] dark:text-[#D1D5DB]">
          {infoModalPage === 'help' && (
            <>
              <h3 className="text-[18px] font-semibold text-[#171717] dark:text-white">Welcome to AURA AI</h3>
              <p>
                AURA AI is a multi-model AI Super Application co-founded by <strong>Vishal Kumar</strong> and{' '}
                <strong>Pratik Jain</strong>. <strong>Vishal Kumar</strong> is the CEO of AURA AI.
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>New Chat & Auto Mode:</strong> Ask questions, attach documents or images, or let Auto Mode pick the best verified zero-cost model.</li>
                <li><strong>Compare:</strong> Run up to 4 verified models side-by-side on the same prompt and save your preferred winner.</li>
                <li><strong>Slides & Websites:</strong> Generate structured outlines, edit slides, export PPTX/PDF, and build live HTML/CSS/JS websites with ZIP export.</li>
                <li><strong>Projects & Library:</strong> Organize project instructions, upload files, and save outputs to your personal library.</li>
                <li><strong>Zero-Cost Mode:</strong> Paid endpoints remain visibly locked until an administrator verifies and enables paid billing.</li>
              </ul>
            </>
          )}

          {infoModalPage === 'privacy' && (
            <>
              <h3 className="text-[18px] font-semibold text-[#171717] dark:text-white">Privacy & Data Handling</h3>
              <p>
                Your conversations, projects, files, custom experts, and preferences are scoped to your authenticated user account on the AURA AI server.
              </p>
              <p>
                In Zero-Cost Mode, verified free model endpoints may have provider-specific rate limits and data processing terms. Avoid sending passwords, authentication tokens, or private keys in prompts. You can disable account memory, clear history, export your data, or delete your account anytime in Settings.
              </p>
            </>
          )}

          {infoModalPage === 'terms' && (
            <>
              <h3 className="text-[18px] font-semibold text-[#171717] dark:text-white">Terms of Service</h3>
              <p>
                AURA AI connects you to third-party and server-configured AI models. Outputs should be reviewed before critical legal, financial, or medical decisions. Health-focused AI experts provide informational assistance only and do not replace licensed professionals.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
